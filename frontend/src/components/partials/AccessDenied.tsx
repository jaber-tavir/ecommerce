import { ShieldX } from "lucide-react";

export default function AccessDenied() {
	return (
		<div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
			<ShieldX size={64} className="text-danger mb-4 opacity-75" />
			<h3 className="fw-bold text-danger mb-2">Access Denied</h3>
			<p className="text-muted mb-0">
				You do not have permission to view this page.
			</p>
			<p className="text-muted">
				Please contact your administrator to request access.
			</p>
		</div>
	);
}
