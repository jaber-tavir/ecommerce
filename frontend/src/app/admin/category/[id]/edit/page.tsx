"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import {
	Edit,
	ArrowLeft,
	Save,
	Info,
	Search,
	CloudUpload,
	X,
	Flag,
} from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
	name: string | null;
	meta_title: string | null;
	meta_description: string | null;
	logo: File | null;
	logoPreview: string | null;
	icon?: File | null;
	iconPreview?: string | null;
}

export default function EditCategoryPage() {
	const router = useRouter();
	const params = useParams();
	const { id } = params;
	const [submitting, setSubmitting] = useState(false);
	const [loading, setLoading] = useState(true);
	const [activeTab, setActiveTab] = useState<"english" | "bangla">("english");
	const [translationData, setTranslationData] = useState<any>({
		english: {},
		bangla: {},
	});

	useEffect(() => {
		if (!translationData) return;
		setForm({
			name:
				activeTab === "english"
					? translationData.english.name
					: translationData.bangla.name,
			meta_title:
				activeTab === "english"
					? translationData.english.meta_title
					: translationData.bangla.meta_title,
			meta_description:
				activeTab === "english"
					? translationData.english.meta_description
					: translationData.bangla.meta_description,
			logo: null,
			logoPreview: translationData.logoPreview,
		});
	}, [activeTab, translationData]);

	useEffect(() => {
		if (!id) return;
		const fetchData = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
					{
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);
				if (!res.ok) throw new Error("Failed to fetch");
				const data = await res.json();
				const mappedTranslations: any = {};
				(data.translations || []).forEach((t: any) => {
					mappedTranslations[t.lang] = {
						name: t.name ?? "",
						meta_title: data.meta_title ?? "",
						meta_description: data.meta_description ?? "",
					};
				});

				setTranslationData({
					english: mappedTranslations.en || {
						name: data.name ?? "",
						meta_title: data.meta_title ?? "",
						meta_description: data.meta_description ?? "",
					},
					bangla: mappedTranslations.bn || {
						name: "",
						meta_title: data.meta_title ?? "",
						meta_description: data.meta_description ?? "",
					},
					logoPreview: data.banner
						? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.banner}`
						: "",
				});

				setForm({
					name: mappedTranslations.en?.name ?? data.name ?? "",
					meta_title: data.meta_title ?? "",
					meta_description: data.meta_description ?? "",
					logo: null,
					logoPreview: data.banner
						? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.banner}`
						: "",
				});
			} catch (err) {
				console.error("Error fetching brand:", err);
				setLoading(false);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [id]);

	// const logoInputRef = useRef<HTMLInputElement>(null);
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

	// 	const inputRef = logoInputRef;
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

	const handleEdit = async (e: React.FormEvent) => {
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

		

		formData.append("lang", activeTab === "english" ? "en" : "bn");
		if (!form.logo && form.logoPreview) {
			formData.append("logoPreview", form.logoPreview);
		}

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
				{
					method: "PUT",
					body: formData,
					headers: {
						Authorization: `Bearer ${getCookie("token")}`,
					},
				},
			);

			if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
			const data = await res.json();

			setSubmitting(false);
			// if (logoInputRef.current) logoInputRef.current.value = "";

			toast.success("Category updated successfully");
			router.replace("/admin/category");
		} catch (err) {
			console.error(err);
			toast.error("Something went wrong");
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div
				className='d-flex justify-content-center align-items-center'
				style={{ minHeight: "400px" }}>
				<div className='text-center'>
					<div
						className='spinner-border text-primary mb-3'
						style={{ width: "3rem", height: "3rem" }}>
						<span className='visually-hidden'>Loading...</span>
					</div>
					<div className='text-muted'>Loading category data...</div>
				</div>
			</div>
		);
	}
		
	return (
		<PermissionGuard permission="edit_product_category">
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-warning bg-opacity-10 p-2 rounded-circle me-3'>
							<Edit className='text-white' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>Edit Category</h5>
							<small className='text-muted'>Update category information</small>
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
							<div className='card border-0 bg-light mb-4'>
								<div className='card-body p-0'>
									<div className='d-flex rounded-3 overflow-hidden'>
										<button
											className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${activeTab === "english"
													? "btn-primary text-white"
													: "btn-light text-muted"
												}`}
											onClick={() => setActiveTab("english")}>
											<Flag size={16} className='me-2' />
											English
										</button>
										<button
											className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${activeTab === "bangla"
													? "btn-primary text-white"
													: "btn-light text-muted"
												}`}
											onClick={() => setActiveTab("bangla")}>
											<Flag size={16} className='me-2' />
											বাংলা
										</button>
									</div>
								</div>
							</div>

							<form onSubmit={handleEdit}>
								<div className='row'>
									<div className='col-12'>
										<div className='card border-0 bg-light'>
											<div className='card-body p-4'>
												<h6 className='fw-semibold mb-3 text-primary'>
													<Info size={16} className='me-2' />
													Basic Information (
													{activeTab === "english" ? "English" : "বাংলা"})
												</h6>

												<div className='mb-4'>
													<label className='form-label fw-medium'>
														Category Name *
													</label>
													<input
														type='text'
														placeholder={`Enter category name in ${activeTab === "english" ? "English" : "Bangla"
															}`}
														name='name'
														className='form-control form-control-lg'
														value={form.name ?? ""}
														required
														onChange={handleChange}
													/>
												</div>

												<div className='mb-4'>
													<label className='form-label fw-medium'>
														Category Image
													</label>
													<ImageUploader
														multiple={false}
														aspect={1}
														initialFiles={form.logoPreview ? [{ file: null as any, preview: form.logoPreview }] : []}
														onChange={(files) => {
															if (files && Array.isArray(files)) {
																setForm((prev) => ({
																	...prev,
																	logo: files[0] || null,
																	logoPreview: files[0] ? URL.createObjectURL(files[0]) : null,
																}));
															} else {
																// no files left (deleted)
																setForm((prev) => ({
																	...prev,
																	logo: files as File | null,
																	logoPreview: files ? URL.createObjectURL(files as File) : null,
																}));
															}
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
																	onClick={() => handleDeleteFile("logo")}>
																	<X size={16} />
																</button>
															</div>
														) : (
															<div className='py-4'>
																<CloudUpload
																	className='text-muted mb-2'
																	size={48}
																/>
																<div className='text-muted mt-2'>
																	Click to upload new image
																</div>
															</div>
														)}
														<input
															type='file'
															name='logo'
															className='form-control mt-3'
															accept=".jpg,.jpeg,image/jpeg" 
															onChange={handleChange}
															ref={logoInputRef}
														/>
														<small className='text-muted d-block mt-2'>
															Recommended: 300x300 px (JPG) 
														</small>
													</div> */}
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
														className='form-control'
														name='meta_title'
														placeholder='Enter meta title for SEO'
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
														placeholder='Enter meta description for SEO'
														value={form.meta_description ?? ""}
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
												Updating...
											</>
										) : (
											<>
												<Save size={16} className='me-2' />
												Update Category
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
		</PermissionGuard>
	);
}
