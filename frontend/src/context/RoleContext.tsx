"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getCookie } from "cookies-next";

interface Permission {
	id: number;
	name: string;
	section: string;
}

interface RoleData {
	role: {
		id: number;
		name: string;
		permissions: Permission[];
	};
	user: {
		id: number;
		user_type: string;
		name: string;
		role_id: number | null;
	};
}

interface RoleContextValue {
	roleData: RoleData | null;
	isLoading: boolean;
	hasPermission: (permissionName: string) => boolean;
	hasSection: (section: string) => boolean;
	isAdmin: boolean;
}

const RoleContext = createContext<RoleContextValue>({
	roleData: null,
	isLoading: true,
	hasPermission: () => true,
	hasSection: () => true,
	isAdmin: true,
});

export const RoleProvider = ({ children }: { children: React.ReactNode }) => {
	const [roleData, setRoleData] = useState<RoleData | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchRoles = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/role-permission/get/user`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);
				if (res.ok) {
					const data = await res.json();
					setRoleData(data);
				}
			} catch {
			
			} finally {
				setIsLoading(false);
			}
		};

		fetchRoles();
	}, []);

	const isAdmin = !roleData || roleData.user?.user_type !== "employee";

	const hasPermission = (permissionName: string): boolean => {
		if (isAdmin) return true;
		return (
			roleData?.role?.permissions?.some((p) => p.name === permissionName) ??
			false
		);
	};

	const hasSection = (section: string): boolean => {
		if (isAdmin) return true;
		return (
			roleData?.role?.permissions?.some((p) => p.section === section) ?? false
		);
	};

	return (
		<RoleContext.Provider
			value={{ roleData, isLoading, hasPermission, hasSection, isAdmin }}>
			{children}
		</RoleContext.Provider>
	);
};

export const useRole = () => useContext(RoleContext);
