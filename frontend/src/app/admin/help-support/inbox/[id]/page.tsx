"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function InboxDetailPage() {
	const { id } = useParams();
	const router = useRouter();
	const [reply, setReply] = useState("");
	const [status, setStatus] = useState("Unread");
	const [category, setCategory] = useState("Update");
	const [urgency, setUrgency] = useState("Low");
	const [history, setHistory] = useState([
		{
			id: 1,
			from: "Customer Service",
			message: "Ticket update notification sent.",
			date: "2023-10-01 08:00 AM",
		},
		{
			id: 2,
			from: "User",
			message: "Thank you for the update.",
			date: "2023-10-01 09:00 AM",
		},
	]);

	const handleReply = () => {
		if (!reply.trim()) return;
		const newEntry = {
			id: history.length + 1,
			from: "Support Agent",
			message: reply,
			date: new Date().toLocaleString(),
		};
		setHistory([...history, newEntry]);
		setReply("");
		alert("Reply sent");
	};

	const markRead = () => {
		setStatus("Read");
		alert("Marked as read");
	};

	const snooze = () => {
		alert("Snoozed for 1 hour");
	};

	return (
		<div>
			<div className="card border-0 shadow-sm rounded-3 mb-3">
				<div className="card-header bg-white py-3 d-flex align-items-center justify-content-between">
					<div>
						<h5 className="mb-0 fw-semibold">Inbox Item Details</h5>
						<small className="text-muted">
							ID: {id} | Status: {status} | Category: {category} | Urgency:{" "}
							<span
								className={`badge ${
									urgency === "High" ? "bg-danger" : "bg-warning"
								}`}>
								{urgency}
							</span>
						</small>
					</div>
					<div>
						<button
							className="btn btn-outline-warning btn-sm me-2"
							onClick={snooze}>
							<i className="las la-clock me-1"></i> Snooze
						</button>
						<button
							className="btn btn-secondary btn-sm"
							onClick={() => router.back()}>
							<i className="las la-arrow-left me-1"></i> Back
						</button>
					</div>
				</div>
				<div className="card-body">
					<div className="mb-4">
						<h6>Preview: Your ticket has been updated...</h6>
						<p>
							<strong>From:</strong> Support Team
						</p>
						<p>
							<strong>Date:</strong> 2023-10-01
						</p>
						<p>
							<strong>Message:</strong> We have updated your support ticket.
							Please check the details.
						</p>
					</div>

					<div className="row mb-4">
						<div className="col-md-6">
							<label className="form-label">Category</label>
							<select
								className="form-select"
								value={category}
								onChange={(e) => setCategory(e.target.value)}>
								<option value="Update">Update</option>
								<option value="Alert">Alert</option>
								<option value="Reminder">Reminder</option>
								<option value="System">System</option>
							</select>
						</div>
						<div className="col-md-6">
							<label className="form-label">Urgency</label>
							<select
								className="form-select"
								value={urgency}
								onChange={(e) => setUrgency(e.target.value)}>
								<option value="Low">Low</option>
								<option value="Medium">Medium</option>
								<option value="High">High</option>
							</select>
						</div>
					</div>

					<div className="mb-4">
						<h6>Conversation History</h6>
						<div
							className="border rounded p-3"
							style={{ maxHeight: "300px", overflowY: "auto" }}>
							{history.map((item) => (
								<div key={item.id} className="mb-3">
									<div className="d-flex justify-content-between">
										<strong>{item.from}</strong>
										<small className="text-muted">{item.date}</small>
									</div>
									<p className="mb-0">{item.message}</p>
									<hr />
								</div>
							))}
						</div>
					</div>

					<div>
						<h6>Reply</h6>
						<textarea
							className="form-control mb-3"
							rows={4}
							placeholder="Type your reply here..."
							value={reply}
							onChange={(e) => setReply(e.target.value)}
						></textarea>
						<button
							className="btn btn-primary me-2"
							onClick={handleReply}
							disabled={!reply.trim()}>
							Send Reply
						</button>
						<button
							className="btn btn-success"
							onClick={markRead}>
							Mark as Read
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
