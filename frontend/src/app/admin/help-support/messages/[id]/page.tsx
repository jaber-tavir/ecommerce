"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function MessageDetailPage() {
	const { id } = useParams();
	const router = useRouter();
	const [reply, setReply] = useState("");
	const [status, setStatus] = useState("Unread");
	const [history, setHistory] = useState([
		{
			id: 1,
			from: "Support Team",
			message: "Thank you for reaching out. We're looking into your order.",
			date: "2023-10-01 10:00 AM",
		},
		{
			id: 2,
			from: "John Doe",
			message: "Thanks, I appreciate the quick response.",
			date: "2023-10-01 11:00 AM",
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
		setStatus("Read");
		alert("Reply sent and status updated");
	};

	const markResolved = () => {
		setStatus("Resolved");
		alert("Marked as resolved");
	};

	return (
		<div>
			<div className="card border-0 shadow-sm rounded-3 mb-3">
				<div className="card-header bg-white py-3 d-flex align-items-center justify-content-between">
					<div>
						<h5 className="mb-0 fw-semibold">Message Conversation</h5>
						<small className="text-muted">ID: {id} | Status: {status}</small>
					</div>
					<div>
						<button className="btn btn-outline-info btn-sm me-2" onClick={() => alert("Forward message")}>
							<i className="las la-share me-1"></i> Forward
						</button>
						<button className="btn btn-secondary btn-sm" onClick={() => router.back()}>
							<i className="las la-arrow-left me-1"></i> Back
						</button>
					</div>
				</div>
				<div className="card-body">
					<div className="mb-4">
						<h6>Subject: Issue with order #12345</h6>
						<p><strong>From:</strong> John Doe</p>
						<p><strong>Date:</strong> 2023-10-01</p>
						<p><strong>Initial Message:</strong> I am having trouble with my recent order. Please help.</p>
					</div>

					<div className="mb-4">
						<h6>Conversation History</h6>
						<div className="border rounded p-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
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
						<button className="btn btn-outline-secondary me-2" onClick={() => alert("Attach file")}>
							<i className="las la-paperclip me-1"></i> Attach
						</button>
						<button
							className="btn btn-primary me-2"
							onClick={handleReply}
							disabled={!reply.trim()}>
							Send Reply
						</button>
						<button
							className="btn btn-success"
							onClick={markResolved}>
							Mark as Resolved
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
