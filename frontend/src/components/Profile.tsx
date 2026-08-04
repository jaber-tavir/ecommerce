"use client";
import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import Select from "react-select";
import {
	Edit,
	User,
	Building,
	CreditCard,
	Warehouse,
	MapPin,
	Mail,
	Phone,
	ArrowLeft,
	Check,
	X,
	Plus,
	Trash2,
	Reply,
	Camera,
	Upload,
} from "lucide-react";

function Profile() {
	const [isEditing, setIsEditing] = useState(false);
	const [loading, setLoading] = useState(false);
	const [activeTab, setActiveTab] = useState("seller-account");
	const [photoFile, setPhotoFile] = useState(null);
	const [photoPreview, setPhotoPreview] = useState(null);
	const fileInputRef = useRef(null);

	// Location states for dropdowns
	const [locationStates, setLocationStates] = useState({
		// Business
		businessDivisions: [],
		businessDistricts: [],
		businessUpazillas: [],
		businessUnions: [],
		selectedBusinessDivision: null,
		selectedBusinessDistrict: null,
		selectedBusinessUpazilla: null,
		selectedBusinessUnion: null,

		// Warehouse
		warehouseDivisions: [],
		warehouseDistricts: [],
		warehouseUpazillas: [],
		warehouseUnions: [],
		selectedWarehouseDivision: null,
		selectedWarehouseDistrict: null,
		selectedWarehouseUpazilla: null,
		selectedWarehouseUnion: null,

		// Return
		returnDivisions: [],
		returnDistricts: [],
		returnUpazillas: [],
		returnUnions: [],
		selectedReturnDivision: null,
		selectedReturnDistrict: null,
		selectedReturnUpazilla: null,
		selectedReturnUnion: null,
	});

	const [profile, setProfile] = useState({
		// Basic info
		userId: "",
		id: "",
		first_name: "",
		last_name: "",
		name: "",
		email: "",
		phone: "",
		shop_name: "",
		address: "",
		avatar: "",

		// Business Information
		business_name: "",
		business_type: "",
		licence_number: "",
		tax_number: "",
		nid: "",
		vat: "",
		seller_address: "",
		division_id: "",
		district_id: "",
		upazilla_id: "",
		union_id: "",

		// Bank Accounts
		bank_accounts: [],

		// Warehouse Address
		warehouse_name: "",
		warehouse_contact_person: "",
		warehouse_phone: "",
		warehouse_address: "",
		warehouse_division_id: "",
		warehouse_district_id: "",
		warehouse_upazilla_id: "",
		warehouse_union_id: "",

		// Return Address
		return_name: "",
		return_contact_person: "",
		return_phone: "",
		return_address: "",
		return_division_id: "",
		return_district_id: "",
		return_upazilla_id: "",
		return_union_id: "",
	});

	const [formData, setFormData] = useState({ ...profile });

	useEffect(() => {
		fetchProfile();
	}, []);

	// Fetch locations based on selection
	const fetchDistricts = async (divisionId, type) => {
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/get/districts`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ division_id: divisionId }),
				},
			);
			const districts = await res.json();

			setLocationStates((prev) => ({
				...prev,
				[`${type}Districts`]: districts.map((d) => ({
					value: d.id,
					label: `${d.name} (${d.bn_name})`,
				})),
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}District`]:
					null,
				[`${type}Upazillas`]: [],
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}Upazilla`]:
					null,
				[`${type}Unions`]: [],
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}Union`]: null,
			}));
		} catch (error) {
			console.error(`Error fetching ${type} districts:`, error);
		}
	};

	const fetchUpazillas = async (districtId, type) => {
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/get/upazillas`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ district_id: districtId }),
				},
			);
			const upazillas = await res.json();

			setLocationStates((prev) => ({
				...prev,
				[`${type}Upazillas`]: upazillas.map((u) => ({
					value: u.id,
					label: `${u.name} (${u.bn_name})`,
				})),
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}Upazilla`]:
					null,
				[`${type}Unions`]: [],
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}Union`]: null,
			}));
		} catch (error) {
			console.error(`Error fetching ${type} upazillas:`, error);
		}
	};

	const fetchUnions = async (upazillaId, type) => {
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/get/unions`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ upazilla_id: upazillaId }),
				},
			);
			const unions = await res.json();

			setLocationStates((prev) => ({
				...prev,
				[`${type}Unions`]: unions.map((u) => ({
					value: u.id,
					label: `${u.name} (${u.bn_name})`,
				})),
				[`selected${type.charAt(0).toUpperCase() + type.slice(1)}Union`]: null,
			}));
		} catch (error) {
			console.error(`Error fetching ${type} unions:`, error);
		}
	};

	const fetchProfile = async () => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});

			const response = await res.json();
			const data = response.user;

			// Set divisions for all location types
			const divisionOptions = (response.divisionData || []).map((d) => ({
				value: d.id,
				label: `${d.name} (${d.bn_name})`,
			}));

			// Find addresses by type
			const warehouseAddress = data?.addresses?.find(
				(addr) => addr.type === "warehouse",
			);
			const returnAddress = data?.addresses?.find(
				(addr) => addr.type === "return",
			);

			// Generate seller ID
			const date = new Date(data?.created_at);
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const day = String(date.getDate()).padStart(2, "0");
			const formattedDate = `${year}${month}${day}`;

			const profileData = {
				userId: data?.id,
				id: formattedDate + data?.id,
				first_name: data?.first_name || "",
				last_name: data?.last_name || "",
				name: data?.name || "",
				email: data?.email || "",
				phone: data?.phone || "",
				shop_name: data?.shop?.name || "",
				address: data?.address || "",
				avatar: `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.photo}`,

				// Business Information
				business_name: data?.seller?.business_name || "",
				business_type: data?.seller?.business_type || "",
				licence_number: data?.seller?.licence_number || "",
				tax_number: data?.seller?.tax_number || "",
				nid: data?.seller?.nid || "",
				vat: data?.seller?.vat || "",
				seller_address: data?.seller?.address || "",
				division_id: data?.seller?.division_id || "",
				district_id: data?.seller?.district_id || "",
				upazilla_id: data?.seller?.upazilla_id || "",
				union_id: data?.seller?.union_id || "",

				// Bank Accounts
				bank_accounts:
					(data?.bank_details || []).length > 0
						? data.bank_details.map((bank) => ({
								id: bank.id,
								bank_name: bank?.bank_name || "",
								account_holder_name: bank?.account_holder_name || "",
								account_no: bank?.account_no || "",
								routing_no: bank?.routing_no || "",
								swift_code: bank?.swift_code || "",
								bank_address: bank?.address || "",
								set_primary: bank?.set_primary ? 1 : 0,
						  }))
						: [
								{
									id: 1,
									bank_name: "",
									account_holder_name: "",
									account_no: "",
									routing_no: "",
									swift_code: "",
									bank_address: "",
									set_primary: 1,
								},
						  ],

				// Warehouse Address
				warehouse_name: warehouseAddress?.shipping_name || "",
				warehouse_contact_person: warehouseAddress?.contact_person || "",
				warehouse_phone: warehouseAddress?.phone || "",
				warehouse_address: warehouseAddress?.address || "",
				warehouse_division_id: warehouseAddress?.division_id || "",
				warehouse_district_id: warehouseAddress?.district_id || "",
				warehouse_upazilla_id: warehouseAddress?.upazilla_id || "",
				warehouse_union_id: warehouseAddress?.union_id || "",

				// Return Address
				return_name: returnAddress?.shipping_name || "",
				return_contact_person: returnAddress?.contact_person || "",
				return_phone: returnAddress?.phone || "",
				return_address: returnAddress?.address || "",
				return_division_id: returnAddress?.division_id || "",
				return_district_id: returnAddress?.district_id || "",
				return_upazilla_id: returnAddress?.upazilla_id || "",
				return_union_id: returnAddress?.union_id || "",
			};

			// Initialize location states with existing data
			let newLocationStates = {
				// Business - Set divisions and existing selections
				businessDivisions: divisionOptions,
				businessDistricts:
					response.businessDistrictData?.map((d) => ({
						value: d.id,
						label: `${d.name} (${d.bn_name})`,
					})) || [],
				businessUpazillas: [],
				businessUnions: [],
				selectedBusinessDivision: data?.seller?.division
					? {
							value: data.seller.division.id,
							label: `${data.seller.division.name} (${data.seller.division.bn_name})`,
					  }
					: null,
				selectedBusinessDistrict: data?.seller?.district
					? {
							value: data.seller.district.id,
							label: `${data.seller.district.name} (${data.seller.district.bn_name})`,
					  }
					: null,
				selectedBusinessUpazilla: data?.seller?.upazilla
					? {
							value: data.seller.upazilla.id,
							label: `${data.seller.upazilla.name} (${data.seller.upazilla.bn_name})`,
					  }
					: null,
				selectedBusinessUnion: data?.seller?.union
					? {
							value: data.seller.union.id,
							label: `${data.seller.union.name} (${data.seller.union.bn_name})`,
					  }
					: null,

				// Warehouse - Set divisions and existing selections
				warehouseDivisions: divisionOptions,
				warehouseDistricts: [],
				warehouseUpazillas: [],
				warehouseUnions:
					response.warehouseUnionData?.map((u) => ({
						value: u.id,
						label: `${u.name} (${u.bn_name})`,
					})) || [],
				selectedWarehouseDivision: warehouseAddress?.division
					? {
							value: warehouseAddress.division.id,
							label: `${warehouseAddress.division.name} (${warehouseAddress.division.bn_name})`,
					  }
					: null,
				selectedWarehouseDistrict: warehouseAddress?.district
					? {
							value: warehouseAddress.district.id,
							label: `${warehouseAddress.district.name} (${warehouseAddress.district.bn_name})`,
					  }
					: null,
				selectedWarehouseUpazilla: warehouseAddress?.upazilla
					? {
							value: warehouseAddress.upazilla.id,
							label: `${warehouseAddress.upazilla.name} (${warehouseAddress.upazilla.bn_name})`,
					  }
					: null,
				selectedWarehouseUnion: warehouseAddress?.union
					? {
							value: warehouseAddress.union.id,
							label: `${warehouseAddress.union.name} (${warehouseAddress.union.bn_name})`,
					  }
					: null,

				// Return - Set divisions and existing selections
				returnDivisions: divisionOptions,
				returnDistricts:
					response.returnDistrictData?.map((d) => ({
						value: d.id,
						label: `${d.name} (${d.bn_name})`,
					})) || [],
				returnUpazillas:
					response.returnUpazillaData?.map((u) => ({
						value: u.id,
						label: `${u.name} (${u.bn_name})`,
					})) || [],
				returnUnions:
					response.returnUnionData?.map((u) => ({
						value: u.id,
						label: `${u.name} (${u.bn_name})`,
					})) || [],
				selectedReturnDivision: returnAddress?.division
					? {
							value: returnAddress.division.id,
							label: `${returnAddress.division.name} (${returnAddress.division.bn_name})`,
					  }
					: null,
				selectedReturnDistrict: returnAddress?.district
					? {
							value: returnAddress.district.id,
							label: `${returnAddress.district.name} (${returnAddress.district.bn_name})`,
					  }
					: null,
				selectedReturnUpazilla: returnAddress?.upazilla
					? {
							value: returnAddress.upazilla.id,
							label: `${returnAddress.upazilla.name} (${returnAddress.upazilla.bn_name})`,
					  }
					: null,
				selectedReturnUnion: returnAddress?.union
					? {
							value: returnAddress.union.id,
							label: `${returnAddress.union.name} (${returnAddress.union.bn_name})`,
					  }
					: null,
			};

			setLocationStates(newLocationStates);
			setProfile(profileData);
			setFormData(profileData);
		} catch (error) {
			console.error("Error fetching profile:", error);
			toast.error("Failed to fetch profile");
		}
	};

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleBankAccountChange = (index, field, value) => {
		setFormData((prev) => ({
			...prev,
			bank_accounts: prev.bank_accounts.map((account, i) =>
				i === index ? { ...account, [field]: value } : account,
			),
		}));
	};

	const setPrimaryAccount = (index) => {
		setFormData((prev) => ({
			...prev,
			bank_accounts: prev.bank_accounts.map((account, i) => ({
				...account,
				set_primary: i === index ? 1 : 0,
			})),
		}));
	};

	const addBankAccount = () => {
		const newAccount = {
			id: Date.now(),
			bank_name: "",
			account_holder_name: "",
			account_no: "",
			routing_no: "",
			swift_code: "",
			bank_address: "",
			set_primary: 0,
		};
		setFormData((prev) => ({
			...prev,
			bank_accounts: [...prev.bank_accounts, newAccount],
		}));
	};

	const removeBankAccount = (index) => {
		if (formData.bank_accounts.length > 1) {
			setFormData((prev) => ({
				...prev,
				bank_accounts: prev.bank_accounts.filter((_, i) => i !== index),
			}));
		}
	};

	const handlePhotoChange = (e) => {
		const file = e.target.files[0];
		if (file) {
			// Validate file type
			if (!file.type.startsWith("image/")) {
				toast.error("Please select a valid image file");
				return;
			}

			// Validate file size (max 5MB)
			if (file.size > 5 * 1024 * 1024) {
				toast.error("Image size should be less than 5MB");
				return;
			}

			setPhotoFile(file);

			// Create preview
			const reader = new FileReader();
			reader.onload = (e) => {
				setPhotoPreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	const removePhoto = () => {
		setPhotoFile(null);
		setPhotoPreview(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleSave = async () => {
		setLoading(true);
		try {
			const payload = {
				first_name: formData.first_name,
				last_name: formData.last_name,
				phone: formData.phone,
				shop_name: formData.shop_name,
				address: formData.address,
				business_name: formData.business_name,
				business_type: formData.business_type,
				licence_number: formData.licence_number,
				tax_number: formData.tax_number,
				nid: formData.nid,
				vat: formData.vat,
				seller_address: formData.seller_address,
				division_id: locationStates.selectedBusinessDivision?.value || null,
				district_id: locationStates.selectedBusinessDistrict?.value || null,
				upazilla_id: locationStates.selectedBusinessUpazilla?.value || null,
				union_id: locationStates.selectedBusinessUnion?.value || null,
				photo: photoFile,
				bank_details: formData.bank_accounts.map((account) => ({
					bank_name: account.bank_name,
					account_holder_name: account.account_holder_name,
					account_no: account.account_no,
					routing_no: account.routing_no,
					swift_code: account.swift_code || null,
					bank_address: account.bank_address,
					set_primary: account.set_primary,
				})),
				addresses: [
					{
						name: formData.warehouse_name,
						contact_person: formData.warehouse_contact_person,
						type: "warehouse",
						phone: formData.warehouse_phone,
						address: formData.warehouse_address,
						division_id:
							locationStates.selectedWarehouseDivision?.value || null,
						district_id:
							locationStates.selectedWarehouseDistrict?.value || null,
						upazilla_id:
							locationStates.selectedWarehouseUpazilla?.value || null,
						union_id: locationStates.selectedWarehouseUnion?.value || null,
					},
					{
						name: formData.return_name,
						contact_person: formData.return_contact_person,
						type: "return",
						phone: formData.return_phone,
						address: formData.return_address,
						division_id: locationStates.selectedReturnDivision?.value || null,
						district_id: locationStates.selectedReturnDistrict?.value || null,
						upazilla_id: locationStates.selectedReturnUpazilla?.value || null,
						union_id: locationStates.selectedReturnUnion?.value || null,
					},
				],
			};

			const formDataPayload = new FormData();
			for (const key in payload) {
				if (Array.isArray(payload[key])) {
					payload[key].forEach((item, index) => {
						for (const itemKey in item) {
							formDataPayload.append(
								`${key}[${index}][${itemKey}]`,
								item[itemKey],
							);
						}
					});
				} else {
					formDataPayload.append(key, payload[key]);
				}
			}

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/users/${profile.userId}`,
				{
					method: "PUT",
					headers: {
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: formDataPayload,
				},
			);

			if (res.ok) {
				// Update profile with new photo if uploaded
				const updatedProfile = { ...formData };
				if (photoPreview) {
					updatedProfile.avatar = photoPreview;
				}
				setProfile(updatedProfile);
				setIsEditing(false);
				setPhotoFile(null);
				setPhotoPreview(null);
				toast.success("Profile updated successfully");
			} else {
				throw new Error("Failed to update profile");
			}
		} catch (error) {
			console.error("Error updating profile:", error);
			toast.error("Failed to update profile");
		} finally {
			setLoading(false);
		}
	};

	const handleCancel = () => {
		setFormData({ ...profile });
		setPhotoFile(null);
		setPhotoPreview(null);
		setIsEditing(false);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const tabs = [
		{ id: "seller-account", label: "Seller Account" },
		{ id: "business-info", label: "Business Information" },
		{ id: "bank-account", label: "Bank Account" },
		{ id: "warehouse-address", label: "Warehouse Address" },
		{ id: "return-address", label: "Return Address" },
	];

	if (!isEditing) {
		return (
			<div className='container-fluid'>
				{/* Header Section */}
				<div className='row mb-4'>
					<div className='col-12'>
						<div className='d-flex justify-content-between align-items-center'>
							<div>
								<h4 className='fw-bold text-dark mb-1'>My Profile</h4>
								<p className='text-muted mb-0'>
									Manage your account settings and preferences
								</p>
							</div>
							<button
								className='btn btn-primary px-4 py-2 d-flex align-items-center shadow-sm'
								onClick={() => setIsEditing(true)}
								style={{ borderRadius: "12px", transition: "all 0.3s ease" }}>
								<Edit size={18} className='me-2' />
								Edit Profile
							</button>
						</div>
					</div>
				</div>

				{/* Profile Header Card */}
				<div
					className='card border-0 shadow-sm mb-4'
					style={{ borderRadius: "16px" }}>
					<div className='card-body p-4'>
						<div className='d-flex align-items-center'>
							<div
								className='position-relative'
								style={{ width: "100px", height: "100px" }}>
								<img
									src={profile.avatar || "/assets/img/avatar-placeholder.jpg"}
									alt={profile.name}
									className='rounded-circle border border-light shadow w-100 h-100 object-fit-cover'
								/>
								<div
									className='position-absolute bottom-0 end-0 bg-success rounded-circle p-2'
									style={{ width: "20px", height: "20px" }}></div>
							</div>
							<div className='ms-4'>
								<h5 className='fw-bold text-dark mb-1'>{profile.name}</h5>
								<p className='text-primary fw-medium mb-1 fs-6'>
									{profile.shop_name}
								</p>
								<p className='text-muted mb-2'>
									<MapPin size={16} className='me-1' />
									{profile.address}
								</p>
								<div className='d-flex gap-3'>
									<span
										className='badge bg-light text-dark px-3 py-2'
										style={{ borderRadius: "8px" }}>
										<Mail size={16} className='me-1' />
										{profile.email}
									</span>
									<span
										className='badge bg-light text-dark px-3 py-2'
										style={{ borderRadius: "8px" }}>
										<Phone size={16} className='me-1' />
										{profile.phone}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Information Cards Grid */}
				<div className='row g-4'>
					{/* Personal Information */}
					<div className='col-lg-6'>
						<div
							className='card h-100 border-0 shadow-sm'
							style={{ borderRadius: "16px" }}>
							<div className='card-header bg-transparent border-0 p-4 pb-0'>
								<div className='d-flex justify-content-between align-items-center'>
									<div className='d-flex align-items-center'>
										<div className='bg-primary bg-opacity-10 p-3 rounded-circle me-3'>
											<User size={24} className='text-white' />
										</div>
										<div>
											<h6 className='fw-bold mb-1'>Personal Information</h6>
											<p className='text-muted small mb-0'>
												Your basic account details
											</p>
										</div>
									</div>
								</div>
							</div>
							<div className='card-body p-4'>
								<div className='row g-3'>
									<div className='col-12'>
										<div className='border-start border-primary ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Full Name
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.first_name} {profile.last_name}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-success ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Email
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.email}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-info ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Phone
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.phone}
											</div>
										</div>
									</div>
									<div className='col-12'>
										<div className='border-start border-warning ps-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Shop Name
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.shop_name}
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Business Information */}
					<div className='col-lg-6'>
						<div
							className='card h-100 border-0 shadow-sm'
							style={{ borderRadius: "16px" }}>
							<div className='card-header bg-transparent border-0 p-4 pb-0'>
								<div className='d-flex justify-content-between align-items-center'>
									<div className='d-flex align-items-center'>
										<div className='bg-success bg-opacity-10 p-3 rounded-circle me-3'>
											<Building size={24} className='text-white' />
										</div>
										<div>
											<h6 className='fw-bold mb-1'>Business Information</h6>
											<p className='text-muted small mb-0'>
												Company and legal details
											</p>
										</div>
									</div>
								</div>
							</div>
							<div className='card-body p-4'>
								<div className='row g-3'>
									<div className='col-12'>
										<div className='border-start border-primary ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Business Name
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.business_name || "Not specified"}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-success ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												License Number
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.licence_number}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-info ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												Tax Number
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.tax_number}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-warning ps-3 mb-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												NID
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.nid}
											</div>
										</div>
									</div>
									<div className='col-md-6'>
										<div className='border-start border-danger ps-3'>
											<label className='text-muted small text-uppercase fw-medium'>
												VAT Number
											</label>
											<div className='fw-medium text-dark fs-6'>
												{profile.vat}
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Bank Information */}
					<div className='col-lg-6'>
						<div
							className='card h-100 border-0 shadow-sm'
							style={{ borderRadius: "16px" }}>
							<div className='card-header bg-transparent border-0 p-4 pb-0'>
								<div className='d-flex align-items-center'>
									<div className='bg-info bg-opacity-10 p-3 rounded-circle me-3'>
										<CreditCard size={24} className='text-white' />
									</div>
									<div>
										<h6 className='fw-bold mb-1'>Banking Information</h6>
										<p className='text-muted small mb-0'>
											{profile.bank_accounts.length} bank account(s)
										</p>
									</div>
								</div>
							</div>
							<div className='card-body p-4'>
								<div className='row g-3'>
									{profile.bank_accounts.map((account, index) => (
										<div key={account.id} className='col-12'>
											<div
												className={`bg-light rounded-3 p-3 border-start border-info ${
													account.set_primary ? "border-3" : "border-2"
												}`}>
												<div className='d-flex justify-content-between align-items-start'>
													<div className='flex-grow-1'>
														<div className='d-flex align-items-center mb-1'>
															<h6 className='fw-bold mb-0 me-2'>
																{account.bank_name}
															</h6>
															{account.set_primary === 1 && (
																<span
																	className='badge bg-success text-white px-2 py-1'
																	style={{ fontSize: "0.75rem" }}>
																	Primary
																</span>
															)}
														</div>
														<p className='text-muted small mb-1'>
															Account: ****
															{account.account_no?.slice(-4) || "****"}
														</p>
														<p className='text-muted small mb-0'>
															{account.account_holder_name}
														</p>
													</div>
													<div className='text-info'>
														<CreditCard size={32} />
													</div>
												</div>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
					</div>

					{/* Address */}
					<div className='col-lg-6'>
						<div
							className='card h-100 border-0 shadow-sm'
							style={{ borderRadius: "16px" }}>
							<div className='card-header bg-transparent border-0 p-4 pb-0'>
								<div className='d-flex align-items-center'>
									<div className='bg-warning bg-opacity-10 p-3 rounded-circle me-3'>
										<Warehouse size={24} className='text-white' />
									</div>
									<div>
										<h6 className='fw-bold mb-1'>Address Details</h6>
										<p className='text-muted small mb-0'>
											Manage your warehouse location
										</p>
									</div>
								</div>
							</div>
							<div className='card-body p-4'>
								<div className='row g-3'>
									<div className='col-12'>
										<div className='bg-light rounded-3 p-3 mb-3'>
											<h6 className='fw-bold mb-2 text-primary'>
												<Warehouse size={16} className='me-1' />
												Warehouse
											</h6>
											<p className='mb-1 fw-medium'>{profile.warehouse_name}</p>
											<p className='text-muted small mb-0'>
												{profile.warehouse_address}, {profile.warehouse_city}
											</p>
										</div>
										<div className='bg-light rounded-3 p-3'>
											<h6 className='fw-bold mb-2 text-success'>
												<Reply size={16} className='me-1' />
												Returns
											</h6>
											<p className='mb-1 fw-medium'>
												{profile.return_contact_person}
											</p>
											<p className='text-muted small mb-0'>
												{profile.return_address}, {profile.return_city}
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className='container-fluid'>
			{/* Header */}
			<div className='row mb-4'>
				<div className='col-12'>
					<div className='d-flex align-items-center'>
						<button
							className='btn btn-outline-secondary me-3 rounded-circle'
							onClick={handleCancel}
							style={{ width: "40px", height: "40px" }}>
							<ArrowLeft size={18} />
						</button>
						<div>
							<h4 className='fw-bold text-dark mb-1'>Edit Profile</h4>
							<p className='text-muted mb-0'>Update your account information</p>
						</div>
					</div>
				</div>
			</div>

			<div className='card border-0 shadow-sm' style={{ borderRadius: "16px" }}>
				{/* Tabs */}
				<div
					className='card-header bg-white border-0 p-0'
					style={{ borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}>
					<div className='p-4 pb-0'>
						<nav className='nav nav-pills nav-fill bg-light rounded-3 p-1'>
							{tabs.map((tab) => (
								<button
									key={tab.id}
									className={`nav-link rounded-3 px-3 py-2 fw-medium transition-all ${
										activeTab === tab.id
											? "active bg-white text-primary shadow-sm"
											: "text-muted hover-bg-white"
									}`}
									onClick={() => setActiveTab(tab.id)}
									style={{
										border: "none",
										transition: "all 0.3s ease",
										fontSize: "0.9rem",
									}}>
									{tab.label}
								</button>
							))}
						</nav>
					</div>
				</div>

				<div className='card-body p-4'>
					{/* Tab Content */}
					{activeTab === "seller-account" && (
						<div className='animate__animated animate__fadeIn'>
							<div className='d-flex align-items-center mb-4'>
								<div className='bg-primary bg-opacity-10 p-3 rounded-circle me-3'>
									<User size={24} className='text-white' />
								</div>
								<div>
									<h6 className='fw-bold mb-1'>Seller Account</h6>
									<p className='text-muted mb-0'>
										Manage your basic account information
									</p>
								</div>
							</div>

							{/* Photo Upload Section */}
							<div className='row g-4 mb-4'>
								<div className='col-12'>
									<div
										className='card border-2 border-dashed'
										style={{ borderColor: "#e9ecef", borderRadius: "12px" }}>
										<div className='card-body p-4 text-center'>
											<h6 className='fw-bold mb-3'>Profile Photo</h6>
											<div className='d-flex flex-column align-items-center'>
												<div className='position-relative mb-3'>
													<div
														className='rounded-circle overflow-hidden border border-3 border-light shadow-sm'
														style={{ width: "120px", height: "120px" }}>
														<img
															src={
																photoPreview ||
																profile.avatar ||
																"/assets/img/avatar-placeholder.jpg"
															}
															alt='Profile'
															className='w-100 h-100 object-fit-cover'
														/>
													</div>
													<button
														type='button'
														className='btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 shadow'
														style={{ width: "32px", height: "32px" }}
														onClick={() => fileInputRef.current?.click()}>
														<Camera size={14} />
													</button>
												</div>

												<input
													ref={fileInputRef}
													type='file'
													accept='image/*'
													onChange={handlePhotoChange}
													className='d-none'
												/>

												<div className='d-flex gap-2 flex-wrap justify-content-center'>
													<button
														type='button'
														className='btn btn-outline-primary btn-sm'
														onClick={() => fileInputRef.current?.click()}
														style={{ borderRadius: "8px" }}>
														<Upload size={16} className='me-1' />
														{photoFile ? "Change Photo" : "Upload Photo"}
													</button>
													{(photoFile || photoPreview) && (
														<button
															type='button'
															className='btn btn-outline-danger btn-sm'
															onClick={removePhoto}
															style={{ borderRadius: "8px" }}>
															<X size={16} className='me-1' />
															Remove
														</button>
													)}
												</div>

												{photoFile && (
													<div className='mt-2'>
														<small className='text-muted'>
															Selected: {photoFile.name} (
															{(photoFile.size / 1024 / 1024).toFixed(2)} MB)
														</small>
													</div>
												)}

												<small className='text-muted mt-2'>
													Supported formats: JPG, PNG, GIF. Max size: 5MB
												</small>
											</div>
										</div>
									</div>
								</div>
							</div>

							<div className='row g-4'>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											className='form-control border-2'
											value={formData.id}
											disabled
											style={{
												backgroundColor: "#f8f9fa",
												borderRadius: "12px",
											}}
											placeholder='ID Seller'
										/>
										<label className='text-muted'>ID Seller *</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='first_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.first_name}
											onChange={handleInputChange}
											placeholder='First Name'
											required
										/>
										<label className='text-muted'>First Name *</label>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='last_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.last_name}
											onChange={handleInputChange}
											placeholder='Last Name'
											required
										/>
										<label className='text-muted'>Last Name *</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='email'
											name='email'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.email}
											onChange={handleInputChange}
											placeholder='Email'
											disabled
										/>
										<label className='text-muted'>
											Contact Email address *
										</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='tel'
											name='phone'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.phone}
											onChange={handleInputChange}
											placeholder='Phone'
											required
										/>
										<label className='text-muted'>Phone Number *</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='shop_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.shop_name}
											onChange={handleInputChange}
											placeholder='Shop Name'
											required
										/>
										<label className='text-muted'>
											Display Name / Shop Name *
										</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='address'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.address}
											onChange={handleInputChange}
											placeholder='Address'
										/>
										<label className='text-muted'>Address</label>
									</div>
								</div>
							</div>
						</div>
					)}

					{activeTab === "business-info" && (
						<div className='animate__animated animate__fadeIn'>
							<div className='d-flex align-items-center mb-4'>
								<div className='bg-success bg-opacity-10 p-3 rounded-circle me-3'>
									<Building size={24} className='text-white' />
								</div>
								<div>
									<h6 className='fw-bold mb-1'>Business Information</h6>
									<p className='text-muted mb-0'>
										Company registration and legal details
									</p>
								</div>
							</div>
							<div className='row g-4'>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='business_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.business_name}
											onChange={handleInputChange}
											placeholder='Business Name'
											required
										/>
										<label className='text-muted'>Business Name *</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<select
											name='business_type'
											className='form-select border-2'
											style={{ borderRadius: "12px" }}
											value={formData.business_type}
											onChange={handleInputChange}
											required>
											<option value=''>Select Business Type</option>
											<option value='LLC'>
												Limited Liability Company (LLC)
											</option>
											<option value='Corporation'>Corporation</option>
											<option value='Partnership'>Partnership</option>
											<option value='Sole Proprietorship'>
												Sole Proprietorship
											</option>
										</select>
										<label className='text-muted'>Business Type *</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='licence_number'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.licence_number}
											onChange={handleInputChange}
											placeholder='Licence Number'
										/>
										<label className='text-muted'>Licence Number</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='tax_number'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.tax_number}
											onChange={handleInputChange}
											placeholder='Tax Number'
										/>
										<label className='text-muted'>Tax Number</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='nid'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.nid}
											onChange={handleInputChange}
											placeholder='NID'
										/>
										<label className='text-muted'>NID</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='vat'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.vat}
											onChange={handleInputChange}
											placeholder='VAT'
										/>
										<label className='text-muted'>VAT</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='seller_address'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.seller_address}
											onChange={handleInputChange}
											placeholder='Seller Address'
										/>
										<label className='text-muted'>Seller Address</label>
									</div>
								</div>
								<div className='col-md-6'>
									<Select
										options={locationStates.businessDivisions}
										value={locationStates.selectedBusinessDivision}
										onChange={(option) => {
											setLocationStates((prev) => ({
												...prev,
												selectedBusinessDivision: option,
												selectedBusinessDistrict: null,
												selectedBusinessUpazilla: null,
												selectedBusinessUnion: null,
												businessDistricts: [],
												businessUpazillas: [],
												businessUnions: [],
											}));
											if (option) {
												fetchDistricts(option.value, "business");
											}
										}}
										placeholder='Select Division'
										isClearable
										styles={{
											control: (base) => ({
												...base,
												minHeight: 55,
												height: 55,
												borderRadius: 12,
												border: "3px solid #ccc",
												boxShadow: "none",
												"&:hover": { borderColor: "#999" },
											}),
										}}
									/>
								</div>
								<div className='col-md-6'>
									<Select
										options={locationStates.businessDistricts}
										value={locationStates.selectedBusinessDistrict}
										onChange={(option) => {
											setLocationStates((prev) => ({
												...prev,
												selectedBusinessDistrict: option,
												selectedBusinessUpazilla: null,
												selectedBusinessUnion: null,
												businessUpazillas: [],
												businessUnions: [],
											}));
											if (option) {
												fetchUpazillas(option.value, "business");
											}
										}}
										placeholder='Select District'
										isClearable
										styles={{
											control: (base) => ({
												...base,
												minHeight: 55,
												height: 55,
												borderRadius: 12,
												border: "3px solid #ccc",
												boxShadow: "none",
												"&:hover": { borderColor: "#999" },
											}),
										}}
									/>
								</div>
								<div className='col-md-6'>
									<Select
										options={locationStates.businessUpazillas}
										value={locationStates.selectedBusinessUpazilla}
										onChange={(option) => {
											setLocationStates((prev) => ({
												...prev,
												selectedBusinessUpazilla: option,
												selectedBusinessUnion: null,
												businessUnions: [],
											}));
											if (option) {
												fetchUnions(option.value, "business");
											}
										}}
										placeholder='Select Upazilla'
										isClearable
										styles={{
											control: (base) => ({
												...base,
												minHeight: 55,
												height: 55,
												borderRadius: 12,
												border: "3px solid #ccc",
												boxShadow: "none",
												"&:hover": { borderColor: "#999" },
											}),
										}}
									/>
								</div>
								<div className='col-md-6'>
									<Select
										options={locationStates.businessUnions}
										value={locationStates.selectedBusinessUnion}
										onChange={(option) =>
											setLocationStates((prev) => ({
												...prev,
												selectedBusinessUnion: option,
											}))
										}
										placeholder='Select Union'
										isClearable
										styles={{
											control: (base) => ({
												...base,
												minHeight: 55,
												height: 55,
												borderRadius: 12,
												border: "3px solid #ccc",
												boxShadow: "none",
												"&:hover": { borderColor: "#999" },
											}),
										}}
									/>
								</div>
							</div>
						</div>
					)}

					{activeTab === "bank-account" && (
						<div className='animate__animated animate__fadeIn'>
							<div className='d-flex align-items-center justify-content-between mb-4'>
								<div className='d-flex align-items-center'>
									<div className='bg-info bg-opacity-10 p-3 rounded-circle me-3'>
										<CreditCard size={24} className='text-white' />
									</div>
									<div>
										<h6 className='fw-bold mb-1'>Bank Account Information</h6>
										<p className='text-muted mb-0'>
											Manage your bank account details
										</p>
									</div>
								</div>
								<button
									className='btn btn-outline-primary btn-sm'
									onClick={addBankAccount}
									style={{ borderRadius: "8px" }}>
									<Plus size={16} className='me-1' />
									Add Bank Account
								</button>
							</div>

							{formData.bank_accounts.map((account, index) => (
								<div
									key={account.id}
									className='border rounded-3 p-4 mb-4 bg-light'>
									<div className='d-flex justify-content-between align-items-center mb-3'>
										<h6 className='fw-bold mb-0'>
											Bank Account {index + 1}
											{account.set_primary === 1 && (
												<span className='badge bg-success ms-2'>Primary</span>
											)}
										</h6>
										<div className='d-flex gap-2'>
											{account.set_primary !== 1 && (
												<button
													className='btn btn-outline-success btn-sm'
													onClick={() => setPrimaryAccount(index)}
													style={{ borderRadius: "6px" }}>
													Set as Primary
												</button>
											)}
											{formData.bank_accounts.length > 1 && (
												<button
													className='btn btn-outline-danger btn-sm'
													onClick={() => removeBankAccount(index)}
													style={{ borderRadius: "6px" }}>
													<Trash2 size={16} />
												</button>
											)}
										</div>
									</div>

									<div className='row g-4'>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.bank_name}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"bank_name",
															e.target.value,
														)
													}
													placeholder='Bank Name'
													required
												/>
												<label className='text-muted'>Bank Name *</label>
											</div>
										</div>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.account_holder_name}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"account_holder_name",
															e.target.value,
														)
													}
													placeholder='Account Holder Name'
													required
												/>
												<label className='text-muted'>
													Account Holder Name *
												</label>
											</div>
										</div>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.account_no}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"account_no",
															e.target.value,
														)
													}
													placeholder='Account Number'
													required
												/>
												<label className='text-muted'>Account Number *</label>
											</div>
										</div>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.routing_no}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"routing_no",
															e.target.value,
														)
													}
													placeholder='Routing Number'
												/>
												<label className='text-muted'>Routing Number</label>
											</div>
										</div>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.swift_code}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"swift_code",
															e.target.value,
														)
													}
													placeholder='SWIFT Code'
												/>
												<label className='text-muted'>SWIFT Code</label>
											</div>
										</div>
										<div className='col-md-6'>
											<div className='form-floating'>
												<input
													type='text'
													className='form-control border-2'
													style={{ borderRadius: "12px" }}
													value={account.bank_address}
													onChange={(e) =>
														handleBankAccountChange(
															index,
															"bank_address",
															e.target.value,
														)
													}
													placeholder='Bank Address'
												/>
												<label className='text-muted'>Bank Address</label>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					)}

					{activeTab === "warehouse-address" && (
						<div className='animate__animated animate__fadeIn'>
							<div className='d-flex align-items-center mb-4'>
								<div className='bg-warning bg-opacity-10 p-3 rounded-circle me-3'>
									<Warehouse size={24} className='text-white' />
								</div>
								<div>
									<h6 className='fw-bold mb-1'>Warehouse Address</h6>
									<p className='text-muted mb-0'>
										Manage your warehouse location
									</p>
								</div>
							</div>
							<div className='row g-4'>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='warehouse_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.warehouse_name}
											onChange={handleInputChange}
											placeholder='Warehouse Name'
										/>
										<label className='text-muted'>Warehouse Name</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='warehouse_contact_person'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.warehouse_contact_person}
											onChange={handleInputChange}
											placeholder='Contact Person'
										/>
										<label className='text-muted'>Contact Person</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='tel'
											name='warehouse_phone'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.warehouse_phone}
											onChange={handleInputChange}
											placeholder='Phone Number'
										/>
										<label className='text-muted'>Phone Number</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='warehouse_address'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.warehouse_address}
											onChange={handleInputChange}
											placeholder='Address'
										/>
										<label className='text-muted'>Address</label>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.warehouseDivisions}
											value={locationStates.selectedWarehouseDivision}
											onChange={(option) => {
												setLocationStates((prev) => ({
													...prev,
													selectedWarehouseDivision: option,
													selectedWarehouseDistrict: null,
													selectedWarehouseUpazilla: null,
													selectedWarehouseUnion: null,
													warehouseDistricts: [],
													warehouseUpazillas: [],
													warehouseUnions: [],
												}));
												if (option) {
													fetchDistricts(option.value, "warehouse");
												}
											}}
											placeholder='Select Division'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.warehouseDistricts}
											value={locationStates.selectedWarehouseDistrict}
											onChange={(option) => {
												setLocationStates((prev) => ({
													...prev,
													selectedWarehouseDistrict: option,
													selectedWarehouseUpazilla: null,
													selectedWarehouseUnion: null,
													warehouseUpazillas: [],
													warehouseUnions: [],
												}));
												if (option) {
													fetchUpazillas(option.value, "warehouse");
												}
											}}
											placeholder='Select District'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.warehouseUpazillas}
											value={locationStates.selectedWarehouseUpazilla}
											onChange={(option) => {
												setLocationStates((prev) => ({
													...prev,
													selectedWarehouseUpazilla: option,
													selectedWarehouseUnion: null,
													warehouseUnions: [],
												}));
												if (option) {
													fetchUnions(option.value, "warehouse");
												}
											}}
											placeholder='Select Upazilla'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.warehouseUnions}
											value={locationStates.selectedWarehouseUnion}
											onChange={(option) =>
												setLocationStates((prev) => ({
													...prev,
													selectedWarehouseUnion: option,
												}))
											}
											placeholder='Select Union'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>
							</div>
						</div>
					)}

					{activeTab === "return-address" && (
						<div className='animate__animated animate__fadeIn'>
							<div className='d-flex align-items-center mb-4'>
								<div className='bg-danger bg-opacity-10 p-3 rounded-circle me-3'>
									<Reply size={24} className='text-white' />
								</div>
								<div>
									<h6 className='fw-bold mb-1'>Return Address</h6>
									<p className='text-muted mb-0'>Manage your return address</p>
								</div>
							</div>
							<div className='row g-4'>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='return_name'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.return_name}
											onChange={handleInputChange}
											placeholder='Return Name'
										/>
										<label className='text-muted'>Return Name</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='tel'
											name='return_phone'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.return_phone}
											onChange={handleInputChange}
											placeholder='Phone Number'
										/>
										<label className='text-muted'>Phone Number</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<input
											type='text'
											name='return_address'
											className='form-control border-2'
											style={{ borderRadius: "12px" }}
											value={formData.return_address}
											onChange={handleInputChange}
											placeholder='Address'
										/>
										<label className='text-muted'>Address</label>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.returnDivisions}
											value={locationStates.selectedReturnDivision}
											onChange={(option) => {
												setLocationStates((prev) => ({
													...prev,
													selectedReturnDivision: option,
													selectedReturnDistrict: null,
													selectedReturnUpazilla: null,
													selectedReturnUnion: null,
													returnDistricts: [],
													returnUpazillas: [],
													returnUnions: [],
												}));
												if (option) {
													fetchDistricts(option.value, "return");
												}
											}}
											placeholder='Select Division'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.returnDistricts}
											value={locationStates.selectedReturnDistrict}
											onChange={(option) => {
												setLocationStates((prev) => ({
													...prev,
													selectedReturnDistrict: option,
													selectedReturnUpazilla: null,
													selectedReturnUnion: null,
													returnUpazillas: [],
													returnUnions: [],
												}));
												if (option) {
													fetchUpazillas(option.value, "return");
												}
											}}
											placeholder='Select District'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>
								<div className='col-md-6'>
									<div className='form-floating'>
										<div className='form-group'>
											<Select
												options={locationStates.returnUpazillas}
												value={locationStates.selectedReturnUpazilla}
												onChange={(option) => {
													setLocationStates((prev) => ({
														...prev,
														selectedReturnUpazilla: option,
														selectedReturnUnion: null,
														returnUnions: [],
													}));
													if (option) {
														fetchUnions(option.value, "return");
													}
												}}
												placeholder='Select Upazilla'
												isClearable
												styles={{
													control: (base) => ({
														...base,
														minHeight: 55,
														height: 55,
														borderRadius: 12,
														border: "3px solid #ccc",
														boxShadow: "none",
														"&:hover": { borderColor: "#999" },
													}),
												}}
											/>
										</div>
									</div>
								</div>

								<div className='col-md-6'>
									<div className='form-floating'>
										<Select
											options={locationStates.returnUnions}
											value={locationStates.selectedReturnUnion}
											onChange={(option) =>
												setLocationStates((prev) => ({
													...prev,
													selectedReturnUnion: option,
												}))
											}
											placeholder='Select Union'
											isClearable
											styles={{
												control: (base) => ({
													...base,
													minHeight: 55,
													height: 55,
													borderRadius: 12,
													border: "3px solid #ccc",
													boxShadow: "none",
													"&:hover": { borderColor: "#999" },
												}),
											}}
										/>
									</div>
								</div>
							</div>
						</div>
					)}
				</div>

				{/* Action Buttons */}
				<div className='card-footer bg-transparent border-0 p-4'>
					<div className='d-flex justify-content-end gap-3'>
						<button
							className='btn btn-outline-secondary px-4 py-2'
							style={{ borderRadius: "12px" }}
							onClick={handleCancel}
							disabled={loading}>
							<X size={16} className='me-2' />
							Cancel
						</button>
						<button
							className='btn btn-primary px-4 py-2 shadow-sm'
							style={{ borderRadius: "12px" }}
							onClick={handleSave}
							disabled={loading}>
							{loading ? (
								<>
									<span
										className='spinner-border spinner-border-sm me-2'
										role='status'></span>
									Saving...
								</>
							) : (
								<>
									<Check size={16} className='me-2' />
									Save Changes
								</>
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Profile;
