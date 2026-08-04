"use client";
import OrdersTable from "@/components/OrdersTable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X } from "lucide-react";

export default function WarehousePage() {
  const router = useRouter();

  /* ---------- Table data ---------- */
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  /* ---------- Search ---------- */
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  /* ---------- Pagination ---------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  /* ---------- Debounce ---------- */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 700);

    return () => clearTimeout(timer);
  }, [search]);

  /* ---------- Delete ---------- */
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This warehouse will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/warehouses/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Delete failed");

      toast.success("Warehouse deleted successfully");
      setReload((prev) => prev + 1);
    } catch {
      toast.error("Failed to delete warehouse");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Table Columns ---------- */
  const columns = [
    {
      label: "#",
      key: "index",
      thClassName: "text-center",
      tdClassName: "text-center",
    },
    { label: "Title", key: "title" },
    { label: "Contact Person", key: "contact_person" },
    { label: "Phone", key: "phone" },
    { label: "Location", key: "location" },
    { label: "Status", key: "status" },
    { label: "Created", key: "created_at" },
  ];

  /* ---------- Actions ---------- */
  const actions = [
    {
      icon: "las la-edit",
      className: "btn btn-sm btn-outline-primary rounded-circle me-2",
      onClick: (id: number) => router.push(`/seller/warehouse/${id}/edit`),
      title: "Edit",
    },
    {
      icon: "las la-trash",
      className: "btn btn-sm btn-outline-danger rounded-circle",
      onClick: (id: number) => handleDelete(id),
      title: "Delete",
    },
  ];

  /* ---------- Fetch Warehouses ---------- */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/warehouses?search=${encodeURIComponent(
            debouncedSearch
          )}&page=${currentPage}&per_page=${rowsPerPage}`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error("Fetch failed");

        const json = await res.json();

        const transformed = json.data.map((w: any, i: number) => ({
          index: (currentPage - 1) * rowsPerPage + i + 1,
          id: w.id,
          title: w.title || "-",
          contact_person: w.contact_person || "-",
          phone: w.phone || "-",
          location: `${w.country?.name +"," || ""} ${w.state?.name+"," || ""} ${
            w.city?.name || ""
          }`,
          status:
            w.status === 1
              ? `<span class="badge bg-success">Active</span>`
              : `<span class="badge bg-secondary">Inactive</span>`,
          created_at: new Date(w.created_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        }));

        setWarehouses(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          toast.error("Failed to fetch warehouses");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [debouncedSearch, currentPage, rowsPerPage, reload]);

  return (
    <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
      <div className="card-header bg-white py-3 d-flex justify-content-between">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
            <List className="text-primary" size={24} />
          </div>
          <div>
            <h5 className="mb-0 fw-semibold">All Warehouses</h5>
            <small className="text-muted">{totalRows} total warehouses</small>
          </div>
        </div>

        <Link
          href="/seller/warehouse/create"
          className="btn btn-primary rounded-pill px-4"
        >
          <Plus size={16} className="me-1" />
          Add New Warehouse
        </Link>
      </div>

      <div className="card-body p-0">
        <div className="p-3">
          {/* Search */}
          <div className="row mb-3">
            <div className="col-lg-6">
              <div className="position-relative">
                <Search
                  size={20}
                  className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                />
                <input
                  className="form-control ps-5 rounded-pill bg-light"
                  placeholder="Search warehouse..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3"
                    onClick={() => {
                      setSearch("");
                      setDebouncedSearch("");
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary mb-2" />
              <div className="text-muted">Loading warehouses...</div>
            </div>
          ) : (
            <OrdersTable
              loading={loading}
              columns={columns}
              data={warehouses}
              actions={actions}
              currentPage={currentPage}
              rowsPerPage={rowsPerPage}
              totalRows={totalRows}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
              className="table table-hover"
            />
          )}
        </div>
      </div>
    </div>
  );
}
