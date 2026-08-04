"use client";
import { useState, useEffect } from "react";
import { View } from "lucide-react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import OrdersTable from "../../user_account_component/OrdersTable";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
const PurchaseHistory: React.FC<any> = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState([]);

  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL
          }/tickets?search=${encodeURIComponent(
            search,
          )}&page=${currentPage}&per_page=${rowsPerPage}`,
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
  }, [currentPage, rowsPerPage]);


  const columns = [
    { label: "#", key: "index", tdClassName: "text-center", thClassName: "text-center" },
    { label: "Subject", key: "subject" },
    { label: "Status", key: "status", tdClassName: "text-capitalize" },
    { label: "Priority", key: "priority" },
  ];

  const actions = [
    {
      icon: <View size={16} />,
      className: "bg-red-100 text-[#ff9900] p-2 rounded-full hover:bg-red-200 transition",
      onClick: (id: string) => router.push(`/user-account/support/${id}`),
      title: "View",
    }

  ];

  return (

    <div className="bg-white shadow rounded p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Support Tickets</h2>

        <button
          className="bg-[#ff9900] text-white text-sm px-4 py-2 rounded-md hover:bg-#ff9900 transition"
          onClick={() => router.push("/user-account/support/create")}
        >
          Create Support Ticket
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-3 w-full mb-2">
      </div>

      {loading ? (
        <SkeletonTheme baseColor="#e4e4e4" highlightColor="#f7f7f7">
          <div className="space-y-3">
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
          </div>
        </SkeletonTheme>
      ) : (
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
        />
      )}
    </div>

  );
};

export default PurchaseHistory;
