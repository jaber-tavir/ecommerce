"use client";

import { useRole } from "@/context/RoleContext";
import AccessDenied from "./AccessDenied";

interface PermissionGuardProps {
	permission?: string;
	section?: string;
	children: React.ReactNode;
}

export default function PermissionGuard({
	permission,
	section,
	children,
}: PermissionGuardProps) {
	const { hasPermission, hasSection, isAdmin, isLoading } = useRole();

	if (isLoading) return null;

	if (!isAdmin) {
		const allowed =
			(permission && hasPermission(permission)) ||
			(section && hasSection(section));
		if (!allowed) return <AccessDenied />;
	}

	return <>{children}</>;
}
