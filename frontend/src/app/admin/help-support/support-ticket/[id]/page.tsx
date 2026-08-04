"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import {
	CloudUpload,
	X,
	Save
} from "lucide-react";
import AvatarImage from "@/components/AvatarImage";
import { getSocket } from "@/lib/socket";
import PermissionGuard from "@/components/partials/PermissionGuard";
interface FormType {
	reply: string | null;
	logoFiles: File | null;
	logoPreviews: string | null;
}
export default function SupportTicketDetailPage() {
	const router = useRouter();
	const params = useParams();
	const [loading, setLoading] = useState(true);
	const { id } = params;
	const logoInputRef = useRef<HTMLInputElement>(null);
	const [reply, setReply] = useState("");
	const [status, setStatus] = useState("");
	const [priority, setPriority] = useState("");
	const [ticket, setTicket] = useState();
	const [history, setHistory] = useState([]);
	const [form, setForm] = useState<FormType>({
		reply: "",
		logoFiles: null as File | null,
		logoPreviews: "",
	});
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (containerRef.current) {
			containerRef.current.scrollTo({
				top: containerRef.current.scrollHeight,
				behavior: "smooth", // optional: smooth scrolling
			});
		}
	}, [history]);

	useEffect(() => {
		const socket = getSocket();
		if (!socket) return;

		socket.on("ticketReplyAdded", (newReply) => {
			if (newReply.ticket_id === ticket?.id) {
				setHistory((prev) => [...prev, newReply]);
			}
		});

		return () => {
			socket.off("ticketReplyAdded");
		};
	}, [ticket?.id]);
	// const [assignedTo, setAssignedTo] = useState("Agent A");
	// const [internalNotes, setInternalNotes] = useState("");

	useEffect(() => {
		if (!id) return;
		const fetchData = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`,
					{
						headers: {
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);
				if (!res.ok) throw new Error("Failed to fetch");
				const data = await res.json();

				setTicket(data);
				setStatus(data.status)
				setPriority(data.priority)
				setHistory(data.ticketReplies);
			} catch (err) {
				console.error("Error fetching brand:", err);
				setLoading(false);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [id]);

	const updateStatus = (newStatus: string) => {
		setStatus(newStatus);
	};


	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value, files } = e.target as HTMLInputElement;

		if (files && files.length > 0) {
			const files = Array.from(e.target.files);
			const previews = files.map((file) => URL.createObjectURL(file));

			setForm((prev) => ({
				...prev,
				logoFiles: files,
				logoPreviews: previews,
			}));
		} else {
			setForm({ ...form, [name]: value });
		}
	};
	function formatDateTime(isoString: string): string {
		if (!isoString) return "";

		const date = new Date(isoString);
		if (isNaN(date.getTime())) return ""; // invalid date

		// Format: dd/MM/yyyy hh:mm AM/PM
		const options: Intl.DateTimeFormatOptions = {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		};

		return date.toLocaleString("en-GB", options).replace(",", "");
	}

	const handleDeleteFile = (index: number) => {
		setForm(prev => {
			const logoPreviews = prev.logoPreviews ? [...prev.logoPreviews] : [];
			const logoFiles = prev.logoFiles ? [...prev.logoFiles] : [];

			// Remove the preview at index
			const removedPreview = logoPreviews[index];
			if (removedPreview?.url?.startsWith("blob:")) {
				// If it’s a newly uploaded file, revoke URL
				URL.revokeObjectURL(removedPreview.url);
			}

			const newPreviews = logoPreviews.filter((_, i) => i !== index);
			const newFiles = logoFiles.filter((_, i) => i !== index);

			// Update the file input if it exists
			if (logoInputRef.current) {
				const dataTransfer = new DataTransfer();
				newFiles.forEach((file) => dataTransfer.items.add(file));
				logoInputRef.current.files = dataTransfer.files;
			}

			return {
				...prev,
				logoPreviews: newPreviews,
				logoFiles: newFiles,
			};
		});
	};


	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		const formData = new FormData();
		Object.keys(form).forEach((key) => {
			const value = form[key as keyof FormType];
			if (value instanceof File) {
				formData.append(key, value);
			} else if (Array.isArray(value) && value.length && value[0] instanceof File) {
				value.forEach((file) => formData.append(key, file));
			} else if (!key.toLowerCase().includes("preview")) {
				formData.append(key, value ?? "");
			}
		});

		formData.append("status", status);

		if (!form.reply && (!form.logoFiles || form.logoFiles.length === 0)) {
			toast.error("You have to provide at least one");
			setLoading(false);
			return;
		}

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`, {
				method: "PUT",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});

			const data = await res.json();
			if (!res.ok) throw new Error(data.message);

			setLoading(false);
			if (logoInputRef.current) logoInputRef.current.value = "";
			setForm({
				reply: "",
				logoFiles: [],       // empty array
				logoPreviews: [],  // empty array
			});
			// setHistory([...history, data]);
			// setHistory((prev) => [...prev, data]);

			// toast.success(data.message);
			// router.replace("/seller/support/pending");
		} catch (err: any) {
			toast.error(err.message || "Something went wrong");
			setLoading(false);
		}
	};


	return (
		<PermissionGuard permission="support">
		<div>
			<div className="card border-0 shadow-sm rounded-3 mb-3">
				<div className="card-header bg-white py-3 d-flex align-items-center justify-content-between">
					<div>
						<h5 className="mb-0 fw-semibold">Support Ticket Details</h5>
						<small className="text-muted">
							ID: {ticket?.code} | Status: {status} | Priority: {priority}
						</small>
					</div>
					<button
						className="btn btn-secondary btn-sm"
						onClick={() => router.back()}>
						<i className="las la-arrow-left me-1"></i> Back
					</button>
				</div>
				<div className="card-body">
					<form onSubmit={handleSubmit}>
						<div className="mb-4">
							<h6>Subject: {ticket?.subject}</h6>
							<p>
								<strong>Description:</strong> {ticket?.details}
							</p>
						</div>

						<div className="row mb-4">
							<div className="col-md-6">
								<label className="form-label">Priority</label>
								<select
									className="form-select"
									value={priority}
									disabled
									onChange={(e) => setPriority(e.target.value)}>
									<option value="Low">Low</option>
									<option value="Medium">Medium</option>
									<option value="High">High</option>
									<option value="Urgent">Urgent</option>
								</select>
							</div>
							{/* <div className="col-md-4">
							<label className="form-label">Assigned To</label>
							<select
								className="form-select"
								value={assignedTo}
								onChange={(e) => setAssignedTo(e.target.value)}>
								<option value="Agent A">Agent A</option>
								<option value="Agent B">Agent B</option>
								<option value="Agent C">Agent C</option>
							</select>
						</div> */}
							<div className="col-md-6">
								<label className="form-label">Status</label>
								<select
									className="form-select"
									value={status}
									onChange={(e) => updateStatus(e.target.value)}>
									<option value="pending">Pending</option>
									<option value="open">Open</option>
									<option value="closed">Closed</option>
								</select>
							</div>
						</div>

						<div className="mb-4">
							<h6>Ticket History</h6>
							<div
								ref={containerRef}
								className="border rounded p-3"
								style={{ maxHeight: "300px", overflowY: "auto" }}
							>
								<li className="list-group-item px-0 xborder-0">
									<div className="media">
										<a className="media-left ms-2" href="#">
											<span className="avatar avatar-sm mr-3">
												<AvatarImage
													src={
														ticket?.user?.photo
															? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${ticket?.user?.photo}`
															: "/assets/img/placeholder.jpg"
													}
													fallbackSrc='/assets/img/placeholder.jpg'
													width={50}
													height={50}
													alt={ticket?.user?.name}
													className='rounded-full'
												/>
											</span>
										</a>
										<div className="media-body mt-2">
											<div className="comment-header">
												<span className="text-bold h6 text-muted">{ticket?.user?.name}</span>
												<p className="text-muted text-sm fs-11">
													{formatDateTime(ticket?.created_at)}
												</p>
											</div>
										</div>

									</div>
									<div className="ms-3">
										{ticket?.details}
										<br />
										{ticket?.files && JSON.parse(ticket.files)?.map((file, i) => (
											<a
												key={i}
												href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
												download
												target="_blank"
												className="badge badge-lg badge-inline badge-light mb-1 me-2"
											>
												<i className="las la-download text-muted">{file}</i>
											</a>
										))}
									</div>
								</li>
								{history.length > 0 ? (
									history.map((item, index) => (
										<li key={index} className="list-group-item px-0 xborder-0">
											<div className="media">
												{ticket?.user_id === item.user_id && (
													<a className="media-left ms-2" href="#">
														<span className="avatar avatar-sm mr-3">
															<AvatarImage
																src={
																	item?.user?.photo
																		? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item?.user?.photo}`
																		: "/assets/img/placeholder.jpg"
																}
																fallbackSrc='/assets/img/placeholder.jpg'
																width={50}
																height={50}
																alt={item?.user?.name}
																className='rounded-full'
															/>
														</span>
													</a>
												)}
												<div className={ticket?.user_id !== item.user_id ? 'media-body text-end me-2 mt-2' : 'media-body mt-2'}>
													<div className="comment-header">
														<span className="text-bold h6 text-muted">{item?.user?.name}</span>
														<p className="text-muted text-sm fs-11">
															{formatDateTime(item?.created_at)}
														</p>
													</div>
												</div>
												{ticket?.user_id !== item.user_id && (
													<a className="media-left" href="#">
														<span className="avatar avatar-sm mr-3">
															<AvatarImage
																src={
																	item?.user?.photo
																		? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item?.user?.photo}`
																		: "/assets/img/placeholder.jpg"
																}
																fallbackSrc='/assets/img/placeholder.jpg'
																width={50}
																height={50}
																alt={item?.user?.name}
																className='rounded-full'
															/>
														</span>
													</a>
												)}
											</div>
											<div className={ticket?.user_id !== item.user_id ? 'text-end me-4' : 'ms-3'}>
												{item?.reply}
												<br />
												{/* Example download links */}
												{item.files && JSON.parse(item.files)?.map((file, i) => (
													<a
														key={i}
														href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
														download
														target="_blank"
														className="badge badge-lg badge-inline badge-light mb-1 me-2"
													>
														<i className="las la-download text-muted">{file}</i>
													</a>
												))}
											</div>
										</li>
									))
								) : (
									<></>
								)}
							</div>
						</div>

						<div>
							<h6>Reply</h6>
							<textarea
								className="form-control mb-3"
								rows={4}
								name='reply'
								placeholder="Type your reply here..."
								value={form.reply ?? ""}
								onChange={(e) =>
									setForm((prev) => ({
										...prev,
										reply: e.target.value,
									}))
								}
							></textarea>
							<div className='mb-2'>
								<label className='form-label fw-medium'>
									Attachment
								</label>
								<div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
									{form.logoPreviews && form.logoPreviews.length > 0 ? (
										<div className="d-flex flex-wrap justify-content-center gap-3">
											{form.logoPreviews.map((preview, index) => (
												<div key={index} className="position-relative d-inline-block">
													<img
														src={preview}
														alt={`Preview ${index + 1}`}
														className="rounded-1 shadow-sm"
														style={{
															width: "50px",
															height: "50px",
															objectFit: "cover",
														}}
													/>
													<button
														type="button"
														className="position-absolute"
														style={{
															top: "-10px",
															right: "-10px",
															borderRadius: "50%",
															width: "20px",
															height: "20px",
															display: "flex",
															alignItems: "center",
															justifyContent: "center",
															backgroundColor: "#dc3545",
															border: "none",
															color: "#fff",
															cursor: "pointer",
														}}
														onClick={() => handleDeleteFile(index)}
													>
														<X size={16} />
													</button>
												</div>
											))}
										</div>
									) : (
										<div>
											<CloudUpload className="text-muted mb-2" size={48} />
											<div className="text-muted">Click to upload new attachments</div>
										</div>
									)}
									<input
										type='file'
										name='logo'
										className='form-control mt-3'
										accept=".jpg,.jpeg,image/jpeg" 
										multiple
										onChange={handleChange}
										ref={logoInputRef}
									/>
								</div>
							</div>

							<button
								className="btn btn-primary me-2">
								{loading ? (
									<>
										<span className='spinner-border spinner-border-sm me-2'></span>
										Sending...
									</>
								) : (
									<>
										<Save size={16} className='me-2' />
										Send Reply
									</>
								)}
							</button>

						</div>
					</form>
				</div>
			</div>
		</div>
		</PermissionGuard>
	);
}
