"use client";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { getCookie } from "cookies-next";
import SelectField from "@/components/SelectField";
import InputField from "@/components/InputField";
import TextAreaField from "@/components/TextAreaField";
import AvatarImage from "@/components/AvatarImage";
import { useRouter } from "next/navigation";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { CreditCard, CloudUpload } from "lucide-react";

export default function Home() {
	const [submitting, setSubmitting] = useState(false);
	const [showModal, setShowModal] = useState(false);
	const [showPlaceOrderModal, setShowPlaceOrderModal] = useState(false);
	const [userAddress, setUserAddress] = useState<Option[]>([]);
	const [categories, setCategories] = useState<Option[]>([]);
	const [categoryID, setCategoryID] = useState(null);
	const [searchProduct, setSearchProduct] = useState("");
	const [brandID, setBrandID] = useState(null);
	const [brands, setBrands] = useState<Option[]>([]);
	const [users, setUsers] = useState<Option[]>([]);
	const [products, setProducts] = useState<Option[]>([]);



	const [divisions, setDivisions] = useState<any[]>([]);
	const [districts, setDistricts] = useState<any[]>([]);
	const [upazillas, setUpazillas] = useState<any[]>([]);
	const [unions, setUnions] = useState<any[]>([]);


	const [addNewCustomer, setAddNewCustomer] = useState(false);
	const [newAddress, setNewAddress] = useState(false);
	const [open, setOpen] = useState<"shipping" | "discount" | null>(null);
	const [cart, setCart] = useState<
		{
			stockId: number;
			productId: number;
			name: string;
			price: number;
			qty: number;
			image: "";

		}[]
	>([]);


	const [userForm, setUserForm] = useState({
		address_id: "",
		customer_id: "",
		add_new_address: "",
		shipping_amount: 0.00,
		discount_amount: 0.00,
		sub_total: 0.00,
		total: 0.00,
		name: "",
		email: "",
		phone: "",
		address: "",
		division_id: "",
		district_id: "",
		upazilla_id: "",
		union_id: "",

		division: "",
		district: "",
		upazilla: "",
		union: "",

	});

	useEffect(() => {
		const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
		const total =
			subTotal +
			Number(userForm.shipping_amount || 0) -
			Number(userForm.discount_amount || 0);

		setUserForm((prev) => ({
			...prev,
			sub_total: subTotal || 0.0,
			total: total,
		}));
	}, [cart, userForm.shipping_amount, userForm.discount_amount]);



	const handelPlaceOrderModal = () => {

		if (cart.length > 0) {
			console.log('user and userForm', userForm);
			// if(userForm.name && userForm.email && userForm.phone){
			if (userForm.name && userForm.address) {
				setShowPlaceOrderModal(true);
			} else {

				toast.error("Please add the customer address first.");
			}

		} else {
			toast.error("First, add the product to the cart.");
		}

	}

	const handleCustomerSelectedAddress = (user, address) => {

		setAddNewCustomer(false);

		setUserForm((prev) => ({
			...prev,
			address_id: address?.id,
			name: user?.name,
			email: user?.email,
			phone: user?.phone,
			address: address?.address,
			division: address?.division?.name,
			district: address?.district?.name,
			upazilla: address?.upazilla?.name,
			union: address?.union?.name,
		}));

	}

	const handleSellProduct = (stockItem, product) => {
		setCart((prevCart) => {
			const existingIndex = prevCart.findIndex((item) => item.stockId === stockItem?.id);
			if (existingIndex !== -1) {
				return prevCart.map((item, idx) =>
					idx === existingIndex ? { ...item, qty: item.qty + 1 } : item
				);
			} else {
				// stock not in cart → add new with qty 1
				return [
					...prevCart,
					{
						stockId: stockItem?.stock?.id,
						productId: product.id,
						name: stockItem.skuCode ? stockItem.skuCode : product.name,
						price: stockItem.price,
						qty: 1,
						image: product.thumbnail_img,
					},
				];
			}
		});
	};


	const handleRemove = (stockId: number) => {
		setCart((prev) => prev.filter((p) => p.stockId !== stockId));
	};

	// Increase quantity
	const handleIncrease = (stockId: number) => {
		setCart((prev) =>
			prev.map((p) =>
				p.stockId === stockId ? { ...p, qty: p.qty + 1 } : p
			)
		);
	};

	//  Decrease quantity
	const handleDecrease = (stockId: number) => {
		setCart((prev) =>
			prev.map((p) =>
				p.stockId === stockId
					? { ...p, qty: Math.max(1, p.qty - 1) }
					: p
			)
		);
	};

	const handleOpenModal = () => {
		setShowModal(true);
		setAddNewCustomer(false);
	};
	// Division, District,Upazilla, Union 

	const fetchData = async (endpoint: string, body = {}) => {
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/${endpoint}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: Object.keys(body).length ? JSON.stringify(body) : undefined,
		});
		const json = await res.json();
		return json.map((d: any) => ({
			value: d.id,
			label: `${d.name} (${d.bn_name})`,
		}));
	};

	// 🔹 Fetch divisions once

	useEffect(() => {
		if (userForm.customer_id) {
			fetchUserAddress(userForm.customer_id);

		}
	}, [userForm.customer_id]);


	const fetchUserAddress = async (id) => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, {
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
					"Content-Type": "application/json",
				},
				method: "GET",
			});
			const data = await res.json();

			setUserAddress(data.user);
		} catch (err) {
			if (err instanceof Error) {
				toast.error(`Failed to fetch categories: ${err.message}`);
			} else {
				toast.error(`Failed to fetch categories: ${String(err)}`);
			}
		}
	};

	useEffect(() => {
		fetchData("divisions").then(setDivisions);
	}, []);


	//End Division, District,Upazilla, Union 
	const fetchCategories = async () => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories/get-category`, {
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
					"Content-Type": "application/json",
				},
				method: "GET",
			});
			const data = await res.json();
			const options = data.map((cat: any) => ({
				value: cat.id,
				label: cat.name,
			}));
			setCategories(options);
		} catch (err) {
			if (err instanceof Error) {
				toast.error(`Failed to fetch categories: ${err.message}`);
			} else {
				toast.error(`Failed to fetch categories: ${String(err)}`);
			}
		}
	};


	const fetchBrands = async () => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/brands/get-brands`, {
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
					"Content-Type": "application/json",
				},
				method: "GET",
			});
			const data = await res.json();
			const options = data.map((brand: any) => ({
				value: brand.id,
				label: brand.name,
			}));
			setBrands(options);
		} catch (err) {
			if (err instanceof Error) {
				toast.error(`Failed to fetch brand: ${err.message}`);
			} else {
				toast.error(`Failed to fetch brand: ${String(err)}`);
			}
		}
	};

	const fetchUser = async () => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/find/customer`, {
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
					"Content-Type": "application/json",
				},
				method: "POST",
			});
			const data = await res.json();
			const options = data.map((user: any) => ({
				value: user.id,
				label: user.name,
			}));
			setUsers(options);
		} catch (err) {
			if (err instanceof Error) {
				toast.error(`Failed to fetch categories: ${err.message}`);
			} else {
				toast.error(`Failed to fetch categories: ${String(err)}`);
			}
		}
	};

	useEffect(() => {
		fetchCategories();
		fetchBrands();
		fetchUser();
	}, []);


	const fetchProducts = async () => {
		try {
			const controller = new AbortController();

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/products/pos/fetch?search_product=${encodeURIComponent(
					searchProduct || ""
				)}&category_id=${categoryID || ""}&brand_id=${brandID || ""}`,
				{
					method: "GET",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					signal: controller.signal,
				}
			);

			const data = await res.json();
			setProducts(data); // update state
			console.log('products is', data);
		} catch (error) {
			console.error("Failed to fetch products:", error);
		}
	};


	useEffect(() => {
		if (!categoryID && !brandID && !searchProduct) return;
		fetchProducts();
	}, [categoryID, brandID, searchProduct]);



	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);

		const payload = {
			...userForm,
			cart: cart.map(item => ({
				stock_id: item.stockId,
				product_id: item.productId,
				name: item.name,
				price: item.price,
				qty: item.qty,
				image: item.image,
			})),
		};

		console.log('show payload', payload);


		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/pos`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${getCookie("token")}`, // if you use token auth
				},
				body: JSON.stringify(payload),
			});

			const json = await res.json();
			if (res.ok) {

				toast.success("Submitted successfully");
				setShowPlaceOrderModal(false);
				setTimeout(() => {
					router.push("admin/orders");
				}, 1000);
			}

		}
		catch (err) {

			if (err instanceof Error) {
				toast.error(err.message);
			} else {
				toast.error(String(err));
			}
		}
		finally {
			setSubmitting(false);
		}
	};

	console.log('userForm', userForm)

	return (
		<PermissionGuard permission="pos">
			<>
			<section>
				<div className='row gutters-5'>
					{/* Left: Product Filters */}
					<div className='col-md-7'>
						<div className='row gutters-5 mb-3'>
							<div className='col-md-6 mb-2 mb-md-0'>
								<InputField
									name="product_name"
									placeholder="Search by Product Name"
									value={searchProduct}
									onChange={(e) => setSearchProduct(e.target.value)}
									labelCol={0}
									inputCol={12}
								/>

							</div>
							<div className='col-md-3 col-6'>
								<SelectField
									className="form-control form-control-lg"
									name="category_id"
									options={categories}
									value={categories.find(c => c.value === categoryID) || null}
									onChange={(selectedOption) =>
										setCategoryID(selectedOption ? selectedOption.value : null)
									}
									placeholder="Nothing Selected"
									isClearable
									labelCol={0}
									inputCol={12}
								/>
							</div>
							<div className='col-md-3 col-6'>
								<SelectField
									className="form-control form-control-lg"
									name="brand_id"
									options={brands}
									value={brands.find(c => c.value === brandID) || null}
									onChange={(selectedOption) =>
										setBrandID(selectedOption ? selectedOption.value : null)
									}
									placeholder="Nothing Selected"
									isClearable
									labelCol={0}
									inputCol={12}
								/>
							</div>
						</div>

						{/* Product List */}
						<div className='aiz-pos-product-list c-scrollbar-light'>

							<div className='product-card xm-2 xp-2 xborder cursor-pointer row'>

								{products?.map((data) =>
									data?.items?.map((item) => (
										<div className="col-md-4" key={item?.id} onClick={() => handleSellProduct(item, data?.product)}>
											<div className="card bg-white c-pointer product-card hov-container">
												<div className="position-relative">
													<span className="absolute-top-left mt-1 ml-1 mr-0">
														<span className="badge badge-inline badge-success fs-13">
															In stock: {item.stock?.stock} {/* stock quantity */}
														</span>
													</span>
													<span className="badge badge-inline badge-warning absolute-bottom-left mb-1 ml-1 mr-0 fs-13 text-truncate">
														{item?.skuCode || ""}
													</span>

													<AvatarImage
														src={
															data?.product?.thumbnail_img
																? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data?.product?.thumbnail_img}`
																: "/assets/img/placeholder.jpg"
														}

														fallbackSrc='/assets/img/placeholder.jpg'
														width={100}
														height={100}
														alt={data?.product?.name}
														className='rounded-full card-img-top img-fit h-120px h-xl-180px h-xxl-210px mw-100 mx-auto'
													/>
												</div>

												<div className="card-body p-2 p-xl-3">
													<div className="text-truncate fw-600 fs-14 mb-2">{data?.product?.name}</div>
													<div>
														<span>${item?.price?.toLocaleString("en-BD")}</span>
													</div>
												</div>

												<div
													className="add-plus absolute-full rounded overflow-hidden hov-box"
													data-stock-id={item?.stock?.id}
												>
													<div className="absolute-full bg-dark opacity-50"></div>
													<i className="las la-plus absolute-center la-6x text-white"></i>
												</div>
											</div>
										</div>
									))
								)}

							</div>

						</div>
					</div>

					{/* Right: Cart */}

					<div className='col-md-5 w-md-400px'>
						<div className='card mb-3'>
							<div className='card-body'>
								{/* Customer Selection */}
								<div className='xd-flex xborder-bottom row pb-3'>
									<div className="col-md-10">

										<SelectField
											className="form-control form-control-lg"
											name="customer_id"
											options={[
												{ value: "add_new", label: "Add New Customer" },
												...users,
											]}
											value={
												[{ value: "add_new", label: "Add New Customer" }, ...users]
													.find((c) => c.value === userForm.customer_id) || null
											}
											onChange={(selectedOption: any) => {
												setUserForm((prev) => ({
													...prev,
													add_new_address: false,
												}))


												if (selectedOption?.value === "add_new") {

													setShowModal(true);
													setAddNewCustomer(true);
													setUserForm((prev) => ({
														...prev,
														add_new_address: true,
													}))
													return;
												} else {

													setUserForm((prev) => ({
														...prev,
														name: selectedOption ? selectedOption.label : null,

													}));

												}



												setUserForm((prev) => ({
													...prev,
													customer_id: selectedOption ? selectedOption.value : null,
												}));
											}}
											placeholder="Select or Add Customer"
											isClearable
											labelCol={0}
											inputCol={12}
										/>

									</div>
									<div className="col-md-2">

										<button
											type='button'
											className='btn btn-icon btn-light'
											onClick={handleOpenModal}>
											<i className='las la-truck'></i>
										</button>
									</div>



								</div>

								{/* Cart Items */}
								<div className='aiz-pos-cart-list mb-4 mt-3 c-scrollbar-light'>
									<ul className='list-group list-group-flush'>
										<ul className="list-group">
											<ul className="list-group">
												{cart.map((item) => (
													<li key={item.stockId} className="list-group-item py-2 px-3">
														<div className="row align-items-center g-2">

															{/* Quantity Controls */}
															<div className="col-auto">
																<div className="d-flex flex-column align-items-center border rounded p-1 bg-light">
																	<button
																		type="button"
																		className="btn btn-sm btn-outline-secondary py-0 px-1"
																		onClick={(e) => {
																			e.preventDefault();
																			handleIncrease(item.stockId);
																		}}
																	>
																		<i className="las la-plus"></i>
																	</button>

																	<input
																		type="text"
																		value={item.qty}
																		readOnly
																		className="form-control text-center border-0 py-0 my-1 fw-bold"
																		style={{ width: "40px", background: "transparent" }}
																	/>

																	<button
																		type="button"
																		className="btn btn-sm btn-outline-secondary py-0 px-1"
																		onClick={(e) => {
																			e.preventDefault();
																			handleDecrease(item.stockId);
																		}}
																		disabled={item.qty <= 1}
																	>
																		<i className="las la-minus"></i>
																	</button>
																</div>
															</div>

															{/* Product Info */}
															<div className="col">
																<div className="fw-semibold text-truncate">{item.name}</div>
																<small className="text-muted">
																	${item.price.toLocaleString("en-BD")} × {item.qty}
																</small>
															</div>

															{/* Total Price */}
															<div className="col-auto text-end">
																<div className="fw-bold text-dark">
																	${(item.price * item.qty).toLocaleString("en-BD")}
																</div>
															</div>

															{/* Delete */}
															<div className="col-auto">
																<button
																	type="button"
																	className="btn btn-sm btn-outline-danger"
																	onClick={(e) => {
																		e.preventDefault();
																		handleRemove(item.stockId);
																	}}
																>
																	<i className="las la-trash-alt"></i>
																</button>
															</div>
														</div>
													</li>
												))}

											</ul>

										</ul>

									</ul>
								</div>

								{/* Totals */}
								<div className='lh-6'>
									<div className='d-flex mb-2 justify-content-between opacity-70'>
										<span>Sub Total</span>
										<span>{userForm.sub_total}</span>
									</div>
									<div className='d-flex mb-2  justify-content-between opacity-70'>
										<span>Tax</span>
										<span>233</span>
									</div>
									<div className='d-flex mb-2 justify-content-between opacity-70'>
										<span>Shipping</span>
										<span className='w-20 text-right'>{userForm.shipping_amount}</span>
									</div>
									<div className='d-flex mb-2  justify-content-between opacity-70'>
										<span>Discount</span>
										<span className='w-20 text-right'>{userForm.discount_amount}</span>
									</div>
									<div className='d-flex mb-2 justify-content-between fw-bold border-top pt-2 fs-18'>
										<span>Total</span>
										<span>{userForm.total}</span>
									</div>
									<div className='d-flex flex-column flex-md-row justify-content-between'>
										<div className="d-flex">
											{/* Shipping */}
											<div className="dropdown me-2">
												{open === "shipping" && (
													<div className="dropdown-menu p-3 show" style={{ display: "block" }}>
														<div className="input-group">
															<input
																type="number"
																min="0"
																value={userForm.shipping_amount}
																placeholder="Shipping Amount"
																name="shipping"
																onChange={(e) =>
																	setUserForm((prev) => ({
																		...prev,
																		shipping_amount: e.target.value,
																	}))
																}
																className="form-control"
															/>
															<div className="input-group-append">
																<span className="input-group-text">Flat</span>
															</div>
														</div>
													</div>
												)}
												<button
													className="btn btn-outline-dark btn-styled dropdown-toggle"
													type="button"
													onClick={() =>
														setOpen(open === "shipping" ? null : "shipping")
													}
												>
													Shipping
												</button>


											</div>

											{/* Discount */}
											<div className="dropdown">
												<button
													className="btn btn-outline-dark btn-styled dropdown-toggle"
													type="button"
													onClick={() =>
														setOpen(open === "discount" ? null : "discount")
													}
												>
													Discount
												</button>

												{open === "discount" && (
													<div className="dropdown-menu p-3 show" style={{ display: "block" }}>
														<div className="input-group">
															<input
																type="number"
																min="0"
																value={userForm.discount_amount}
																placeholder="Discount Amount"
																name="discount"
																onChange={(e) =>
																	setUserForm((prev) => ({
																		...prev,
																		discount_amount: e.target.value,
																	}))
																}
																className="form-control"
															/>
															<div className="input-group-append">
																<span className="input-group-text">Flat</span>
															</div>
														</div>
													</div>
												)}
											</div>
										</div>


										<div className='my-2 my-md-0'>
											<button
												onClick={() => handelPlaceOrderModal()}
												type='button'
												className='btn btn-primary btn-block'>
												Place Order
											</button>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Modal */}

				{showModal && (
					<div className="modal fade show d-block">
						<div className="modal-dialog modal-dialog-centered">
							<div className="modal-content">
								<form className="form-horizontal">
									{/* Header */}
									<div className="modal-header">
										<h5 className="modal-title">New Address</h5>
										<button
											type="button"
											className="btn-close"
											onClick={() => {
												setShowModal(false);
												setUserForm((prev) => ({
													...prev,
													add_new_address: false,
												}))

											}}
										></button>
									</div>

									{/* Body */}
									<div className="modal-body">
										{/* Existing Addresses */}
										{!addNewCustomer && !newAddress && userAddress.addresses?.length > 0 && (
											<div className="row">
												{userAddress.addresses.map((addre, index) => (
													<div
														key={addre.id}
														className="col-6"
														onClick={() => {
															setUserForm((prev) => ({
																...prev,
																address_id: addre.id,
															}));
															handleCustomerSelectedAddress(userAddress, addre);
														}}
													>
														<div
															className={`bg-light rounded-3 p-3 border-start ${userForm.address_id === addre.id ? "border-info" : ""
																} ${addre.set_default ? "border-3" : "border-2"}`}
														>
															<div className="">
																<div className="xflex-grow-1">
																	<div className="xd-flex align-items-center mb-1">
																		<h6 className="xfw-bold mb-0 me-2">{addre.address}</h6>
																		{addre.set_default === 1 && (
																			<span
																				className="badge bg-success text-white px-2 py-1"
																				style={{ fontSize: "0.75rem" }}
																			>
																				Default
																			</span>
																		)}
																	</div>
																</div>
																<div className="text-info">
																	<CreditCard size={32} />
																</div>
															</div>
														</div>
													</div>
												))}


												<div className="col-md-12 mt-1">
													<button
														type="button"
														onClick={() => {
															setAddNewCustomer(false); setUserForm((prev) => ({
																...prev,
																add_new_address: true,
															}))
														}}
														className="btn border w-100"
													>
														+ Add New
													</button>
												</div>
											</div>
										)}


										{(addNewCustomer || newAddress || userAddress.addresses?.length === 0) && (
											<>
												<div className="form-group">
													{addNewCustomer && (
														<InputField
															label="Name"
															name="name"
															placeholder="Customer Name"
															value={userForm.name}
															onChange={(e) =>
																setUserForm((prev) => ({
																	...prev,
																	name: e.target.value,
																}))
															}
															labelCol={2}
															required
															inputCol={10}
														/>
													)}

													<InputField
														label="Phone"
														name="phone"
														placeholder="Customer Phone"
														value={userForm.phone}
														onChange={(e) =>
															setUserForm((prev) => ({
																...prev,
																phone: e.target.value,
															}))
														}
														labelCol={2}
														required
														inputCol={10}
													/>

													<InputField
														label="Email"
														name="email"
														placeholder="Customer Email"
														value={userForm.email}
														onChange={(e) =>
															setUserForm((prev) => ({
																...prev,
																email: e.target.value,
															}))
														}
														labelCol={2}
														inputCol={10}
													/>


												</div>

												{/* Address */}
												<div className="form-group row">
													<label className="col-sm-2 control-label" htmlFor="address">
														Address<span className="text-danger">*</span>
													</label>
													<div className="col-sm-10">
														<textarea
															placeholder="Address"
															id="address"
															name="address"
															className="form-control"
															required
															value={userForm.address}
															onChange={(e) =>
																setUserForm((prev) => ({
																	...prev,
																	address: e.target.value,
																}))
															}
														></textarea>
													</div>
												</div>

												{/* Division */}
												<div className="form-group row">
													<label className="col-sm-2 control-label" htmlFor="divisions">
														Division
													</label>
													<div className="col-sm-10">
														<Select
															options={divisions}
															value={divisions.find(d => d.value === userForm.division_id) || null}
															onChange={async (selected) => {
																setUserForm(prev => ({
																	...prev,
																	division_id: selected?.value || "",
																	division: selected?.label || "",
																	district_id: "",
																	district: "",
																	upazilla_id: "",
																	upazilla: "",
																	union_id: "",
																	union: "",
																}));

																if (selected) {
																	const districtsData = await fetchData("districts", { division_id: selected.value });
																	setDistricts(districtsData);
																} else {
																	setDistricts([]);
																}
																setUpazillas([]);
																setUnions([]);
															}}
															placeholder="Select Division"
															isClearable
														/>

													</div>
												</div>

												{/* District */}
												<div className="form-group row">
													<label className="col-sm-2 control-label" htmlFor="district">
														District
													</label>
													<div className="col-sm-10">
														<Select
															options={districts}
															value={districts.find(d => d.value === userForm.district_id) || null}
															onChange={async (selected) => {
																setUserForm(prev => ({
																	...prev,
																	district_id: selected?.value || "",
																	district: selected?.label || "",
																	upazilla_id: "",
																	upazilla: "",
																	union_id: "",
																	union: "",
																}));

																if (selected) {
																	const upazillasData = await fetchData("upazillas", { district_id: selected.value });
																	setUpazillas(upazillasData);
																} else {
																	setUpazillas([]);
																}
																setUnions([]);
															}}
															placeholder="Select District"
															isClearable
														/>
													</div>
												</div>

												{/* Upazilla */}
												<div className="form-group row">
													<label className="col-sm-2 control-label" htmlFor="upazillas">
														Upazilla
													</label>
													<div className="col-sm-10">
														<Select
															options={upazillas}
															value={upazillas.find(u => u.value === userForm.upazilla_id) || null}
															onChange={async (selected) => {
																setUserForm(prev => ({
																	...prev,
																	upazilla_id: selected?.value || "",
																	upazilla: selected?.label || "",
																	union_id: "",
																	union: "",
																}));

																if (selected) {
																	const unionsData = await fetchData("unions", { upazilla_id: selected.value });
																	setUnions(unionsData);
																} else {
																	setUnions([]);
																}
															}}
															placeholder="Select Upazilla"
															isClearable
														/>
													</div>
												</div>
												{/* Union */}
												<div className="form-group row">
													<label className="col-sm-2 control-label" htmlFor="union">
														Union
													</label>
													<div className="col-sm-10">
														<Select
															options={unions}
															value={unions.find(u => u.value === userForm.union_id) || null}
															onChange={selected => {
																setUserForm(prev => ({
																	...prev,
																	union_id: selected?.value || "",
																	union: selected?.label || "",
																}));
															}}
															placeholder="Select Union"
															isClearable
														/>
													</div>
												</div>

												{/* Dropdowns */}
												{/* {[
													{
														label: "Division",
														value: selectedDivision,
														setter: setSelectedDivision,
														options: divisions,
													},
													{
														label: "District",
														value: selectedDistrict,
														setter: setSelectedDistrict,
														options: districts,
													},
													{
														label: "Upazilla",
														value: selectedUpazilla,
														setter: setSelectedUpazilla,
														options: upazillas,
													},
													{
														label: "Union",
														value: selectedUnion,
														setter: setSelectedUnion,
														options: unions,
													},
												].map((item) => (
													<div key={item.label} className="form-group row">
														<label
															className="col-sm-2 control-label"
															htmlFor={item.label.toLowerCase()}
														>
															{item.label}
														</label>
														<div className="col-sm-10">
															<Select
																options={item.options}
																value={item.value}
																onChange={item.setter}
																placeholder={`Select ${item.label}`}
																isClearable
															/>
														</div>
													</div>
												))} */}
											</>
										)}
									</div>

									{/* Footer */}
									<div className="modal-footer">
										<button
											type="button"
											className="btn btn-secondary"
											onClick={() => {
												setShowModal(false);
												setUserForm((prev) => ({
													...prev,
													add_new_address: false,
												}))
											}}
										>
											Close
										</button>

										<button type="button" className="btn btn-primary" onClick={() => {
											setShowModal(false);

										}}>
											Confirm
										</button>
									</div>
								</form>
							</div>
						</div>


						<div
							className=" fade show"
							onClick={() => setShowModal(false)}
						></div>
					</div>
				)}

				{/*place order modal*/}

				{showPlaceOrderModal && (
					<div className="modal fade show d-block">
						<div className="modal-dialog modal-dialog-centered modal-lg">
							<div className="modal-content" id="variants">
								<div className="modal-header bord-btm">
									<h4 className="modal-title h6">Order Summary</h4>
									<button
										type="button"
										className="close"
										onClick={() => setShowPlaceOrderModal(false)}
									>
										<span aria-hidden="true">×</span>
									</button>
								</div>

								<div className="modal-body" id="order-confirmation">
									<div className="row">
										<div className="col-xl-6">
											<ul className="list-group list-group-flush">
												{cart.map((item) => (
													<li key={item.stockId} className="list-group-item px-0">
														<div className="row gutters-10 align-items-center">
															<div className="col">
																<div className="d-flex">
																	<AvatarImage
																		src={
																			item.image
																				? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.image}`
																				: "/assets/img/placeholder.jpg"
																		}

																		fallbackSrc='/assets/img/placeholder.jpg'
																		width={30}
																		height={30}
																		alt={item.name}
																		className='rounded-full'
																	/>
																	<span className="flex-grow-1 ml-3 mr-0">
																		<div className="text-truncate-2">{item.name}</div>
																		<span className="badge badge-inline fs-12 badge-soft-secondary"></span>
																	</span>
																</div>
															</div>
															<div className="col-xl-3 text-right">
																<div className="fs-14 fw-600">${item.price * item.qty}</div>
																<div className="fs-14">Qty: {item.qty}</div>
															</div>
														</div>
													</li>

												))}

											</ul>
										</div>

										{/* === Right column: Customer info + totals === */}
										<div className="col-xl-6">
											<div className="pl-xl-4">
												<div className="card mb-4">
													<div className="card-header">
														<span className="fs-16">Customer Info</span>
													</div>
													<div className="card-body">
														<div className="d-flex justify-content-between mb-2">
															<span>Name:</span>
															<span className="fw-600">{userForm.name}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>Email:</span>
															<span className="fw-600">{userForm.email}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>Phone:</span>
															<span className="fw-600">{userForm.phone}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>Address:</span>
															<span className="fw-600">{userForm.address}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>Division:</span>
															<span className="fw-600">{userForm.division}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>District:</span>
															<span className="fw-600">{userForm.district}</span>
														</div>
														<div className="d-flex justify-content-between mb-2">
															<span>Upazilla:</span>
															<span className="fw-600">{userForm.upazilla}</span>

														</div>

														<div className="d-flex justify-content-between mb-2">
															<span>Union:</span>
															<span className="fw-600">{userForm.union}</span>
														</div>
													</div>
												</div>

												{/* Totals */}
												<div className="d-flex justify-content-between fw-600 mb-2 opacity-70">
													<span>Sub Total</span>
													<span>${userForm.sub_total}</span>
												</div>
												<div className="d-flex justify-content-between fw-600 mb-2 opacity-70">
													<span>Tax</span>
													<span>$0.00</span>
												</div>
												<div className="d-flex justify-content-between fw-600 mb-2 opacity-70">
													<span>Shipping</span>
													<span>${userForm.shipping_amount}</span>
												</div>
												<div className="d-flex justify-content-between fw-600 mb-2 opacity-70">
													<span>Discount</span>
													<span>${userForm.discount_amount}</span>
												</div>
												<div className="d-flex justify-content-between fw-600 fs-18 border-top pt-2">
													<span>Total</span>
													<span>${userForm.total}</span>
													<input type="hidden" id="total_price" value="2730" />
												</div>
											</div>
										</div>
									</div>
								</div>


								<form onSubmit={handleSubmit}>

									<div className="modal-footer" >
										<button
											type="button"
											className="btn btn-secondary btn-base-3 btn-sm"
											onClick={() => setShowPlaceOrderModal(false)}
										>
											Close
										</button>

										<button type="submit" className="btn btn-base-1 btn-success btn-sm">
											Confirm
										</button>
									</div>
								</form>
							</div>
						</div>
					</div>
				)}


			</section>
		</>
		</PermissionGuard>
	);
}
