// src/app/admin/dashboard/page.tsx
"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Swal from "sweetalert2";
import SwitchToggle from "@/components/SwitchToggle";
import { toast } from "react-toastify";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

export default function Home() {
	const [products, setProduct] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [reload, setReload] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const router = useRouter();
	const canEdit = usePermission('product_edit');
	const canDelete = usePermission('product_delete');

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(search);
			setCurrentPage(1);
		}, 700);

		return () => {
			clearTimeout(handler);
		};
	}, [search]);

	const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
	};

	const toggleProductStatus = async (
		productId: number | string,
		statusField: string,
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
					`${process.env.NEXT_PUBLIC_API_URL}/products/change-product-status`,
					{
						method: "POST",
						body: JSON.stringify({
							id: productId,
							status: statusField,
						}),
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
							"Content-Type": "application/json",
						},
					},
				);

				const data = await res.json();

				if (!res.ok) {
					alert(data.error || "Something went wrong");
					return;
				}

				toast.success("Data updated successfully");
				setReload((prev) => prev + 1);
			} catch {
				alert("Network error");
			}
		}
	};

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL
					}/products/get-seller-product/pending?search=${encodeURIComponent(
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

				const transformed = json?.data.map((d: any, i: number) => {
					const index = (currentPage - 1) * rowsPerPage + i + 1;

					let product = d.product;
					let items = d.items;
					return {
						index,
						id: d.id,
						name: (
							<div className='row'>
								<div className='col-auto p-0'>
									<AvatarImage
										src={
											product.thumbnail_img
												? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
												: "/assets/img/placeholder.jpg"
										}
										fallbackSrc='/assets/img/placeholder.jpg'
										width={50}
										height={50}
										alt={product.name}
										className='rounded-full'
									/>
								</div>
								<div className='col'>
									<span>{product.name}</span>
								</div>
							</div>
						),

						info: `<strong>Num of Sale:</strong>${product.num_of_sale} Times <br> <strong> Rating:</strong>${product.rating}`,
						total_stock: (
							<>
								{items?.map((item, i) => (
									<div key={i}>
										{product.variant_product === 1
											? `${item?.skuCode || ""} - ${item?.stock?.stock || 0}`
											: item?.stock?.stock || 0}
									</div>
								))}
							</>
						),

						added_by: product.user?.name,
						todays_deal: (
							<SwitchToggle
								label=''
								name='todays_deal'
								value={product.todays_deal}
								onChange={() =>
									toggleProductStatus(d.id, "todays_deal")
								}
								labelCol={12}
								inputCol={12}
							/>
						),
						published: (
							<SwitchToggle
								label=''
								name='published'
								value={product.published}
								onChange={() => toggleProductStatus(d.id, "published")}
								labelCol={12}
								inputCol={12}
							/>
						),
						featured: (
							<SwitchToggle
								label=''
								name='featured'
								value={product.featured}
								onChange={() => toggleProductStatus(d.id, "featured")}
								labelCol={12}
								inputCol={12}
							/>
						),
					};

				});

				setProduct(transformed);
				setTotalRows(json.total);
			} catch {
			} finally {
				setLoading(false);
			}
		}, 500);

		return () => {
			clearTimeout(timeoutId);
			controller.abort();
		};
	}, [debouncedSearch, currentPage, rowsPerPage, reload]);

	const handleDelete = async (id: any) => {
		const result = await Swal.fire({
			title: "Are you sure?",
			text: "Please confirm to continue",
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: "Yes, delete it!",
			cancelButtonText: "Cancel",
		});

		if (result.isConfirmed) {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

				toast.success("Product deleted successfully");
				setReload((prev) => prev + 1);
			} catch {
				setLoading(false);
				toast.error("Something went wrong");
			} finally {
				setLoading(false);
			}
		}
	};

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Name", key: "name" },
		// { label: "Info", key: "info" },
		{ label: "Total Stock", key: "total_stock" },
		{ label: "Added By", key: "added_by" },
		{ label: "Todays Deal", key: "todays_deal" },
		{ label: "Published", key: "published" },
		{ label: "Featured", key: "featured" },
	];

	const actions = [
		{
			icon: "las la-check",
			className: "btn btn-sm btn-outline-success rounded-circle me-2",
			onClick: (id: string) => toggleProductStatus(id, "approved"),
			title: "Approve",
		},
		...(canEdit ? [{
			icon: "las la-edit",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/products/${id}`),
			title: "Edit",
		}] : []),
		...(canDelete ? [{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		}] : []),
	];

	return (
		<PermissionGuard permission="view_seller_product_pending_list">
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-warning bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>Seller Pending Product List</h5>
							<small className='text-muted'>{totalRows} total products</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='d-flex flex-column gap-3 mb-3'>
							<div className='d-flex flex-column flex-md-row gap-3'>
								<div className='flex-fill position-relative'>
									<i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
									<input
										type='text'
										className='form-control ps-5 border-lg'
										value={search}
										onChange={handleInputChange}
										placeholder='Search products'
									/>
									{search && (
										<button
											className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
											type='button'
											onClick={() => {
												setSearch("");
												setDebouncedSearch("");
											}}>
											<i className='las la-times'></i>
										</button>
									)}
								</div>
							</div>
						</div>

						{loading ? (
							<div className='text-center py-4'>
								<div
									className='spinner-border text-primary mb-2'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted small'>
									Loading pending products...
								</div>
							</div>
						) : (
							<OrdersTable
								loading={loading}
								columns={columns}
								data={products}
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
		</PermissionGuard>
	);
}
