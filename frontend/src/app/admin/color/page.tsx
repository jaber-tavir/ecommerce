// src/app/admin/dashboard/page.tsx
"use client";
import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { Plus, Search, X, Save, Info, Palette } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

interface FormType {
	name: string | null;
	code: string | null;
}

export default function Home() {
	const router = useRouter();
	const [color, setColor] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [reload, setReload] = useState(0);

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
	};

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/colors?search=${encodeURIComponent(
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

				const transformed = json.data.map((color: any, i: number) => ({
					index: (currentPage - 1) * rowsPerPage + i + 1,
					id: color.id,
					name: color.name,
					code: color.code,
				}));

				setTotalRows(json?.total);
				setColor(transformed);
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
					`${process.env.NEXT_PUBLIC_API_URL}/colors/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

				toast.success("Color deleted successfully");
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
		{ label: "Code", key: "code" },
	];

	const canAdd = usePermission("add_color");
	const canEdit = usePermission("edit_color");
	const canDelete = usePermission("delete_color");
	const actions = [
		...(canEdit ? [{
			icon: "las la-edit",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/color/${id}/edit`),
			title: "Edit",
		}] : []),
		...(canDelete ? [{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string | number) => handleDelete(id),
			title: "Delete",
		}] : []),
	];

	const logoInputRef = useRef<HTMLInputElement>(null);
	const [form, setForm] = useState<FormType>({
		name: "",
		code: "",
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

		Object.keys(form).forEach((key) => {
			const typedKey = key as keyof FormType;

			formData.append(typedKey, (form[typedKey] as string | null) || "");
		});

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/colors`, {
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
				toast.success("Color created successfully!");
				setForm({
					name: "",
					code: "",
				});

				if (logoInputRef.current) {
					logoInputRef.current.value = "";
				}
				setReload((prev) => prev + 1);
			}
		} catch {
			// submit error suppressed
		}
	};

	return (
		<PermissionGuard permission="add_color">
		<>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-3 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-3'>
							<Palette className='text-primary' size={24} />
						</div>
						<div>
							<h5 className='mb-0 fw-semibold'>All Colors</h5>
							<small className='text-muted'>{totalRows} total colors</small>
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
										placeholder='Search colors...'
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
										<div className='text-muted'>Loading colors...</div>
									</div>
								) : (
									<OrdersTable
										loading={loading}
										columns={columns}
										data={color}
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
									<h6 className='mb-0 fw-semibold'>Add New Color</h6>
								</div>

								<form className='form-horizontal' onSubmit={handleSubmit}>
									<div className='card border-0 bg-white mb-4'>
										<div className='card-body p-3'>
											<h6 className='fw-semibold mb-3 text-primary'>
												<Info size={16} className='me-2' />
												Color Information
											</h6>

											<div className='mb-3'>
												<label className='form-label fw-medium'>Color Name *</label>
												<input
													type='text'
													placeholder='Enter color name'
													name='name'
													className='form-control'
													value={form.name ?? ""}
													required
													onChange={handleChange}
												/>
											</div>

											<div className='mb-0'>
												<label className='form-label fw-medium'>Color Code *</label>
												<input
													type='text'
													placeholder='Enter color code (e.g., #FF0000)'
													name='code'
													className='form-control'
													value={form.code ?? ""}
													required
													onChange={handleChange}
												/>
											</div>
										</div>
									</div>

									<button type='submit' className='btn btn-primary w-100' disabled={submitting}>
										{submitting ? (
											<>
												<span className='spinner-border spinner-border-sm me-2'></span>
												Creating...
											</>
										) : (
											<>
												<Save size={16} className='me-2' />
												Create Color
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
