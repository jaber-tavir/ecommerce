"use client";
import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Select from "react-select";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import SwitchToggle from "@/components/SwitchToggle";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
  product_id: number[];
  category_id: string;
  status: number;
  type: string;
}

export default function Home() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [allSelectCheckbox, setAllSelectCheckbox] = useState(false);
  const [reload, setReload] = useState(0);

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<{ value: number; label: string }[]>([]);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const [form, setForm] = useState<FormType>({
    product_id: [],
    category_id: "",
    status: "",
    type: "todays_deal",
  });

  const router = useRouter();

  const handleCheckboxChange = (id: number) => {
    setForm((prev) => {
      const currentIds = prev.product_id || [];
      const newIds = currentIds.includes(id)
        ? currentIds.filter((pid) => pid !== id) // unselect
        : [...currentIds, id]; // select
      return { ...prev, product_id: newIds };
    });
  };

  const fetchProducts = async (categoryId: number) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/by-category`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ category_id: categoryId }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      setProducts(json.map((p: any) => ({ value: p.id, label: p.name })));
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };


  const toggleProductStatus = async (productId: number, statusField: string) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Please confirm to continue",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Change it!",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/change-product-status`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: productId, status: statusField }),
      });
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
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL
          }/offers/get-deals?search=${encodeURIComponent(search)}&page=${currentPage}&per_page=${rowsPerPage}`,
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
        setDeals(json.data);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Failed to fetch deals:", err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, currentPage, rowsPerPage, reload]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories/get-sub-category`, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        setCategories(json.map((p: any) => ({ value: p.id, label: p.name })));
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent, statusField: string) => {
    e.preventDefault();
    setSubmitting(true);

    setForm((prev) => {
      return {
        ...prev,
        status: statusField,
      };
    });
    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      const typedKey = key as keyof FormType;
      if (key === "product_id" && Array.isArray(form.product_id)) {
        form.product_id.forEach((id) => formData.append("product_id[]", id.toString()));
      } else {
        formData.append(typedKey, (form[typedKey] as string | number | null) + "");
      }
    });


    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/offers/store`, {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${getCookie("token")}` },
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      toast.success("Todays deal updated successfully!");
      setForm((prev) => ({ ...prev, product_id: [] }));
      setReload((prev) => prev + 1);
      setSubmitting(false);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
      setSubmitting(false);
    }
  };

  console.log('form', form);

  const handleSelectAll = () => {
    setAllSelectCheckbox(!allSelectCheckbox);

    setForm((prev) => {
      const allSelected = prev.product_id.length === deals.length; // sob already select kina
      return {
        ...prev,
        product_id: allSelected ? [] : deals.map((p: any) => p.id),
      };
    });
  };


  const actions = [
    {
      icon: "las la-check",
      className: "btn btn-soft-success btn-icon btn-circle btn-sm",
      onClick: (id: string) => toggleProductStatus(id, "todays_deal"),
      title: "Approve",
    },

  ];

  const columns = [
    {
      label: (
        <>
          <input
            className="me-1"
            type="checkbox"
            checked={allSelectCheckbox}
            onChange={handleSelectAll}
          />
          <span className="ms-1">#</span>
        </>
      ),
      key: "index",
      tdClassName: "text-center",
      thClassName: "text-center",
      render: (product: any, i: number) => (
        <div className="d-flex align-items-center">
          <input
            type="checkbox"
            checked={form.product_id.includes(product.id)}
            onChange={() => handleCheckboxChange(product.id)}
            className="me-2"
          />
          <span>{(currentPage - 1) * rowsPerPage + i + 1}</span>
        </div>
      ),

    },

    { label: "Name", key: "name" },

  ];


  return (
    <PermissionGuard permission="todays_deals">
    <div className="row">
      <div className="col-lg-7 order-2">
        <div className="card">
          {form.product_id.length > 0 ? <div className="pt-2 mb-0 px-3">
            <form onSubmit={(e) => handleSubmit(e, "0")}>
              <div className="form-group text-left mb-0">
                <button type="submit" className="btn btn-primary">
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Updating...
                    </>
                  ) : (
                    "Update"
                  )}
                </button>
              </div>
            </form>
          </div> : ""}


          <div className="card-header row gutters-5">
            <div className="col text-center text-md-left">
              <h5 className="mb-md-0 h6">Todays Deals</h5>
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
              />
            </div>
          </div>
          <div className="card-body">
            <OrdersTable
              loading={loading}
              columns={columns}
              data={deals}
              actions={actions}
              currentPage={currentPage}
              rowsPerPage={rowsPerPage}
              totalRows={totalRows}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
            />
          </div>
        </div>
      </div>

      <div className="col-md-5">
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0 h6">Add New</h5>
          </div>
          <div className="card-body">
            <form onSubmit={(e) => handleSubmit(e, "1")}>
              <div className="form-group mb-3 row">
                <label className="col-md-3 col-form-label">Category</label>
                <div className="col-md-9">
                  <Select
                    options={categories}
                    isClearable
                    placeholder="Select Category"
                    onChange={(selected: any) => {
                      const categoryId = selected ? selected.value : null;
                      if (categoryId) fetchProducts(categoryId);
                      else setProducts([]);
                    }}
                  />
                </div>
              </div>

              <div className="form-group mb-3 row">
                <label className="col-md-3 col-form-label">
                  Product <span className="text-danger">*</span>
                </label>
                <div className="col-md-9">
                  <Select
                    options={products}
                    isClearable
                    isMulti
                    placeholder="Select Product"
                    value={products.filter((p) => form.product_id.includes(p.value))}
                    onChange={(selectedOptions: any) => {
                      const selectedIds = selectedOptions ? selectedOptions.map((opt: any) => opt.value) : [];
                      setForm((prev) => ({ ...prev, product_id: selectedIds }));
                    }}
                  />
                </div>
              </div>

              <div className="form-group mb-3 text-right">
                <button type="submit" className="btn btn-primary">
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    </PermissionGuard>
  );
}
