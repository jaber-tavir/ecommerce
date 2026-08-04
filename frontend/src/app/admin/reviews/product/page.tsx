"use client";

import { useState, useEffect } from "react";
import Select from "react-select";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style
import "react-date-range/dist/theme/default.css"; // theme
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import AvatarImage from "@/components/AvatarImage";
import { toast } from "react-toastify";
import Link from "next/link";
import Swal from "sweetalert2";
import InputField from "@/components/InputField";
import { useRouter } from "next/navigation";
import SelectField from "@/components/SelectField";
import SwitchToggle from "@/components/SwitchToggle";
import DateRangePicker from "@/components/DateRangePicker";
import { StarIcon } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [startDB, setStartDB] = useState("");
  const [reload, setReload] = useState(0);
  const [endDB, setEndDB] = useState("");
  const [filterTrigger, setFilterTrigger] = useState(0);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const [form, setForm] = useState<any>({
    order_code: "",
    product_name: "",
    status: "",
    rating: "",
    start_date: "",
    end_date: "",
    custom_date: null as any,

  });

  console.log('ssa', form);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const columns = [
    { label: "#", key: "index", tdClassName: "footable-first-visible text-center", thClassName: "text-center" },
    { label: "Order", key: "order_code" },
    { label: "Product", key: "product" },
    { label: "Comment", key: "comment" },
    { label: "Rating", key: "rating", tdClassName: "text-capitalize" },
    // { label: "Status", key: "status" },

  ];

  const handleDelete = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won’t be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });

        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

        toast.success("Review deleted successfully");
        setReload(prev => prev + 1);
      } catch (error) {
        setLoading(false);
        toast.error("Something went wrong");
      }
      finally {
        setLoading(false);
      }
    }
  };



  const actions = [
    {
      icon: "las la-edit",
      className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
      onClick: (id: string) => router.push(`/admin/reviews/product/${id}/edit`),
      title: "Edit",
    },
    {
      icon: "las la-trash",
      className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
      onClick: (id: string) => handleDelete(id),
      title: "Delete",
    },
  ];

  const initialRange: Range[] = [
    { startDate: undefined, endDate: undefined, key: "selection" },
  ];

  const [range, setRange] = useState<Range[]>(initialRange);
  const [open, setOpen] = useState(false);

  const formatDate = (date: Date | null) =>
    date
      ? date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "";

  const handleReset = () => {
    setRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
    setOpen(false)
  };


  const toggleProductStatus = async (
    productId: number,
    statusField: string
  ) => {

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Please confirm to continue",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Change it!",
      cancelButtonText: "Cancel",
    });
    if (result.isConfirmed) {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reviews/${productId}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status: statusField,
            }),
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await res.json();

        if (!res.ok) {
          alert(data.error || "Something went wrong");
          return;
        }

        toast.success("Data updated successfully");
        setReload((prev) => prev + 1);
      } catch (err) {
        console.error("Failed to toggle product status:", err);
        alert("Network error");
      }
    }
  };


  useEffect(() => {

    const controller = new AbortController();
    setLoading(true);

    if (form.custom_date?.startDate && form.custom_date?.endDate) {
      form.start_date = form.custom_date.startDate.toISOString();
      form.end_date = form.custom_date.endDate.toISOString();
    }

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reviews/product?order_code=${encodeURIComponent(
            form.order_code
          )}&product_name=${encodeURIComponent(
            form.product_name
          )}&search_rating=${form.rating}&status=${form.status}&start_date=${form.start_date}&end_date=${form.end_date}&page=${currentPage}&per_page=${rowsPerPage}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();

        // Transform data to include index

        const transformed = json.data.map((d: any, i: number) => {
          const formattedDate = d?.created_at
            ? new Date(d.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
            : "";
          return {
            index: (currentPage - 1) * rowsPerPage + i + 1,
            id: d.id,
            order_code: d?.order?.code,
            product: d?.product?.name,
            comment: (
              <>
                <div>{d?.comment}</div>
                <small className="text-muted">
                  {d?.custom_reviewer_name || "Anonymous"}, {formattedDate}
                </small>
              </>
            ),
            reviewer_name: d?.custom_reviewer_name,
            rating: (
              <div className="d-flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    size={14}
                    style={{ cursor: "pointer" }}
                    color={star <= d?.rating ? "#FFA500" : "#ddd"}
                  />
                ))}
              </div>
            ),
            // status: d?.replies?.length > 0 ? "Replied" : "Not replied",
          };
        });

        setReviews(transformed);
        setTotalRows(json.total); // total rows for pagination

      } catch (err: any) {
        if (err.name !== "AbortError") {
          toast.error("Failed to fetch seller requests");
        }
      } finally {
        setLoading(false);
      }
    }, 300); // debounce 300ms

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };

  }, [reload, currentPage, rowsPerPage, endDB, startDB]);


  const filterButton = () => {

    setReload(prev => prev + 1);
  };

  return (
    <>
      <div className="card">
        <div className="p-4 row">

          <div className="col-12 col-md-3">

            <DateRangePicker
              name='custom_date'
              value={
                form.custom_date || {
                  startDate: null,
                  endDate: null,
                  key: "selection",
                }
              }
              onChange={(range) =>
                setForm((prev) => ({
                  ...prev,
                  custom_date: range || {
                    startDate: null,
                    endDate: null,
                    key: "selection",
                  },
                }))
              }
              labelCol={0}
              inputCol={12}
              isReset
            />

          </div>
          <div className="col-12 col-md-3 ps-0">
            <InputField
              placeholder="Order number"
              name='order_code'
              value={form.order_code ?? ""}
              onChange={handleChange}
              labelCol={0} // label takes 3 cols
              inputCol={12} // input takes 9 cols
            />

          </div>
          <div className="col-12 col-md-3 ps-0">
            <InputField
              placeholder="Product name"
              name='product_name'
              value={form.product_name ?? ""}
              onChange={handleChange}
              labelCol={0} // label takes 3 cols
              inputCol={12} // input takes 9 cols

            />
          </div>

          <div className="col-12 col-md-2 p-0 d-none">
            <select
              className="form-control"
              name="status"
              value={form.status}
              onChange={handleChange}>

              <option value="">Select status</option>
              <option value="1">Replied</option>
              <option value="2">Not Replied</option>
            </select>
          </div>

          <div className="col-12 col-md-3 p-0">
            <select
              className="form-control"
              name="rating"
              value={form.rating}
              onChange={handleChange}
            >
              <option value="">Select Rating</option>
              <option value="1">⭐</option>
              <option value="2">⭐⭐</option>
              <option value="3">⭐⭐⭐</option>
              <option value="4">⭐⭐⭐⭐</option>
              <option value="5">⭐⭐⭐⭐⭐</option>
            </select>
          </div>

          <div className="col-auto mb-1">
            <div className="form-group mb-0">
              <button type="button" onClick={filterButton} className="btn btn-primary">
                Filter
              </button>
            </div>
          </div>
        </div>




        <form className="" action="" id="sort_orders" method="GET">
          <div className="col-md-12 text-md-right mt-2">

          </div>
          <div className="card-header row gutters-5">

            <div className="col">
              <h5 className="mb-md-0 h6">All Product Review</h5>
            </div>

            <div className="col-lg-2 mb-1">
              <div className="form-group mb-0">

                {open && (
                  <div style={{ position: "absolute", zIndex: 10 }}>

                    <DateRange
                      editableDateInputs={true}
                      moveRangeOnFirstSelection={false}
                      ranges={range}
                      onChange={(ranges: RangeKeyDict) => {
                        setRange([ranges.selection]); // 'selection' matches your key
                      }}
                    />
                    <div className="d-flex justify-content-end bg-white pb-1">
                      <button
                        type="button"
                        className="btn-sm btn-info me-1"
                        onClick={() => setOpen(false)}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-danger me-1"
                        onClick={handleReset}
                      >
                        Reset
                      </button>

                    </div>

                  </div>
                )}
              </div>
            </div>
            <div className="col-lg-3 mb-1">
              <div className="form-group mb-0">
                <Link
                  href="/admin/reviews/product/create"
                  className="btn btn-circle btn-primary"
                >
                  Add New Custom Review
                </Link>

              </div>
            </div>

          </div>
          <OrdersTable
            loading={loading}
            columns={columns}
            data={reviews}
            actions={actions}
            currentPage={currentPage}
            rowsPerPage={rowsPerPage}
            totalRows={totalRows}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </form>
      </div>
    </>
  );
}
