"use client";
import { useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import {
	Plus,
	ArrowLeft,
	Save,
	Info,
	Search,
	CloudUpload,
	X,
} from "lucide-react";

interface FormType {
	name: string | null;
	meta_title: string | null;
	meta_description: string | null;
	banner: File | null;
	bannerPreview: string | null;
	icon?: File | null;
	iconPreview?: string | null;
}

export default function CreateCategoryPage() {
	const router = useRouter();
	const bannerInputRef = useRef<HTMLInputElement>(null);
	const [submitting, setSubmitting] = useState(false);
	const [form, setForm] = useState<FormType>({
		name: "",
		banner: null as File | null,
		bannerPreview: "",
		meta_title: "",
		meta_description: "",
	});

	const handleDeleteFile = (field: "banner" | "icon") => {
		const previewField = field === "banner" ? "bannerPreview" : "iconPreview";

		setForm((prevForm) => ({
			...prevForm,
			[field]: null,
			[previewField]: null,
		}));

		if (bannerInputRef.current) bannerInputRef.current.value = "";
	};

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value, files } = e.target as HTMLInputElement;

		if (files && files.length > 0) {
			const file = files[0];
			let previewName = "";
			if (name === "banner") previewName = "bannerPreview";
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
		formData.append('level',0);

		Object.keys(form).forEach((key) => {
			const typedKey = key as keyof FormType;

			if (form[typedKey] instanceof File) {
				formData.append(typedKey, form[typedKey] as File);
			} else if (!typedKey.endsWith("Preview")) {
				formData.append(typedKey, (form[typedKey] as string | null) || "");
			}
		});

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});

			if (!res.ok) {
				throw new Error(`HTTP error! status: ${res.status}`);
			}

			const data = await res.json();

			if (res.status === 200 || res.status === 201) {
				toast.success("Category created successfully!");
				router.replace("/admin/category");
			}
		} catch (err) {
			console.error("Request failed:", err);
			toast.error("Failed to create category");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-success bg-opacity-10 p-2 rounded-circle me-3'>
							<Plus className='text-white' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>Create New Category</h5>
							<small className='text-muted'>
								Add a new category to your store
							</small>
						</div>
					</div>
					<Link
						href='/admin/category'
						className='btn btn-outline-secondary rounded-pill px-4'>
						<ArrowLeft size={16} className='me-1' />
						Back to Categories
					</Link>
				</div>

				<div className='card-body p-4'>
					<div className='row justify-content-center'>
						<div className='col-lg-8'>
							<form onSubmit={handleSubmit}>
								<div className='row'>
									<div className='col-12'>
										<div className='card border-0 bg-light'>
											<div className='card-body p-4'>
												<h6 className='fw-semibold mb-3 text-primary'>
													<Info size={16} className='me-2' />
													Basic Information
												</h6>

												<div className='mb-4'>
													<label className='form-label fw-medium'>
														Category Name *
													</label>
													<input
														type='text'
														placeholder='Enter category name'
														name='name'
														className='form-control form-control-lg'
														required
														value={form.name || ""}
														onChange={handleChange}
													/>
												</div>

												<div className='mb-4'>
													<label className='form-label fw-medium'>
														Category Image
													</label>
													<div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
														{form.bannerPreview ? (
															<div className='position-relative d-inline-block'>
																<img
																	src={form.bannerPreview}
																	alt='Preview'
																	className='rounded-3 shadow-sm'
																	style={{
																		width: "150px",
																		height: "150px",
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
																	onClick={() => handleDeleteFile("banner")}>
																	<X size={16} />
																</button>
															</div>
														) : (
															<div className='py-4'>
																<CloudUpload
																	className='text-muted mb-2 m-auto'
																	size={48}
																/>
																<div className='text-muted'>
																	Click to upload image
																</div>
															</div>
														)}
														<input
															type='file'
															name='banner'
															className='form-control mt-3'
															accept=".jpg,.jpeg,image/jpeg" 
															onChange={handleChange}
															ref={bannerInputRef}
														/>
														<small className='text-muted d-block mt-2'>
															Recommended: 300x300 px (JPG) 
														</small>
													</div>
												</div>
											</div>
										</div>
									</div>

									<div className='col-12 mt-4'>
										<div className='card border-0 bg-light'>
											<div className='card-body p-4'>
												<h6 className='fw-semibold mb-3 text-primary'>
													<Search size={16} className='me-2' />
													SEO Information
												</h6>

												<div className='mb-4'>
													<label className='form-label fw-medium'>
														Meta Title
													</label>
													<input
														type='text'
														placeholder='Enter meta title for SEO'
														name='meta_title'
														className='form-control'
														value={form.meta_title || ""}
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
														placeholder='Enter meta description for SEO'
														value={form.meta_description || ""}
														onChange={handleChange}
													/>
												</div>
											</div>
										</div>
									</div>
								</div>

								<div className='d-flex justify-content-end gap-3 mt-4'>
									<Link
										href='/admin/category'
										className='btn btn-outline-secondary px-4'>
										Cancel
									</Link>
									<button
										type='submit'
										className='btn btn-primary px-4'
										disabled={submitting}>
										{submitting ? (
											<>
												<span className='spinner-border spinner-border-sm me-2'></span>
												Creating...
											</>
										) : (
											<>
												<Save size={16} className='me-2' />
												Create Category
											</>
										)}
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
