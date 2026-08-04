// src/app/admin/dashboard/page.tsx
"use client";
import InputField from "@/components/InputField";
import ImageUpload from "@/components/ImageUpload";
import DateRangePicker from "@/components/DateRangePicker";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useParams } from "next/navigation";
import { Range } from "react-date-range";
import PermissionGuard from "@/components/partials/PermissionGuard";
interface FormType {
	title: string;
	dateRange: Range; // from react-date-range
	bannerFiles: File[]; // for new uploads
	bannerValues: string[]; // URLs for preview
}
export default function Home() {
	const router = useRouter();
	const params = useParams();
	const { id } = params;
	const [loading, setLoading] = useState(false);
	const [form, setForm] = useState<FormType>({
		title: "",
		dateRange: { startDate: new Date(), endDate: new Date(), key: "selection" },
		bannerFiles: [],
		bannerValues: [],
	});

	useEffect(() => {
		if (!id) return;
		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/offers/${id}`,
					{
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);
				if (!res.ok) throw new Error("Failed to fetch");
				const data = await res.json();
				setForm((prev) => ({
					...prev,
					title: data.title || "",
					// dateRange: {
					// 	startDate: data.start_date ? new Date(data.start_date) : new Date(),
					// 	endDate: data.end_date ? new Date(data.end_date) : new Date(),
					// 	key: "selection", // must always include key
					// },
					dateRange: {
						startDate: data.start_date ? new Date(data.start_date) : null,
						endDate: data.end_date ? new Date(data.end_date) : null,
						key: "selection",
					},
					bannerFiles: [], // new uploads
					bannerValues: data.banner
						? [`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.banner}`]
						: [],
				}));
			} catch (err) {
				console.error("Error fetching brand:", err);
				toast.error("Something went wrong.");
			}
		};
		fetchData();
	}, [id]);

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target as HTMLInputElement;
		setForm({ ...form, [name]: value });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		const formData = new FormData();
		formData.append("title", form.title || "");
		const startRaw = form.dateRange?.startDate;
		const endRaw = form.dateRange?.endDate;

		if (startRaw && endRaw) {
			const mysqlStartDate = new Date(startRaw)
				.toISOString()
				.split("T")[0];

			const mysqlEndDate = new Date(endRaw)
				.toISOString()
				.split("T")[0];

			formData.append("start_date", mysqlStartDate);
			formData.append("end_date", mysqlEndDate);
		}
		if (form.bannerFiles.length > 0 && form.bannerFiles[0]) {
			formData.append("banner", form.bannerFiles[0]);
		}
		if (form.bannerFiles.length == 0 && form.bannerValues[0]) {
			formData.append("bannerValues", form.bannerValues[0]);
		}

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/offers/${id}`,
				{
					method: "PUT",
					body: formData,
					headers: {
						Authorization: `Bearer ${getCookie("token")}`, // do not set Content-Type, browser will handle FormData
					},
				},
			);
			const data = await res.json();
			if (!res.ok) {
				toast.error(data.error || "Something went wrong");
				throw new Error(`HTTP error! status: ${res.status}`);
			}
			toast.success("Successfully flash deal information updated");
			router.replace("/admin/offers-deals/flash-deals");
		} catch (err: any) {
			toast.error(err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<PermissionGuard permission="edit_flash_deals">
			<>
			<div className='aiz-titlebar text-left mt-2 mb-3'>
				<h5 className='mb-0 h6 fw-bold'>Flash Deal Information</h5>
			</div>

			<div className='col-lg-8 mx-auto'>
				<div className='card'>
					<div className='card-body p-0'>
						<form className='p-4' onSubmit={handleSubmit}>
							<InputField
								label='Title'
								name='title'
								value={form.title ?? ""}
								onChange={handleChange}
								labelCol={12} // label takes 3 cols
								inputCol={12} // input takes 9 cols
								required
							/>
							<ImageUpload
								label='Banner'
								values={form.bannerValues as any}
								files={form.bannerFiles as any}
								onChange={(files, values) =>
									setForm((prev) => ({
										...prev,
										bannerFiles: files,
										bannerValues: values,
									}))
								}
								content={`This image is shown as cover banner in flash deal details page. Minimum dimensions required: 436px width X 443px height.`}

							// labelCol={12}
							// inputCol={12}
							/>
							<DateRangePicker
								label='Date'
								// value={dateRange}
								value={form.dateRange}
								onChange={(range) =>
									setForm((prev) => ({ ...prev, dateRange: range }))
								}
								labelCol={12}
								inputCol={12}
								required
							/>
							<div className='alert alert-danger'>
								If any product has discount or exists in another flash deal, the
								discount will be replaced by this discount &amp; time limit.
							</div>
							<div className='form-group mb-0 text-right'>
								<button type='submit' className='btn btn-primary'>
									{loading ? (
										<>
											<span
												className='spinner-border spinner-border-sm me-2'
												role='status'
												aria-hidden='true'></span>
											Submitting...
										</>
									) : (
										"Update"
									)}
								</button>
							</div>
						</form>
					</div>
				</div>
			</div>
			</>
		</PermissionGuard>
	);
}
