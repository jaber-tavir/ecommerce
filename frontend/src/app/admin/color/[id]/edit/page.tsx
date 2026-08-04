// src/app/admin/dashboard/page.tsx
"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
	Edit,
	ArrowLeft,
	Save,
	Info,
	Palette,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

export default function Home() {
	const router = useRouter();
	const params = useParams();
	const { id } = params;
	const [name, setName] = useState("");
	const [code, setCode] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!id) return;
		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/colors/${id}`,
					{
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);
				if (!res.ok) throw new Error("Failed to fetch");
				const data = await res.json();
				setName(data?.name);
				setCode(data?.code);
			} catch (err) {
				console.error("Error fetching color:", err);
				toast.error("Something went wrong.");
			}
		};
		fetchData();
	}, [id]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		const payload = {
			name: name,
			code: code,
		};
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/colors/${id}`,
				{
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify(payload),
				},
			);
			const data = await res.json();
			if (!res.ok) {
				toast.error(data.error || "Something went wrong");
				throw new Error(`HTTP error! status: ${res.status}`);
			}
			toast.success("Successfully color information updated");
			router.replace("/admin/color");
		} catch (err: any) {
			toast.error(err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<PermissionGuard permission="edit_color">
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
							<h5 className='mb-0 fw-semibold'>Edit Color</h5>
							<small className='text-muted'>Update color information</small>
						</div>
					</div>
					<Link
						href='/admin/color'
						className='btn btn-outline-secondary rounded-pill px-4'>
						<ArrowLeft size={16} className='me-1' />
						Back to Colors
					</Link>
				</div>

				<div className='card-body p-4'>
					<div className='row justify-content-center'>
						<div className='col-lg-8'>
							<form onSubmit={handleSubmit}>
								<div className='card border-0 bg-light'>
									<div className='card-body p-4'>
										<h6 className='fw-semibold mb-3 text-primary'>
											<Info size={16} className='me-2' />
											Color Information
										</h6>

										<div className='mb-4'>
											<label className='form-label fw-medium'>Color Name *</label>
											<input
												type='text'
												placeholder='Enter color name'
												name='name'
												className='form-control form-control-lg'
												onChange={(e) => setName(e.target.value)}
												required
												value={name}
											/>
										</div>

										<div className='mb-0'>
											<label className='form-label fw-medium'>Color Code *</label>
											<input
												type='text'
												placeholder='Enter color code (e.g., #FF0000)'
												name='code'
												onChange={(e) => setCode(e.target.value)}
												className='form-control form-control-lg'
												required
												value={code}
											/>
										</div>
									</div>
								</div>

								<div className='d-flex justify-content-end gap-3 mt-4'>
									<Link
										href='/admin/color'
										className='btn btn-outline-secondary px-4'>
										Cancel
									</Link>
									<button
										type='submit'
										className='btn btn-primary px-4'
										disabled={loading}>
										{loading ? (
											<>
												<span className='spinner-border spinner-border-sm me-2'></span>
												Updating...
											</>
										) : (
											<>
												<Save size={16} className='me-2' />
												Update Color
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
