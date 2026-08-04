// src/app/admin/dashboard/page.tsx
"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import {
	Plus,
	Search,
	X,
	Save,
	Info,
	Tag,
} from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

interface FormType {
	name: string | null;
	meta_title: string | null;
	meta_description: string | null;
	logo: File | null;
	logoPreview: string | null;
	icon?: File | null;
	iconPreview?: string | null;
}
export default function Home() {
	const [brands, setBrand] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [reload, setReload] = useState(0);
	const [resetUploaderKey, setResetUploaderKey] = useState(0);

	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(search);
			setCurrentPage(1);
		}, 700);

		return () => {
			clearTimeout(timer);
		};
	}, [search]);

	const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
		setCurrentPage(1);
	};

	// const [logoInputRef, setLogoInputRef] = useState<
	// 	React.RefObject<HTMLInputElement>
	// >(useRef(null));

	useEffect(() => {
		const fetchCategories = async () => {
			try {
				const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/brands`, {
					headers: {
						Authorization: `Bearer ${getCookie("token")}`,
						"Content-Type": "application/json",
					},
				});
				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
				const json = await res.json();

				const options = json?.data.map((cat: any) => ({
					value: cat.id,
					label: cat.name,
				}));
				setBrand(options);
			} catch {
				// fetch error suppressed
			}
		};

		fetchCategories();
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL
					}/brands?search=${encodeURIComponent(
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

				const transformed = json?.data.map((cat: any, i: number) => ({
					index: (currentPage - 1) * rowsPerPage + i + 1,
					id: cat.id, // <-- add id
					name: cat.name,
				}));

				setBrand(transformed);
				setTotalRows(json.total);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					// fetch error suppressed
				}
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
			text: "You won’t be able to revert this!",
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: "Yes, delete it!",
			cancelButtonText: "Cancel",
		});

		if (result.isConfirmed) {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/brands/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

				toast.success("Brand deleted successfully");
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
	];

	const canAdd = usePermission("add_brand");
	const canEdit = usePermission("edit_brand");
	const canDelete = usePermission("delete_brand");
	const actions = [
		...(canEdit ? [{
			icon: "las la-edit",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/brand/${id}/edit`),
			title: "Edit",
		}] : []),
		...(canDelete ? [{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		}] : []),
	];

	const router = useRouter();
	// const logoInput = logoInputRef;
	const [form, setForm] = useState<FormType>({
		name: "",
		logo: null as File | null,
		logoPreview: "",
		meta_title: "",
		meta_description: "",
	});

	// const handleDeleteFile = (field: "logo" | "icon") => {
	// 	const previewField = field === "logo" ? "logoPreview" : "iconPreview";

	// 	setForm((prevForm) => ({
	// 		...prevForm,
	// 		[field]: null,
	// 		[previewField]: null,
	// 	}));

	// 	const inputRef = logoInput;
	// 	if (inputRef.current) inputRef.current.value = "";
	// };

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value, files } = e.target as HTMLInputElement;

		if (files && files.length > 0 && false) {
			const file = files[0];
			let previewName = "";
			if (name === "logo") previewName = "logoPreview";
			setForm({
				...form,
				[name]: file,
				[previewName]: URL.createObjectURL(file),
			});
		} else {
			setForm({ ...form, [name]: value });
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);
		const formData = new FormData();

		Object.keys(form).forEach((key) => {
			const typedKey = key as keyof FormType;

			if (form[typedKey] instanceof File) {
				formData.append(typedKey, form[typedKey] as File);
			} else if (!typedKey.endsWith("Preview")) {
				formData.append(typedKey, (form[typedKey] as string | null) || "");
			}
		});

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/brands`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});

			if (!res.ok) {
				throw new Error(`HTTP error! status: ${res.status}`);
			}

			await res.json();
			if (res.status === 200 || res.status === 201) {
				setSubmitting(false);
				setForm({
					name: "",
					logo: null,
					logoPreview: null,
					meta_title: "",
					meta_description: "",
					icon: null,
					iconPreview: "",
				});

				
				setResetUploaderKey(prev => prev + 1);
				// if (logoInput.current) {
				// 	logoInput.current.value = "";
				// }
				setReload((prev) => prev + 1);
			}
		} catch {
			// submit error suppressed
		}
	};

	return (
		<PermissionGuard permission="view_all_brands">
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-3'>
							<Tag className='text-primary' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>All Brands</h5>
							<small className='text-muted'>{totalRows} total brands</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='row g-0'>
						<div className='col-lg-7'>
							<div className='p-3'>
								<div className='position-relative mb-3'>
									<Search
										className='position-absolute top-50 start-0 translate-middle-y ms-3 text-muted'
										size={20}
									/>
									<input
										type='text'
										className='form-control ps-5 border rounded-pill bg-light'
										value={search}
										onChange={handleInputChange}
										placeholder='Search brands...'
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

								{loading ? (
									<div className='text-center py-5'>
										<div
											className='spinner-border text-primary mb-3'
											role='status'
											style={{ width: "2rem", height: "2rem" }}>
											<span className='visually-hidden'>Loading...</span>
										</div>
										<div className='text-muted'>Loading brands...</div>
									</div>
								) : (
									<OrdersTable
										loading={loading}
										columns={columns}
										data={brands}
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

						{canAdd && <div className='col-lg-5 border-start'>
							<div className='p-4 bg-light h-100'>
								<div className='d-flex align-items-center mb-4'>
									<div className='bg-success bg-opacity-10 p-2 rounded-circle me-3'>
										<Plus className='text-success' size={20} />
									</div>
									<h6 className='mb-0 fw-semibold'>Add New Brand</h6>
								</div>

								<form className='form-horizontal' onSubmit={handleSubmit}>
									<div className='card border-0 bg-white mb-4'>
										<div className='card-body p-3'>
											<h6 className='fw-semibold mb-3 text-primary'>
												<Info size={16} className='me-2' />
												Basic Information
											</h6>

											<div className='mb-3'>
												<label className='form-label fw-medium'>
													Brand Name *
												</label>
												<input
													type='text'
													placeholder='Enter brand name'
													name='name'
													className='form-control'
													value={form.name ?? ""}
													required
													onChange={handleChange}
												/>
											</div>

											<div className='mb-0'>
												<label className='form-label fw-medium'>
													Brand Logo
												</label>
												<ImageUploader
													key={resetUploaderKey} 
													multiple={false}
													aspect={16/9}
													initialFiles={form.logo ? [{ file: form.logo, preview: form.logoPreview! }] : []}
													onChange={(file) => {
														setForm((prev) => ({
															...prev,
															logo: file as File | null, // File[], // File[] for multiple
															logoPreview: file ? URL.createObjectURL(file as File) : null,
														}));
													}}
												/>
												{/* <div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
													{form.logoPreview ? (
														<div className='position-relative d-inline-block'>
															<img
																src={form.logoPreview}
																alt='Preview'
																className='rounded-3 shadow-sm'
																style={{
																	width: "100px",
																	height: "100px",
																	objectFit: "cover",
																}}
															/>
															<button
																type='button'
																className=' position-absolute'
																style={{
																	top: "-10px",
																	right: "-10px",
																	borderRadius: "50%",
																	width: "24px",
																	height: "24px",
																	display: "flex",
																	alignItems: "center",
																	justifyContent: "center",
																	backgroundColor: "#dc3545",
																	border: "none",
																	color: "#fff",
																	cursor: "pointer",
																}}
																onClick={() => handleDeleteFile("logo")}>
																<X size={16} />
															</button>
														</div>
													) : (
														<div className='py-3'>
															<CloudUpload
																className='text-muted mb-2'
																size={32}
															/>
															<div className='text-muted small'>
																Click to upload logo
															</div>
														</div>
													)}
													<input
														type='file'
														name='logo'
														className='form-control form-control-sm mt-2'
														accept=".jpg,.jpeg,image/jpeg" 
														onChange={handleChange}
														ref={logoInput}
													/>
													<small className='text-muted d-block mt-1'>
														Minimum: 150x150 px
													</small>
												</div> */}
											</div>
										</div>
									</div>

									<div className='card border-0 bg-white mb-4'>
										<div className='card-body p-3'>
											<h6 className='fw-semibold mb-3 text-primary'>
												<Search size={16} className='me-2' />
												SEO Information
											</h6>

											<div className='mb-3'>
												<label className='form-label fw-medium'>
													Meta Title
												</label>
												<input
													type='text'
													className='form-control'
													name='meta_title'
													placeholder='Enter meta title'
													value={form.meta_title ?? ""}
													onChange={handleChange}
												/>
											</div>

											<div className='mb-0'>
												<label className='form-label fw-medium'>
													Meta Description
												</label>
												<textarea
													name='meta_description'
													rows={4}
													className='form-control'
													placeholder='Enter meta description'
													value={form.meta_description ?? ""}
													onChange={handleChange}></textarea>
											</div>
										</div>
									</div>

									<button
										type='submit'
										className='btn btn-primary w-100'
										disabled={submitting}>
										{submitting ? (
											<>
												<span className='spinner-border spinner-border-sm me-2'></span>
												Creating...
											</>
										) : (
											<>
												<Save size={16} className='me-2' />
												Create Brand
											</>
										)}
									</button>
								</form>
							</div>
					</div>}
				</div>
			</div>
		</div>
		</>
		</PermissionGuard>
	);
}
