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
	const [products, setProduct] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [reload, setReload] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const [showInventoryModal, setShowInventoryModal] = useState(false);
	const [inventoryData] = useState<any[]>([]);

	const router = useRouter();
	const canAddProduct = usePermission("add_new_product");
	const canEdit = usePermission("product_edit");
	const canDelete = usePermission("product_delete");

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

	const toggleProductStatus = async (
		productId: number,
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

		const fetchData = async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/products/get-admin-product?search=${encodeURIComponent(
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
									<div className='col-auto'>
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
							info: (
								<>
									<strong>Num of Sale:</strong> {product.num_of_sale} Times{" "}
									<br />
									<strong>Rating:</strong> {product.rating}
								</>
							),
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
			} catch (err: any) {
				if (err.name !== "AbortError") {
					// fetch error suppressed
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

	const handleDelete = async (id: any) => {
		const result = await Swal.fire({
			title: "Are you sure?",
			text: "This action cannot be undone.",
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
			tdClassName: "text-center",
			thClassName: "text-center",
		},
		{
			label: "Product",
			key: "name",
			thClassName: "ps-3",
		},
		// {
		// 	label: "Statistics",
		// 	key: "info",
		// 	thClassName: "",
		// },
		{
			label: "Inventory",
			key: "total_stock",
			thClassName: "",
		},
		{
			label: "Seller",
			key: "added_by",
			thClassName: "",
		},
		{
			label: "Today's Deal",
			key: "todays_deal",
			thClassName: "text-center",
			tdClassName: "text-center",
		},
		{
			label: "Status",
			key: "published",
			thClassName: "text-center",
			tdClassName: "text-center",
		},
		{
			label: "Featured",
			key: "featured",
			thClassName: "text-center",
			tdClassName: "text-center",
		},
	];

	const actions = [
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
		<PermissionGuard permission="show_in_house_products">
		<div>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>Product Inventory</h5>
							<small className='text-muted'>{totalRows} total products</small>
						</div>
					</div>
					{canAddProduct && <div>
						<button
							className='btn btn-primary btn-sm d-flex align-items-center'
							style={{
								borderRadius: "0.25rem",
								boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
							}}
							onClick={() => router.push("/admin/products")}>
							<i className='las la-plus me-1'></i>
							Add New Product
						</button>
					</div>}
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='mb-3'>
							<div className='position-relative'>
								<i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
								<input
									type='text'
									className='form-control ps-5 border rounded-pill bg-light'
									placeholder='Search products by name...'
									value={search}
									onChange={handleSearchChange}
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

						{loading ? (
							<div className='text-center py-4'>
								<div
									className='spinner-border text-primary mb-2'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted small'>Loading your products...</div>
							</div>
						) : (
							<OrdersTable
								loading={false}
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

			{/* Inventory Modal */}
			{showInventoryModal && (
				<>
					{/* backdrop */}
					<div
						className='modal-backdrop fade show'
						style={{ zIndex: 1040 }}
						onClick={() => setShowInventoryModal(false)}></div>
					
					<div className='modal fade show d-block' style={{ zIndex: 1050 }}>
						<div className='modal-dialog modal-dialog-centered modal-lg'>
							<div className='modal-content border-0 shadow-lg'>
								<div className='modal-header bg-light border-0'>
									<h5 className='modal-title fw-semibold'>Product Inventory Details</h5>
									<button
										type='button'
										className='btn-close'
										onClick={() => setShowInventoryModal(false)}></button>
								</div>

								<div className='modal-body p-4'>
									<div className='table-responsive'>
										<table className='table table-hover'>
											<thead>
												<tr>
													<th>#</th>
													<th>SKU</th>
													<th>Quantity</th>
												</tr>
											</thead>
											<tbody>
												{inventoryData.map((stock: any, index: number) => (
													<tr key={index}>
														<td>{index + 1}</td>
														<td className='fw-medium'>{stock.sku || 'N/A'}</td>
														<td>
															<span className='badge bg-primary'>
																{stock.qty || '0'}
															</span>
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								</div>
								<div className='modal-footer border-0 bg-light'>
									<button
										className='btn btn-secondary px-4'
										onClick={() => setShowInventoryModal(false)}>
										Close
									</button>
								</div>
							</div>
						</div>
					</div>
				</>
			)}
		</div>
		</PermissionGuard>
	);
}
