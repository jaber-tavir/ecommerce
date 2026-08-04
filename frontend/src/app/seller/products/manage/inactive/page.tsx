// src/app/admin/dashboard/page.tsx
"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Swal from "sweetalert2";
import SwitchToggle from "@/components/SwitchToggle";
import { toast } from "react-toastify";

export default function Home() {
  const [products, setProduct] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };


  // Toggle product status
  const toggleProductStatus = async (productId: number, statusField: string) => {

    const result = await Swal.fire({
          title: "Are you sure?",
          text: "Please confirm to continue",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Yes, Change it!",
          cancelButtonText: "Cancel",
        });
         if (result.isConfirmed) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/change-product-status`,
        {
          method: "POST",
          body: JSON.stringify({
            id: productId,
            status: statusField,
          }),
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Something went wrong");
        return;
      }

      toast.success("Data updated successfully");
      setReload((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to toggle product status:", err);
      alert("Network error");
    }
  }
  };

  // Search + Pagination fetch
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products/seller/inactive?search=${encodeURIComponent(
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

        const transformed = json?.data.map((d: any, i: number) => {
          const index = (currentPage - 1) * rowsPerPage + i + 1;
          let product = d.product;
          if (product.variant_product === 0) {
            return {
              index,
              id: d.id,
                name: (
                <div className="row">
                  <div className="col-auto">
                     <AvatarImage
                    src={
                      product.thumbnail_img
                        ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
                        : "/assets/img/placeholder.jpg"
                    }
                    fallbackSrc="/assets/img/placeholder.jpg"
                    width={50}
                    height={50}
                    alt={product.name}
                    className="rounded-full"
                  />
                  </div>
                     <div className="col">
                  <span>{product.name}</span>
                  </div>
                 

                </div>
              ),
              info: (
                <>
                  <strong>Num of Sale:</strong> {product.num_of_sale} Times <br />
                  <strong>Rating:</strong> {product.rating}
                </>
              ),
              total_stock: d?.items?.[0]?.stock?.stock || 0,
              todays_deal: (
                <SwitchToggle
                  label=""
                  name="todays_deal"
                  value={product.todays_deal}
                  onChange={() => toggleProductStatus(d.id, "todays_deal")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
              published: (
                <SwitchToggle
                  label=""
                  name="published"
                  value={product.published}
                  onChange={() => toggleProductStatus(d.id, "published")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
              featured: (
                <SwitchToggle
                  label=""
                  name="featured"
                  value={product.featured}
                  onChange={() => toggleProductStatus(d.id, "featured")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
            };
          } else {
            const stockStrings = d.items
              .map((item: any) => `${item?.skuCode} - ${item?.stock?.stock}`)
              .join("<br>");

            return {
              index,
              id: d.id,
               name: (
                <div className="row">
                  <div className="col-auto">
                     <AvatarImage
                    src={
                      product.thumbnail_img
                        ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
                        : "/assets/img/placeholder.jpg"
                    }
                    fallbackSrc="/assets/img/placeholder.jpg"
                    width={50}
                    height={50}
                    alt={product.name}
                    className="rounded-full"
                  />
                  </div>
                     <div className="col">
                  <span>{product.name}</span>
                  </div>
                 

                </div>
              ),
              info: (
                <>
                  <strong>Num of Sale:</strong> {product.num_of_sale} Times <br />
                  <strong>Rating:</strong> {product.rating}
                </>
              ),
              total_stock: stockStrings,
              added_by: product.user?.name,
              todays_deal: (
                <SwitchToggle
                  label=""
                  name="todays_deal"
                  value={product.todays_deal}
                  onChange={() => toggleProductStatus(d.id, "todays_deal")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
              published: (
                <SwitchToggle
                  label=""
                  name="published"
                  value={product.published}
                  onChange={() => toggleProductStatus(d.id, "published")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
              featured: (
                <SwitchToggle
                  label=""
                  name="featured"
                  value={product.featured}
                  onChange={() => toggleProductStatus(d.id, "featured")}
                  labelCol={12}
                  inputCol={12}
                />
              ),
            };
          }
        });

        setProduct(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch products:", err);
        }
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, currentPage, rowsPerPage, reload]);

  // Delete handler
  const handleDelete = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
          },
        );

        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);

        toast.success("Product deleted successfully");
        setReload((prev) => prev + 1);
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
    { label: "Name", key: "name" },
    // { label: "Info", key: "info" },
    { label: "Total Stock", key: "total_stock" },
    { label: "Todays Deal", key: "todays_deal" },
    { label: "Published", key: "published" },
    { label: "Featured", key: "featured" },
  ];

  const actions = [
     {
      icon: "las la-edit",
      className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
      onClick: (id: string) => router.push(`/seller/products/manage/${id}/edit`),
      title: "Edit",
    },,
    {
      icon: "las la-trash",
      className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
      onClick: (id: string) => handleDelete(id),
      title: "Delete",
    },
  ];

  return (
    <>
 
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header row gutters-5">
              <div className="col text-center text-md-left">
                <h5 className="mb-md-0 h6">Inactive Product List</h5>
              </div>
              <div className="col-md-4">
                <form className="" id="sort_brands" action="" method="GET">
                  <div className="input-group input-group-sm">
                    <input
                      type="text"
                      className="form-control"
                      id="search"
                      name="search"
                      value={search}
                      onChange={handleInputChange}
                      placeholder="Search"
                    />
                  </div>
                </form>
              </div>
            </div>
            <div className="card-body">
              <OrdersTable
                loading={loading}
                columns={columns}
                data={products}
                actions={actions}
                currentPage={currentPage}
                rowsPerPage={rowsPerPage}
                totalRows={totalRows}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={setRowsPerPage}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
