"use client";
import React, { useState, useEffect } from "react";
import parse from "html-react-parser";
import { ReactNode } from "react";

function renderCell(value: unknown): ReactNode {
	if (typeof value === "string") {
		return parse(value);
	} else if (typeof value === "number" || typeof value === "boolean") {
		return value;
	} else if (value === null || value === undefined) {
		return "";
	} else if (React.isValidElement(value)) {
		return value;
	}
	return "";
}
type Column = {
	label: string;
	key: string;
	thClassName?: string;
	tdClassName?: string;
};

type ActionButton = {
	label?: string;
	icon?: string;
	onClick?: (id: string, title?: string) => void;
	component?: (code: string) => React.ReactNode;
	className?: string;
	title?: string;
};

type OrdersTableProps = {
	columns: Column[];
	data: Record<string, unknown>[];
	actions?: ActionButton[];
	className?: string;
	rowsPerPage?: number;
	loading?: boolean;
	loadingButtons?: any;
	currentPage?: number;
	totalRows?: number;
	onPageChange?: (page: number) => void;
	onRowsPerPageChange?: (rowsPerPage: number) => void;
	route?: string;
	selectable?: boolean;
	selectedRows?: string[];
	onSelectionChange?: (selectedIds: string[]) => void;
};

const OrdersTable: React.FC<OrdersTableProps> = ({
	columns,
	data,
	actions = [],
	className,
	rowsPerPage = 5,
	loading = false,
	loadingButtons = false,
	currentPage = 1,
	totalRows = 6,
	onPageChange,
	onRowsPerPageChange,
	selectable = false,
	selectedRows = [],
	onSelectionChange,
}) => {
	const [isMobile, setIsMobile] = useState(false);
	const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

	useEffect(() => {
		const checkMobile = () => {
			setIsMobile(typeof window !== "undefined" && window.innerWidth <= 768);
		};
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	const toggleRow = (index: number) => {
		setExpandedRows((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(index)) {
				newSet.delete(index);
			} else {
				newSet.add(index);
			}
			return newSet;
		});
	};

	const handleSelectAll = (checked: boolean) => {
		if (checked) {
			const allIds = data.map((row) => row.id as string);
			onSelectionChange?.(allIds);
		} else {
			onSelectionChange?.([]);
		}
	};

	const handleSelectRow = (id: string, checked: boolean) => {
		if (checked) {
			onSelectionChange?.([...selectedRows, id]);
		} else {
			onSelectionChange?.(
				selectedRows.filter((selectedId) => selectedId !== id),
			);
		}
	};

	const totalPages = Math.ceil(totalRows / rowsPerPage);

	return (
		<>
			<div className='table-responsive'>
				<table className={className || "table table-borderless"}>
					<thead>
						<tr className='bg-light'>
							{selectable && (
								<th
									className='text-center text-secondary text-uppercase py-3 border-bottom'
									style={{
										fontSize: "0.75rem",
										fontWeight: "600",
										letterSpacing: "0.5px",
										background: "linear-gradient(to bottom, #f8f9fa, #f1f3f5)",
										borderBottom: "2px solid #e9ecef !important",
										width: "50px",
									}}>
									<input
										type='checkbox'
										checked={
											selectedRows.length === data.length && data.length > 0
										}
										onChange={(e) => handleSelectAll(e.target.checked)}
									/>
								</th>
							)}
							{columns.map((col, idx) => {
								if (isMobile && idx >= 3) return null;
								return (
									<th
										key={col.key}
										className={`${
											col.thClassName || ""
										} text-secondary text-uppercase py-3 border-bottom`}
										style={{
											fontSize: "0.75rem",
											fontWeight: "600",
											letterSpacing: "0.5px",
											background:
												"linear-gradient(to bottom, #f8f9fa, #f1f3f5)",
											borderBottom: "2px solid #e9ecef !important",
											position: "relative",
										}}>
										<div className='d-flex align-items-center'>
											<span>{col.label}</span>
											{idx !== columns.length - 1 && (
												<span
													className='position-absolute'
													style={{
														right: "0",
														top: "25%",
														height: "50%",
														width: "1px",
														background: "#e9ecef",
													}}></span>
											)}
										</div>
									</th>
								);
							})}
							{actions && actions.length > 0 && (
								<th
									className='text-end text-secondary text-uppercase py-3 border-bottom'
									style={{
										fontSize: "0.75rem",
										fontWeight: "600",
										letterSpacing: "0.5px",
										background: "linear-gradient(to bottom, #f8f9fa, #f1f3f5)",
										borderBottom: "2px solid #e9ecef !important",
									}}>
									Actions
								</th>
							)}
						</tr>
					</thead>
					<tbody>
						{data?.length === 0 ? (
							<tr>
								<td
									colSpan={
										columns.length + (actions ? 1 : 0) + (selectable ? 1 : 0)
									}
									className='text-center p-4'>
									<div className='d-flex flex-column align-items-center'>
										<div className='rounded-circle bg-light p-2 mb-2'>
											<i className='las la-box-open fs-1 text-muted'></i>
										</div>
										<h6 className='text-muted mb-1'>No Data Found</h6>
										<p className='text-muted small'>
											Try adjusting your search or add a new data
										</p>
									</div>
								</td>
							</tr>
						) : (
							data.map((row, rowIndex) => {
								const isExpanded = expandedRows.has(rowIndex);
								return (
									<React.Fragment key={rowIndex}>
										<tr className='align-middle bg-white border-bottom mb-1 shadow-sm rounded'>
											{selectable && (
												<td className='text-center py-2'>
													<input
														type='checkbox'
														checked={selectedRows.includes(row.id as string)}
														onChange={(e) =>
															handleSelectRow(
																row.id as string,
																e.target.checked,
															)
														}
													/>
												</td>
											)}
											{columns.map((col, idx) => (
												<td
													key={col.key}
													className={`${col.tdClassName || ""} py-2`}
													style={{
														display:
															!isMobile || idx < 3 ? "table-cell" : "none",
													}}>
													{idx === 0 && isMobile && columns.length > 3 && (
														<span
															className='me-2 badge bg-light text-dark rounded-pill'
															onClick={() => toggleRow(rowIndex)}
															role='button'>
															<i
																className={`las ${
																	isExpanded ? "la-minus" : "la-plus"
																}`}></i>
														</span>
													)}
													<div className={idx === 1 ? "fw-medium" : ""}>
														{/* {renderCell(row[col.key])} */}
														{col.render
															? col.render(row, rowIndex)
															: (renderCell(row[col.key]) ?? "")}
													</div>
												</td>
											))}

											{actions && actions.length > 0 && (
												<td className='text-end py-2'>
													<div className='d-flex justify-content-end gap-1.5'>
														{actions.map((action, i) => {
															// If action has a component, render it
															if (action.component) {
																return (
																	<div key={i}>
																		{action.component(row["id"] as string)}
																	</div>
																);
															}

															let finalAction = action;
															if (
																action.title === "Rate Rider" &&
																row?.rider_rating
															) {
																return null;
															}

															if (action.title === "Ban or Unban") {
																finalAction = {
																	...action,
																	icon: row.banned
																		? "las la-user-check"
																		: "las la-user-slash",
																	className: row.banned
																		? "btn btn-outline-success btn-sm rounded-circle"
																		: "btn btn-outline-danger btn-sm rounded-circle",
																	title: row.banned ? "Unban" : "Ban",
																};
															}

															return (
																<button
																	type='button'
																	key={i}
																	disabled={
																		action.title === "Download Invoice" &&
																		loadingButtons[row["id"]]
																	}
																	className={
																		finalAction.className || "btn btn-sm me-1"
																	}
																	title={finalAction.title}
																	onClick={() =>
																		finalAction.onClick?.(
																			row["id"] as any,
																			finalAction.title,
																		)
																	}
																	style={{
																		width: "28px",
																		height: "28px",
																		padding: "0",
																		display: "inline-flex",
																		alignItems: "center",
																		justifyContent: "center",
																	}}>
																	{loadingButtons[row["id"]] &&
																	action.title === "Download Invoice" ? (
																		<i className='las la-spinner la-spin'></i>
																	) : (
																		<i
																			className={
																				finalAction.icon || finalAction.label
																			}></i>
																	)}
																</button>
															);
														})}
													</div>
												</td>
											)}
										</tr>

										{isMobile && columns.length > 3 && isExpanded && (
											<tr>
												<td
													colSpan={
														columns.length +
														(actions ? 1 : 0) +
														(selectable ? 1 : 0)
													}
													className='p-0 border-0'>
													<div className='p-2 bg-light rounded-3 mb-2'>
														{columns.slice(3).map((col) => (
															<div key={col.key} className='mb-2'>
																<div className='d-flex'>
																	<div className='text-muted small text-uppercase fw-medium me-2'>
																		{col.label}:
																	</div>
																	<div className='ms-1 flex-grow-1'>
																		{renderCell(row[col.key])}
																	</div>
																</div>
															</div>
														))}
													</div>
												</td>
											</tr>
										)}
									</React.Fragment>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{totalPages > 0 && !loading && (
				<div>
					<div className='d-flex flex-wrap align-items-center justify-content-between gap-2'>
						<div className='d-flex align-items-center'>
							<select
								value={rowsPerPage}
								onChange={(e) => onRowsPerPageChange?.(Number(e.target.value))}
								className='form-select form-select-sm rounded-3 me-2 bg-light border-0'
								style={{ width: "70px" }}>
								{[5, 10, 25, 50, 100].map((size) => (
									<option key={size} value={size}>
										{size}
									</option>
								))}
							</select>
							<span className='text-muted small'>items per page</span>
						</div>

						<div className='d-flex align-items-center'>
							<small className='text-muted me-2 d-none d-md-block'>
								<span className='fw-semibold'>
									{data.length > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0}
								</span>
								-
								<span className='fw-semibold'>
									{Math.min(currentPage * rowsPerPage, totalRows)}
								</span>{" "}
								of
								<span className='fw-semibold'> {totalRows}</span>
							</small>

							<nav aria-label='Product pagination'>
								<ul className='pagination pagination-sm mb-0'>
									{/* First page */}
									<li
										className={`page-item ${
											currentPage === 1 ? "disabled" : ""
										}`}>
										<button
											className='page-link rounded-circle mx-1 text-center'
											onClick={() => currentPage > 1 && onPageChange?.(1)}
											aria-label='First page'
											style={{
												width: "26px",
												height: "26px",
												padding: "0",
												lineHeight: "26px",
											}}>
											<i className='las la-angle-double-left'></i>
										</button>
									</li>

									{/* Previous */}
									<li
										className={`page-item ${
											currentPage === 1 ? "disabled" : ""
										}`}>
										<button
											className='page-link rounded-circle mx-1 text-center'
											onClick={() =>
												currentPage > 1 && onPageChange?.(currentPage - 1)
											}
											aria-label='Previous page'
											style={{
												width: "26px",
												height: "26px",
												padding: "0",
												lineHeight: "26px",
											}}>
											<i className='las la-angle-left'></i>
										</button>
									</li>

									{(() => {
										const pages: (number | string)[] = [];
										const totalPages = Math.ceil(totalRows / rowsPerPage);
										const maxPagesToShow = 3;

										if (totalPages <= maxPagesToShow + 2) {
											for (let i = 1; i <= totalPages; i++) pages.push(i);
										} else {
											const start = Math.max(
												2,
												currentPage - Math.floor(maxPagesToShow / 2),
											);
											const end = Math.min(
												totalPages - 1,
												currentPage + Math.floor(maxPagesToShow / 2),
											);

											pages.push(1);
											if (start > 2) pages.push("…");
											for (let i = start; i <= end; i++) pages.push(i);
											if (end < totalPages - 1) pages.push("…");
											if (totalPages > 1) pages.push(totalPages);
										}

										return pages.map((p, i) =>
											typeof p === "number" ? (
												<li
													key={i}
													className={`page-item ${
														currentPage === p ? "active" : ""
													}`}>
													<button
														className='page-link rounded-circle mx-1 text-center'
														onClick={() => onPageChange?.(p)}
														aria-current={
															currentPage === p ? "page" : undefined
														}
														style={{
															width: "26px",
															height: "26px",
															padding: "0",
															lineHeight: "26px",
														}}>
														{p}
													</button>
												</li>
											) : (
												<li key={i} className='page-item disabled'>
													<span className='page-link border-0 bg-transparent'>
														…
													</span>
												</li>
											),
										);
									})()}

									<li
										className={`page-item ${
											currentPage === Math.ceil(totalRows / rowsPerPage)
												? "disabled"
												: ""
										}`}>
										<button
											className='page-link rounded-circle mx-1 text-center'
											onClick={() =>
												currentPage < Math.ceil(totalRows / rowsPerPage) &&
												onPageChange?.(currentPage + 1)
											}
											aria-label='Next page'
											style={{
												width: "26px",
												height: "26px",
												padding: "0",
												lineHeight: "26px",
											}}>
											<i className='las la-angle-right'></i>
										</button>
									</li>

									<li
										className={`page-item ${
											currentPage === Math.ceil(totalRows / rowsPerPage)
												? "disabled"
												: ""
										}`}>
										<button
											className='page-link rounded-circle mx-1 text-center'
											onClick={() =>
												currentPage < Math.ceil(totalRows / rowsPerPage) &&
												onPageChange?.(Math.ceil(totalRows / rowsPerPage))
											}
											aria-label='Last page'
											style={{
												width: "26px",
												height: "26px",
												padding: "0",
												lineHeight: "26px",
											}}>
											<i className='las la-angle-double-right'></i>
										</button>
									</li>
								</ul>
							</nav>
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default OrdersTable;
