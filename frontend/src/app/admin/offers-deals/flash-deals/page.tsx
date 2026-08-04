"use client";
import OrdersTable from "@/components/OrdersTable";
import InputField from "@/components/InputField";
import ImageUpload from "@/components/ImageUpload";
import DateRangePicker from "@/components/DateRangePicker";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { Range } from "react-date-range";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";
interface FormType {
	title: string | null;
	dateRange: Range;
	bannerFiles?: File[]; // newly uploaded files
	bannerValues?: string[];
}
export default function Home() {
	const [deals, setDeals] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [reload, setReload] = useState(0); // 👈 new state

	const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
		setCurrentPage(1); // reset page on new search
	};

	// Pagination
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);

	useEffect(() => {
		const controller = new AbortController(); // for cancelling previous fetch
		setLoading(true);
		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/offers?search=${encodeURIComponent(
						search,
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

				const transformed = json?.data.map((d: any, i: number) => ({
					index: (currentPage - 1) * rowsPerPage + i + 1,
					id: d.id, // <-- add id
					title: d.title,
					start_date: d.start_date,
					end_date: d.end_date,
					banner: d.banner,
				}));

				setDeals(transformed);
				setTotalRows(json.total); // total rows for pagination
			} catch (err: any) {
				if (err.name !== "AbortError") {
					console.error("Failed to fetch brand:", err);
				}
			} finally {
				setLoading(false);
			}
		}, 500); // debounce: 500ms

		return () => {
			clearTimeout(timeoutId); // cancel pending debounce
			controller.abort(); // cancel ongoing fetch
		};
	}, [search, currentPage, rowsPerPage, reload]);


	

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
					`${process.env.NEXT_PUBLIC_API_URL}/offers/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
				toast.success("Flash Deal deleted successfully");
				setReload((prev) => prev + 1);
			} catch (error) {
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
		{ label: "Title", key: "title" },
		{ label: "Start Date", key: "start_date" },
		{ label: "End Date", key: "end_date" },
	];

	const canEdit = usePermission("add_flash_deals");
	const canDelete = usePermission("add_flash_deals");
	const actions = [
		...(canEdit ? [{
			icon: "las la-edit",
			className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
			onClick: (id: string) =>
				router.push(`/admin/offers-deals/flash-deals/${id}/edit`),
			title: "Edit",
		}] : []),
		...(canDelete ? [{
			icon: "las la-trash",
			className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		}] : []),
	];

	const router = useRouter();
	const [form, setForm] = useState<FormType>({
		title: "",
		dateRange: {
			startDate: new Date(),
			endDate: new Date(),
			key: "selection",
		},
		bannerFiles: [],
		bannerValues: [],
	});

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
		setSubmitting(true);
		const formData = new FormData();
		formData.append("title", form.title ?? "");
		// if (
		// 	form.dateRange?.startDate?.toISOString() &&
		// 	form.dateRange?.endDate?.toISOString()
		// ) {
		// 	const s = form.dateRange.startDate;
		// 	const e = form.dateRange.endDate;

		// 	const mysqlStartDate = `${s.getFullYear()}-${String(
		// 		s.getMonth() + 1,
		// 	).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}`;
		// 	const mysqlEndDate = `${e.getFullYear()}-${String(
		// 		e.getMonth() + 1,
		// 	).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;

		// 	formData.append("start_date", mysqlStartDate);
		// 	formData.append("end_date", mysqlEndDate);
		// }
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

		// Only append files if bannerFiles exists and has items
		if (form.bannerFiles && form.bannerFiles.length > 0) {
			form.bannerFiles.forEach((file: File) => {
				formData.append("banner", file);
			});
		}

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/offers`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`, // ✅ add token here
				},
			});

			// Check for HTTP 200–299 status
			if (!res.ok) {
				// res.ok is true for 200–299
				throw new Error(`HTTP error! status: ${res.status}`);
			}

			const data = await res.json();
			if (res.status === 200 || res.status === 201) {
				setSubmitting(false);
				setForm({
					title: "",
					dateRange: {
						startDate: new Date(),
						endDate: new Date(),
						key: "selection",
					},
					bannerFiles: [],
					bannerValues: [],
				});

				setReload((prev) => prev + 1);
			}
		} catch (err) {
			console.error("Request failed:", err);
		}
	};

	return (
	
			<>
			<div className='aiz-titlebar text-left mt-2 mb-3'>
				<div className='align-items-center'>
					<h1 className='h3'>All Flash Deal</h1>
				</div>
			</div>

			<div className='row'>
				<div className='col-lg-7 order-2'>
					<div className='card'>
						<div className='card-header row gutters-5'>
							<div className='col text-center text-md-left'>
								<h5 className='mb-md-0 h6'>Flash Deals</h5>
							</div>
							<div className='col-md-4'>
								<form className='' id='sort_brands' action='' method='GET'>
									<div className='input-group input-group-sm'>
										<input
											type='text'
											className='form-control'
											id='search'
											name='search'
											value={search}
											onChange={handleInputChange}
											placeholder='Search'
										/>
									</div>
								</form>
							</div>
						</div>
						<div className='card-body'>
							<OrdersTable
								loading={loading}
								columns={columns}
								data={deals}
								actions={actions}
								currentPage={currentPage}
								rowsPerPage={rowsPerPage}
								totalRows={totalRows}
								onPageChange={setCurrentPage}
								onRowsPerPageChange={setRowsPerPage}
							/>
						</div>
					</div>
				</div>

				<div className='col-md-5'>
					<div className='card'>
						<div className='card-header'>
							<h5 className='mb-0 h6'>Add New</h5>
						</div>
						<div className='card-body'>
							<form className='form-horizontal' onSubmit={handleSubmit}>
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
									value={form.dateRange}
									onChange={(range) =>
										setForm((prev) => ({ ...prev, dateRange: range }))
									}
									labelCol={12}
									inputCol={12}
									required
								/>
								<div className='alert alert-danger'>
									If any product has discount or exists in another flash deal,
									the discount will be replaced by this discount &amp; time
									limit.
								</div>

								<div className='form-group mb-3 text-right'>
									<button type='submit' className='btn btn-primary'>
										{submitting ? (
											<>
												<span className='spinner-border spinner-border-sm mr-2'></span>
												Saving...
											</>
										) : (
											"Save"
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
