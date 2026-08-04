"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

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
	const [inventoryData, setInventoryData] = useState<any[]>([]);

	const router = useRouter();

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

	

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const fetchData = async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/reports/stock?search=${encodeURIComponent(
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

							warehouse_stock: (
								<>
									{items?.map((item, idx) => (
									<div key={idx}>
										{(item.warehouse?.length ?? 0) > 0 ? (
										item?.warehouse.map((stock, i) => (
											<div key={i}>
											{stock?.warehouse_name || ""} - {stock?.qty || 0}
											</div>
										))
										) : (
										<div></div>
										)}
									</div>
									))}
								</>
								)

							
						};
					
				});

				setProduct(transformed);
				setTotalRows(json.total);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					console.error("Failed to fetch products:", err);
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
		
		{
			label: "Stock",
			key: "total_stock",
			thClassName: "",
		},
			{
			label: "Warehouse Stock",
			key: "warehouse_stock",
			thClassName: "",
		},
		
	];

	const actions = [];

	return (
		<div>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>Stock Report</h5>
							<small className='text-muted'>{totalRows} total products</small>
						</div>
					</div>
					
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='mb-3'>
							<div className='position-relative'>
								<i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
								<input
									type='text'
									className='form-control ps-5 border rounded-pill bg-light'
									placeholder='Search products by name'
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
	);
}
