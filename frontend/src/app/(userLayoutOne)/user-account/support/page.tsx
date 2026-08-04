"use client";
import { useState, useEffect } from "react";
import { View, Plus, Search, Filter } from "lucide-react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import OrdersTable from "../../components/ui/OrdersTable";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { useTheme } from "../../hooks/useTheme";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useIsDark } from "../../hooks/useIsDark";

const SupportTickets: React.FC<any> = () => {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const router = useRouter();

  // Theme variables
  const containerBg = darkMode 
    ? "bg-gray-800/50 border-gray-700" 
    : "bg-white border-gray-200";
  
  const textPrimary = darkMode 
    ? "text-white" 
    : "text-gray-900";
  
  const textSecondary = darkMode 
    ? "text-gray-300" 
    : "text-gray-600";
  
  const borderColor = darkMode 
    ? "border-gray-700" 
    : "border-gray-300";
  
  const inputBg = darkMode 
    ? "bg-gray-700 border-gray-600" 
    : "bg-gray-100 border-gray-300";
  
  const inputText = darkMode 
    ? "text-white placeholder-gray-400" 
    : "text-gray-900 placeholder-gray-500";
  
  const primaryButton = darkMode 
    ? "bg-cyan-600 hover:bg-cyan-500 text-white" 
    : "bg-cyan-600 hover:bg-cyan-500 text-white";
  
  const secondaryButton = darkMode 
    ? "bg-gray-700 hover:bg-gray-600 text-gray-200" 
    : "bg-gray-200 hover:bg-gray-300 text-gray-700";

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        let url = `${process.env.NEXT_PUBLIC_API_URL}/tickets?page=${currentPage}&per_page=${rowsPerPage}`;
        
        if (search) {
          url += `&search=${encodeURIComponent(search)}`;
        }
        if (statusFilter) {
          url += `&status=${statusFilter}`;
        }
        if (priorityFilter) {
          url += `&priority=${priorityFilter}`;
        }

        const res = await fetch(
          url,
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

        const transformed = json.data.map((d: any, i: number) => ({
          index: (currentPage - 1) * rowsPerPage + i + 1,
          id: d.id,
          subject: d.subject,
          priority: d.priority,
          status: d.status,
        }));

        setOrderData(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [currentPage, rowsPerPage, search, statusFilter, priorityFilter]);

  const columns = [
    { 
      label: "#", 
      key: "index", 
      tdClassName: "text-center", 
      thClassName: "text-center" 
    },
    { 
      label: "Subject", 
      key: "subject",
      tdClassName: darkMode ? "text-gray-200" : "text-gray-800"
    },
    { 
      label: "Status", 
      key: "status",
      tdClassName: (row: any) => {
        const status = row.status?.toLowerCase();
        if (status === 'open') return "text-green-600 font-semibold";
        if (status === 'closed') return "text-red-600 font-semibold";
        if (status === 'pending') return "text-yellow-600 font-semibold";
        if (status === 'in_progress') return "text-blue-600 font-semibold";
        return darkMode ? "text-gray-300" : "text-gray-700";
      }
    },
    { 
      label: "Priority", 
      key: "priority",
      tdClassName: (row: any) => {
        const priority = row.priority?.toLowerCase();
        if (priority === 'high') return "text-red-600 font-semibold";
        if (priority === 'medium') return "text-yellow-600 font-semibold";
        if (priority === 'low') return "text-green-600 font-semibold";
        return darkMode ? "text-gray-300" : "text-gray-700";
      }
    },
  ];

  const actions = [
    {
      icon: <View size={16} />,
      className: darkMode 
        ? "bg-gray-700 text-cyan-600 p-2 rounded-full hover:bg-gray-600 transition"
        : "bg-gray-100 text-cyan-600 p-2 rounded-full hover:bg-gray-200 transition",
      onClick: (id: string) => router.push(`/user-account/support/${id}`),
      title: "View Ticket",
    }
  ];

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
  };

  return (
    <div className={`shadow rounded-xl p-4 md:p-6 ${containerBg} border ${borderColor}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className={`text-xl md:text-2xl font-bold ${textPrimary}`}>
            Support Tickets
          </h2>
          {/* <p className={`text-sm ${textSecondary} mt-1`}>
            Manage and track your support requests
          </p> */}
        </div>

        <button
          className={`flex items-center gap-2 ${primaryButton} text-sm px-4 py-2.5 rounded-lg hover:shadow-lg transition-all duration-200 font-medium`}
          onClick={() => router.push("/user-account/support/create")}
        >
          <Plus size={16} />
          Create Ticket
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        {/* <div className="relative">
          <Search className={`absolute top-1/2 left-3 transform -translate-y-1/2 w-5 h-5 ${textSecondary}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets by subject..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-lg ${inputBg} border ${inputText} focus:outline-none focus:ring-2 ${darkMode ? 'focus:ring-[#ff9900]' : 'focus:ring-[#ff9900]'} transition-all duration-200`}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 transform -translate-y-1/2 p-1"
            >
              <span className="text-gray-400">×</span>
            </button>
          )}
        </div> */}

        {/* Filter Toggle for Mobile */}
        {/* <div className="md:hidden">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 w-full justify-center py-2.5 rounded-lg ${secondaryButton} transition-colors`}
          >
            <Filter size={16} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div> */}

        {/* Filters */}
        {/* <div className={`${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
       
            <div>
              <label className={`block text-sm font-medium ${textSecondary} mb-2`}>
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`w-full p-2.5 rounded-lg ${inputBg} border ${inputText} focus:outline-none focus:ring-2 ${darkMode ? 'focus:ring-[#ff9900]' : 'focus:ring-[#ff9900]'} transition-all duration-200`}
              >
                <option value="">All Status</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>

            
            <div>
              <label className={`block text-sm font-medium ${textSecondary} mb-2`}>
                Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className={`w-full p-2.5 rounded-lg ${inputBg} border ${inputText} focus:outline-none focus:ring-2 ${darkMode ? 'focus:ring-[#ff9900]' : 'focus:ring-[#ff9900]'} transition-all duration-200`}
              >
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

         
            <div className="flex items-end gap-3">
              {(search || statusFilter || priorityFilter) && (
                <button
                  onClick={clearFilters}
                  className={`flex-1 py-2.5 rounded-lg ${secondaryButton} transition-colors font-medium text-sm`}
                >
                  Clear Filters
                </button>
              )}
              <button
                onClick={() => {
                  setCurrentPage(1);
                  setShowFilters(false);
                }}
                className={`flex-1 py-2.5 rounded-lg ${primaryButton} transition-colors font-medium text-sm`}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div> */}

        {/* Active Filters Info */}
        {/* {(search || statusFilter || priorityFilter) && (
          <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800/30' : 'bg-gray-50'} border ${borderColor}`}>
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {search && (
                  <span className={`text-xs px-2 py-1 rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                    Search: "{search}"
                  </span>
                )}
                {statusFilter && (
                  <span className={`text-xs px-2 py-1 rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                    Status: {statusFilter}
                  </span>
                )}
                {priorityFilter && (
                  <span className={`text-xs px-2 py-1 rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                    Priority: {priorityFilter}
                  </span>
                )}
              </div>
              <button
                onClick={clearFilters}
                className={`text-xs ${darkMode ? 'text-[#ff9900] hover:text-[#e68a00]' : 'text-[#ff9900] hover:text-[#e68a00]'} transition-colors`}
              >
                Clear all
              </button>
            </div>
          </div>
        )} */}
      </div>

      {/* Results Summary */}
      {/* {!loading && (
        <div className={`mb-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800/30' : 'bg-gray-50'} border ${borderColor}`}>
          <div className="flex items-center justify-between">
            <p className={`text-sm ${textSecondary}`}>
              Showing <span className="font-semibold">{orderData.length}</span> of{" "}
              <span className="font-semibold">{totalRows}</span> tickets
            </p>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${textSecondary}`}>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className={`text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded px-2 py-1 focus:outline-none focus:ring-1 ${darkMode ? 'focus:ring-[#ff9900]' : 'focus:ring-[#ff9900]'}`}
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>
        </div>
      )} */}

      {/* Loading State */}
      {loading ? (
        <SkeletonTheme baseColor={darkMode ? "#374151" : "#e4e4e4"} highlightColor={darkMode ? "#4b5563" : "#f7f7f7"}>
          <div className="space-y-3">
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
          </div>
        </SkeletonTheme>
      ) : (
        <>
          {/* Table */}
          {orderData.length > 0 ? (
            <OrdersTable
              loading={loading}
              columns={columns}
              data={orderData}
              actions={actions}
              currentPage={currentPage}
              rowsPerPage={rowsPerPage}
              totalRows={totalRows}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
              darkMode={darkMode}
            />
          ) : (
            /* Empty State */
            <div className={`min-h-[300px] flex flex-col items-center justify-center p-8 ${darkMode ? 'bg-gray-800/30' : 'bg-gray-50'} rounded-xl border ${borderColor}`}>
              <div className={`w-16 h-16 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} flex items-center justify-center mb-4`}>
                <Search className={`w-8 h-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              </div>
              <h3 className={`text-lg font-semibold ${textPrimary} mb-2`}>
                No tickets found
              </h3>
              <p className={`text-sm ${textSecondary} text-center max-w-md mb-4`}>
                {search || statusFilter || priorityFilter 
                  ? "Try changing your filters or search term"
                  : "You haven't created any support tickets yet"}
              </p>
              {(search || statusFilter || priorityFilter) && (
                <button
                  onClick={clearFilters}
                  className={`px-4 py-2 rounded-lg ${secondaryButton} ${textPrimary} transition-colors`}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </>
      )}

  
    </div>
  );
};

export default SupportTickets;