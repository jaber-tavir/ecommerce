"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X, Filter, User, Package } from "lucide-react";
import Link from "next/link";
import OrdersTable from "@/components/OrdersTable";
import Select from "react-select";
import AvatarImage from "@/components/AvatarImage";

interface OptionType {
  value: string;
  label: string;
}

export default function RidersPage() {
  const router = useRouter();

  /* ---------- Table data ---------- */
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  /* ---------- Search ---------- */
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  /* ---------- Filters ---------- */
  const [selectedRider, setSelectedRider] = useState<OptionType | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<OptionType | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<string>("all");

  /* ---------- Dropdown Options ---------- */
  const [riderOptions, setRiderOptions] = useState<OptionType[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<OptionType[]>([]);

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

  /* ---------- Fetch Dropdown Options ---------- */
 useEffect(() => {
  const fetchDropdownOptions = async () => {
    try {
      // Fetch riders for dropdown
      const ridersRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/dropdown/list`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      
      if (ridersRes.ok) {
        const ridersData = await ridersRes.json();
        setRiderOptions(ridersData.data || []);
      }


      const warehousesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/warehouses/dropdown`, 
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      
      if (warehousesRes.ok) {
        const warehousesData = await warehousesRes.json();
        setWarehouseOptions(warehousesData.data || []);
      }
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  fetchDropdownOptions();
}, []);

  /* ---------- Delete ---------- */
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This rider will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Delete failed");

      toast.success("Rider deleted successfully");
      setReload((prev) => prev + 1);
      // Reset filters if needed
      if (selectedRider?.value === id.toString()) {
        setSelectedRider(null);
      }
    } catch {
      toast.error("Failed to delete rider");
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
    { 
      label: "Rider", 
      key: "rider_info",
      thClassName: "text-start",
      tdClassName: "text-start"
    },
    { 
      label: "Contact", 
      key: "contact",
      thClassName: "text-start",
      tdClassName: "text-start"
    },
    { 
      label: "Vehicle", 
      key: "vehicle",
      thClassName: "text-start",
      tdClassName: "text-start"
    },
    { 
      label: "Warehouse", 
      key: "warehouse",
      thClassName: "text-start",
      tdClassName: "text-start"
    },
    { 
      label: "Status", 
      key: "status",
      thClassName: "text-center",
      tdClassName: "text-center"
    },
    { 
      label: "Created", 
      key: "created_at",
      thClassName: "text-center",
      tdClassName: "text-center"
    },
  ];

  /* ---------- Actions ---------- */
  const actions = [
    {
      icon: "las la-eye",
      className: "btn btn-sm btn-outline-info rounded-circle me-2",
      onClick: (id: number) => router.push(`/admin/riders/view/${id}`),
      title: "View Details",
    },
    {
      icon: "las la-edit",
      className: "btn btn-sm btn-outline-primary rounded-circle me-2",
      onClick: (id: number) => router.push(`/admin/riders/${id}/edit`),
      title: "Edit",
    },
    {
      icon: "las la-trash",
      className: "btn btn-sm btn-outline-danger rounded-circle",
      onClick: (id: number) => handleDelete(id),
      title: "Delete",
    },
  ];

  /* ---------- Fetch Riders ---------- */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchData = async () => {
      try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append("search", debouncedSearch);
        params.append("page", currentPage.toString());
        params.append("per_page", rowsPerPage.toString());
        
        if (selectedRider?.value) {
          params.append("rider_id", selectedRider.value);
        }
        
        if (selectedWarehouse?.value) {
          params.append("warehouse_id", selectedWarehouse.value);
        }
        
        if (statusFilter !== "all") {
          params.append("status", statusFilter);
        }
        
        if (vehicleTypeFilter !== "all") {
          params.append("vehicle_type", vehicleTypeFilter);
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/riders?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error("Fetch failed");

        const json = await res.json();

        const transformed = json.data.map((r: any, i: number) => ({
          index: (currentPage - 1) * rowsPerPage + i + 1,
          id: r.id,
          rider_info: `
            <div class="d-flex align-items-center">
            
              ${r.profile_photo ? 
                `<img src="${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${r.profile_photo}" 
                      class="rounded-circle me-2" 
                      width="40" 
                      height="40" 
                      style="object-fit: cover;"
                      alt="${r.full_name}" />` : 
                `<div class="bg-secondary bg-opacity-10 rounded-circle me-2 d-flex align-items-center justify-content-center" 
                      style="width: 40px; height: 40px;">
                  <User size={20} class="text-secondary" />
                </div>`
              }
              <div>
                <div class="fw-semibold">${r.full_name || "-"}</div>
                <small class="text-muted">${r.nid_number || "No NID"}</small>
              </div>
            </div>
          `,
          contact: `
            <div>
              <div class="fw-semibold">${r.mobile || "-"}</div>
              <small class="text-muted">${r.email || "No email"}</small>
            </div>
          `,
          vehicle: `
            <div>
              <div class="fw-semibold">${r.vehicle_number || "No Vehicle"}</div>
              <small class="text-muted">${r.vehicle_type ? r.vehicle_type.charAt(0).toUpperCase() + r.vehicle_type.slice(1) : "-"} • ${r.vehicle_brand || ""} ${r.vehicle_model || ""}</small>
            </div>
          `,
          warehouse: r.warehouse?.title || 
            `<span class="text-muted">Not Assigned</span>`,
          status: r.status === 1
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-secondary">Inactive</span>`,
          created_at: new Date(r.created_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        }));

        setRiders(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          toast.error("Failed to fetch riders");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [debouncedSearch, currentPage, rowsPerPage, reload, selectedRider, selectedWarehouse, statusFilter, vehicleTypeFilter]);

  /* ---------- Reset Filters ---------- */
  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setSelectedRider(null);
    setSelectedWarehouse(null);
    setStatusFilter("all");
    setVehicleTypeFilter("all");
    setCurrentPage(1);
  };

  return (
    <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
      <div className="card-header bg-white py-3 d-flex justify-content-between">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
            <User className="text-primary" size={24} />
          </div>
          <div>
            <h5 className="mb-0 fw-semibold">All Riders</h5>
            <small className="text-muted">{totalRows} total riders</small>
          </div>
        </div>

        <Link
          href="/admin/riders/create"
          className="btn btn-primary rounded-pill px-4"
        >
          <Plus size={16} className="me-1" />
          Add New Rider
        </Link>
      </div>

      <div className="card-body p-0">
        <div className="p-3">
          {/* Search and Filters */}
          <div className="row mb-3">
            {/* Search Input */}
            <div className="col-lg-6 mb-3">
              <div className="position-relative">
                <Search
                  size={20}
                  className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                />
                <input
                  className="form-control ps-5 rounded-pill bg-light"
                  placeholder="Search by name, mobile, vehicle number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3"
                    onClick={() => setSearch("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Reset Button */}
            <div className="col-lg-6 mb-3 d-flex justify-content-end">
              <button
                type="button"
                className="btn btn-outline-secondary rounded-pill px-3"
                onClick={resetFilters}
              >
                <X size={16} className="me-1" />
                Reset Filters
              </button>
            </div>
          </div>

          {/* Filter Row */}
          <div className="row g-3 mb-4">
            {/* Rider Filter */}
            <div className="col-lg-3">
              <label className="form-label small fw-semibold text-muted mb-1">
              
                Select Rider
              </label>
              <Select
                options={riderOptions}
                value={selectedRider}
                onChange={setSelectedRider}
                placeholder="All Riders"
                isClearable
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>

            {/* Warehouse Filter */}
            <div className="col-lg-3">
              <label className="form-label small fw-semibold text-muted mb-1">
               
                Select Warehouse
              </label>
              <Select
                options={warehouseOptions}
                value={selectedWarehouse}
                onChange={setSelectedWarehouse}
                placeholder="All Warehouses"
                isClearable
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>

            {/* Status Filter */}
            <div className="col-lg-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Status
              </label>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>

            {/* Vehicle Type Filter */}
            <div className="col-lg-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Vehicle Type
              </label>
              <select
                className="form-select"
                value={vehicleTypeFilter}
                onChange={(e) => setVehicleTypeFilter(e.target.value)}
              >
                <option value="all">All Vehicles</option>
                <option value="bike">Bike</option>
                <option value="cycle">Cycle</option>
                <option value="car">Car</option>
                <option value="van">Van</option>
              </select>
            </div>

            {/* Active Filters Display */}
            <div className="col-lg-2 d-flex align-items-end">
              {(selectedRider || selectedWarehouse || statusFilter !== "all" || vehicleTypeFilter !== "all") && (
                <div className="d-flex align-items-center">
                  <Filter size={14} className="me-1 text-muted" />
                  <small className="text-muted">
                    {[
                      selectedRider && "Rider",
                      selectedWarehouse && "Warehouse",
                      statusFilter !== "all" && "Status",
                      vehicleTypeFilter !== "all" && "Vehicle"
                    ].filter(Boolean).length} filters active
                  </small>
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary mb-2" />
              <div className="text-muted">Loading riders...</div>
            </div>
          ) : (
            <OrdersTable
              loading={loading}
              columns={columns}
              data={riders}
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