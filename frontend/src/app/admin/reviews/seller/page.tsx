"use client";

import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style
import "react-date-range/dist/theme/default.css"; // theme
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { StarIcon } from "lucide-react";
export default function Home() {
	const [reviews, setReviews] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [startDB, setStartDB] = useState("");
	const [endDB, setEndDB] = useState("");
	const [filterTrigger, setFilterTrigger] = useState(0);

	// Pagination
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const router = useRouter();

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
					`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
				toast.success("Seller Review deleted successfully");
				setFilterTrigger((prev) => prev + 1);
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
		{ label: "Seller", key: "seller" },
		{ label: "Shop Name", key: "shop_name" },
		{ label: "Comment", key: "comment" },
		{ label: "Reviewer Name", key: "reviewer_name" },
		{ label: "Rating", key: "rating", tdClassName: "text-capitalize" },
	];

	const actions = [
		{
			icon: "las la-edit",
			className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
			onClick: (id: string) => router.push(`/admin/reviews/seller/${id}`),
			title: "Edit",
		},
		{
			icon: "las la-trash",
			className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		},
	];

	const initialRange: Range[] = [
		{ startDate: undefined, endDate: undefined, key: "selection" },
	];

	const [range, setRange] = useState<Range[]>(initialRange);
	const [open, setOpen] = useState(false);

	const formatDate = (date: Date | null) =>
		date
			? date.toLocaleDateString("en-GB", {
					day: "2-digit",
					month: "short",
					year: "numeric",
			  })
			: "";

	const handleReset = () => {
		setRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
		setOpen(false);
	};

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${
						process.env.NEXT_PUBLIC_API_URL
					}/reviews/seller?search=${encodeURIComponent(
						search,
					)}&page=${currentPage}&per_page=${rowsPerPage}&start_date=${startDB}&end_date=${endDB}`,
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

				// Transform data to include index

				const transformed = json.data.map((d: any, i: number) => {
					return {
						index: (currentPage - 1) * rowsPerPage + i + 1,
						id: d?.id,
						seller: d?.seller?.name,
						shop_name: d?.seller?.shop?.name,
						comment: d?.comment,
						reviewer_name: d?.custom_reviewer_name,
						rating: (
							<>
								{[1, 2, 3, 4, 5].map((star) => (
									<StarIcon
										key={star}
										size={14}
										style={{ cursor: "pointer" }}
										color={star <= d?.rating ? "#FFA500" : "#ddd"}
									/>
								))}
							</>
						),
					};
				});

				setReviews(transformed);
				setTotalRows(json.total); // total rows for pagination
			} catch (err: any) {
				if (err.name !== "AbortError") {
					toast.error("Failed to fetch seller requests");
				}
			} finally {
				setLoading(false);
			}
		}, 300); // debounce 300ms

		return () => {
			clearTimeout(timeoutId);
			controller.abort();
		};
	}, [search, currentPage, rowsPerPage, endDB, startDB, filterTrigger]);

	const filterButton = () => {
		if (
			range?.[0]?.startDate?.toDateString() &&
			range?.[0]?.endDate?.toDateString()
		) {
			const s = range[0].startDate;
			const e = range[0].endDate;

			const mysqlStartDate = `${s.getFullYear()}-${String(
				s.getMonth() + 1,
			).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")} 00:00:00`;
			const mysqlEndDate = `${e.getFullYear()}-${String(
				e.getMonth() + 1,
			).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} 23:59:59`;

			setStartDB(mysqlStartDate);
			setEndDB(mysqlEndDate);
		} else {
			setStartDB("");
			setEndDB("");
		}
		setCurrentPage(1);
		setFilterTrigger((prev) => prev + 1);
	};
	return (
		<>
			<div className='card'>
				<form className='' action='' id='sort_orders' method='GET'>
					<div className='card-header row gutters-5'>
						<div className='col'>
							<h5 className='mb-md-0 h6'>All Seller Review</h5>
						</div>
						<div className='col-lg-2 mb-1'>
							<div className='form-group mb-0'>
								{open && (
									<div style={{ position: "absolute", zIndex: 10 }}>
										<DateRange
											editableDateInputs={true}
											moveRangeOnFirstSelection={false}
											ranges={range}
											onChange={(ranges: RangeKeyDict) => {
												setRange([ranges.selection]); // 'selection' matches your key
											}}
										/>
										<div className='d-flex justify-content-end bg-white pb-1'>
											<button
												type='button'
												className='btn-sm btn-info me-1'
												onClick={() => setOpen(false)}>
												Close
											</button>
											<button
												type='button'
												className='btn-sm btn-danger me-1'
												onClick={handleReset}>
												Reset
											</button>
										</div>
									</div>
								)}
							</div>
						</div>
						<div className='col-lg-2 mb-1'>
							<div className='form-group mb-0'>
								<input
									type='text'
									className='form-control'
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									placeholder='Search...'
								/>
							</div>
						</div>
						<div className='col-auto mb-1'>
							<div className='form-group mb-0'>
								<button
									type='button'
									onClick={filterButton}
									className='btn btn-primary'>
									Filter
								</button>
							</div>
						</div>
					</div>
					<OrdersTable
						loading={loading}
						columns={columns}
						data={reviews}
						actions={actions}
						currentPage={currentPage}
						rowsPerPage={rowsPerPage}
						totalRows={totalRows}
						onPageChange={setCurrentPage}
						onRowsPerPageChange={setRowsPerPage}
					/>
				</form>
			</div>
		</>
	);
}
