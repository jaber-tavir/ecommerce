"use client";
import OrdersTable from "@/components/OrdersTable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

export default function CategoryPage() {
	const router = useRouter();
	const canAdd = usePermission("add_product_category");
	const canEdit = usePermission("edit_product_category");
	const canDelete = usePermission("delete_product_category");
	// Table data
	const [categories, setCategories] = useState([]);
	const [loading, setLoading] = useState(true);
	const [reload, setReload] = useState(0);

	// Search with debouncing
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");

	// Pagination
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);

	// Add debounced search effect
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(search);
			setCurrentPage(1);
		}, 700);

		return () => {
			clearTimeout(timer);
		};
	}, [search]);

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
	};

	const handleDelete = async (id: any) => {
		const result = await Swal.fire({
			title: "Are you sure?",
			text: "You won't be able to revert this!",
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: "Yes, delete it!",
			cancelButtonText: "Cancel",
		});

		if (result.isConfirmed) {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

				toast.success("Category deleted successfully");
				setReload((prev) => prev + 1);
			} catch {
				setLoading(false);
				toast.error("Something went wrong");
			} finally {
				setLoading(false);
			}
		}
	};

	// Columns
	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Image", key: "image" },
		{ label: "Name", key: "name" },
		{ label: "Featured", key: "featured" },
		{ label: "Created", key: "created_at" },
	];

	// Actions
	const actions = [
		...(canEdit ? [{
			icon: 'las la-edit',
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/category/${id}/edit`),
			title: "Edit",
		}] : []),
		...(canDelete ? [{
			icon: 'las la-trash',
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		}] : []),
	];

	// Fetch categories from API
	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const fetchData = async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/categories?search=${encodeURIComponent(
						debouncedSearch,
					)}&page=${currentPage}&per_page=${rowsPerPage}`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
						signal: controller.signal,
					},
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

				const json = await res.json();

				// Transform data to include index and format fields
				const transformed = json.data.map((cat: any, i: number) => ({
					index: (currentPage - 1) * rowsPerPage + i + 1,
					id: cat.id,
					image: cat.banner
						? `<img src="${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${cat.banner}" alt="${cat.name}" class="rounded" style="width: 50px; height: 50px; object-fit: cover;" />`
						: `<div class="bg-light rounded d-flex align-items-center justify-content-center" style="width: 50px; height: 50px;"><span class="text-muted">📷</span></div>`,
					name: cat.name,
					slug: cat.slug,
					featured: cat.featured
						? `<span class="badge badge-success">Yes</span>`
						: `<span class="badge badge-secondary">No</span>`,
					created_at: new Date(cat.created_at).toLocaleDateString("en-GB", {
						day: "2-digit",
						month: "short",
						year: "numeric",
					}),
				}));

				setCategories(transformed);
				setTotalRows(json.total);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					toast.error("Failed to fetch categories");
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();

		return () => {
			controller.abort();
		};
	}, [debouncedSearch, currentPage, rowsPerPage, reload]);

	return (
		<PermissionGuard permission="view_product_categories">
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-3'>
							<List className='text-primary' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>All Categories</h5>
							<small className='text-muted'>{totalRows} total categories</small>
						</div>
					</div>
				{canAdd && <Link
						href='/admin/category/create'
						className='btn btn-primary rounded-pill px-4'>
						<Plus size={16} className='me-1' />
						Add New Category
					</Link>}			</div>
				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='row mb-3'>
							<div className='col-lg-6 mb-2'>
								<div className='position-relative'>
									<Search
										className='position-absolute top-50 start-0 translate-middle-y ms-3 text-muted'
										size={20}
									/>
									<input
										type='text'
										className='form-control ps-5 border rounded-pill bg-light'
										value={search}
										onChange={handleSearchChange}
										placeholder='Search categories...'
									/>
									{search && (
										<button
											className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
											type='button'
											onClick={() => {
												setSearch("");
												setDebouncedSearch("");
											}}>
											<X size={16} />
										</button>
									)}
								</div>
							</div>
						</div>

						{loading ? (
							<div className='text-center py-5'>
								<div
									className='spinner-border text-primary mb-3'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted'>Loading categories...</div>
							</div>
						) : (
							<OrdersTable
								loading={loading}
								columns={columns}
								data={categories}
								actions={actions}
								currentPage={currentPage}
								rowsPerPage={rowsPerPage}
								totalRows={totalRows}
								onPageChange={setCurrentPage}
								onRowsPerPageChange={setRowsPerPage}
								className='table table-hover'
							/>
						)}
					</div>
				</div>
			</div>
		</>
		</PermissionGuard>
	);
}
