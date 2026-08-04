"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Select from "react-select";
import Link from "next/link";
import {
	Edit,
	ArrowLeft,
	Save,
	Info,
	Search,
	Flag,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
	parent_id?: number | null;
	name: string | null;
	meta_title: string | null;
	meta_description: string | null;
	// add other fields here if needed
}
export default function Home() {
	const router = useRouter();
	const params = useParams();
	const { id } = params;
	const [submitting, setSubmitting] = useState(false);
	const [activeTab, setActiveTab] = useState<"english" | "bangla">("english");
	const [translationData, setTranslationData] = useState<any>({
		english: {},
		bangla: {},
	});
	const [categories, setCategories] = useState<{ id: number; name: string }[]>(
		[],
	);
	useEffect(() => {
		const fetchCategories = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/categories/get-sub-category`,
					{
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
							"Content-Type": "application/json",
						},
					},
				);
				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
				const json = await res.json();

				const options = json.map((cat: any) => ({
					value: cat.id,
					label: cat.name,
				}));
				setCategories(options);
			} catch (err) {
				console.error("Failed to fetch categories:", err);
			}
		};

		fetchCategories();
	}, []);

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
			parent_id: translationData.parent_id,
		});
	}, [activeTab, translationData]);

	useEffect(() => {
		if (!id) return;
		const fetchData = async () => {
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
					parent_id: data.parent_id,
				});

				// Set default form to English tab
				setForm({
					name: mappedTranslations.en?.name ?? data.name ?? "",
					meta_title: data.meta_title ?? "",
					meta_description: data.meta_description ?? "",
					parent_id: data.parent_id,
				});
			} catch (err) {
				console.error("Error fetching brand:", err);
			}
		};
		fetchData();
	}, [id]);

	const logoInputRef = useRef<HTMLInputElement>(null);
	const [form, setForm] = useState<FormType>({
		name: "",
		parent_id: null as number | null,
		meta_title: "",
		meta_description: "",
	});

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target as HTMLInputElement;
		setForm({ ...form, [name]: value });
	};

	const handleEdit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);
		const formData = new FormData();
		Object.keys(form).forEach((key) => {
			const typedKey = key as keyof FormType;
			formData.append(typedKey, (form[typedKey] as string | null) || "");
		});
		formData.append("lang", activeTab === "english" ? "en" : "bn");
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/categories/child-category/${id}`,
				{
					method: "PUT",
					body: formData,
					headers: {
						Authorization: `Bearer ${getCookie("token")}`, // do not set Content-Type, browser will handle FormData
					},
				},
			);

			if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
			const data = await res.json();

			setSubmitting(false);
			if (logoInputRef.current) logoInputRef.current.value = "";

			toast.success("Child Category updated successfully");
			router.replace("/admin/child-category");
		} catch (err) {
			console.error(err);
			toast.error("Something went wrong");
			setSubmitting(false);
		}
	};

	return (
		<PermissionGuard permission="edit_product_child_category">
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-warning bg-opacity-10 p-2 rounded-circle me-3'>
							<Edit className='text-warning' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>Edit Child Category</h5>
							<small className='text-muted'>Update child category information</small>
						</div>
					</div>
					<Link
						href='/admin/child-category'
						className='btn btn-outline-secondary rounded-pill px-4'>
						<ArrowLeft size={16} className='me-1' />
						Back to Child Categories
					</Link>
				</div>

				<div className='card-body p-4'>
					<div className='row justify-content-center'>
						<div className='col-lg-8'>
							<div className='card border-0 bg-light mb-4'>
								<div className='card-body p-0'>
									<div className='d-flex rounded-3 overflow-hidden'>
										<button
											className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${
												activeTab === "english"
													? "btn-primary text-white"
													: "btn-light text-muted"
											}`}
											onClick={() => setActiveTab("english")}>
											<Flag size={16} className='me-2' />
											English
										</button>
										<button
											className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${
												activeTab === "bangla"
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

							<form className='form-horizontal' onSubmit={handleEdit}>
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
													<label className='form-label fw-medium'>Parent Sub Category *</label>
													<Select
														options={categories}
														placeholder='Select Parent Sub Category'
														required
														value={
															categories.find(
																(cat: any) => cat.value === form.parent_id,
															) || null
														}
														onChange={(selectedOption: any) => {
															setForm((prev) => ({
																...prev,
																parent_id: selectedOption ? selectedOption.value : null,
															}));
														}}
													/>
												</div>

												<div className='mb-0'>
													<label className='form-label fw-medium'>
														Child Category Name *
													</label>
													<input
														type='text'
														placeholder={`Enter child category name in ${
															activeTab === "english" ? "English" : "Bangla"
														}`}
														name='name'
														className='form-control form-control-lg'
														value={form.name ?? ""}
														required
														onChange={handleChange}
													/>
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
														onChange={handleChange}></textarea>
												</div>
											</div>
										</div>
									</div>
								</div>

								<div className='d-flex justify-content-end gap-3 mt-4'>
									<Link
										href='/admin/child-category'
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
												Update Child Category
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
