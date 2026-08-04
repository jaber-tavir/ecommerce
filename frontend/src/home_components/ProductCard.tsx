import React, { useState, useEffect } from "react";
import Link from "next/link";
import AvatarImage from "@/components/AvatarImage";
import { useCartStore } from "@/store/cartStore";
import { toast } from "react-hot-toast";
import { deleteCookie, getCookie } from "cookies-next";
import Swal from "sweetalert2";

const ProductCard = ({ sold, pct, product, price = 0, showReviews = true,showDeleteButton=false }) => {
  const { addToWishlist } = useCartStore();
  const [userData, setUserData] = useState();
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const handleAddToCart = (pro) => {


    // setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };


  useEffect(() => {
    const login_user = getCookie("loginUser");

    let parsedUser = null;
    try {
      parsedUser = login_user ? JSON.parse(login_user) : null;
    } catch (e) {
      parsedUser = null;
    }

    setUserData(parsedUser || null);

  }, []);

    const handleRemoveFromWishlist = async (id: any) => {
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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlists/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });

        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);

        setTimeout(() => {
          window.location.reload();
        }, 500);

      } catch {
        toast.error("Something went wrong");
      } finally {
        setLoading(false);
      }
    }
  };



  const handleAddToWishlist = async (pro, p_price) => {

  if (!userData) {
    toast.error("Please login first");
    return;
  }

  const controller = new AbortController();
  setLoading(true);

  try {
    const payload = {
      product_id: pro?.main_product_id || 1,
    };

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getCookie("token")}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const json = await res.json();

    if (!res.ok) {
      toast.error(json.message || `Error ${res.status}`);
      return;
    }
    toast.success(json.message || "Added to wishlist");
  } catch (err) {
    if (err.name !== "AbortError") {
      toast.error("Failed to add to wishlist");
      console.error(err);
    }
  } finally {
    setLoading(false);
  }
};

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="text-warning">★</span>);
    }
    const remainingStars = 5 - fullStars;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<span key={`empty-${i}`} className="text-border">★</span>);
    }
    return stars;
  };

  return (
    <section className="relative py-3">
      <div className="bg-surface rounded-xl overflow-hidden border border-border group relative transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <Link href={`/product-details/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
          <div className="relative aspect-square w-full overflow-hidden p-3 bg-background">

            <AvatarImage
              src={
                product.thumbnail_img
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
                  : "/assets/img/placeholder.jpg"
              }
              fallbackSrc='/assets/img/placeholder.jpg'
              width={50}
              height={50}
              alt={product.name}
              className='w-full h-full object-contain group-hover:scale-105 transition-transform duration-300'
            />

          </div>

          {/* Body */}
          <div className="p-3">
            <h3
              className="text-sm font-semibold text-text-primary line-clamp-3 xmin-h-[3.75rem]"
              title={product.name}
            >
              {product.name}
            </h3>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-lg font-bold text-text-primary">
                ৳{price}
              </p>

              {product.originalPrice && (
                <p className="text-sm text-text-secondary line-through">
                  {product.originalPrice}
                </p>
              )}

            </div>

            {showReviews && (
              <div className="flex items-center mt-1 text-xs py-1">
                <div className="flex mr-1">{renderStars(product?.rating)}</div>

                <span className="text-text-secondary"> ({(product.reviews?.length) || 0} Reviews)</span>
              </div>
            )}
          </div>
        </Link>


        <div className="absolute bottom-8 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* 🛒 Add to Cart */}
          <Link href={`/product-details/${product.slug}`}
            className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors"
            title="Add to Cart"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </Link>

             
           {!showDeleteButton && (
          <button
            onClick={() => handleAddToWishlist(product, price)}
            type="button"
            className="w-9 h-9 bg-[#ff9900] text-[#ffffff] border border-gray-300 rounded-full flex items-center justify-center  hover:text-red-500 transition-colors"
            title="Add to Wishlist"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 6 
      4 4 6.5 4c1.74 0 3.41 1.01 4.22 2.64C11.09 5.01 
      12.76 4 14.5 4 17 4 19 6 19 8.5c0 
      3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>

           )}

             {showDeleteButton && (
          <button
  onClick={() => handleRemoveFromWishlist(product.id)} // call your delete function
  type="button"
  className="w-9 h-9 bg-red-500 text-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
  title="Remove from Wishlist"
>
  <svg
  xmlns="http://www.w3.org/2000/svg"
  className="h-5 w-5"
  fill="currentColor"  
  viewBox="0 0 24 24"
>
  <path d="M3 6h18v2H3V6zm2 3h14l-1 12H6L5 9zm3-3v-2h4v2H8z" />
</svg>
    
</button>

           )}
          

        </div>

      </div>


      {showPopup && (
        <div className="fixed inset-0  flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6 text-center relative">
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>

            <p className="text-green-600 font-medium mb-3">
              Successfully added to your cart.
            </p>

            <div className="flex items-center justify-left gap-4 mb-4">

              <AvatarImage
                src={
                  product.thumbnail_img
                    ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
                    : "/assets/img/placeholder.jpg"
                }
                fallbackSrc='/assets/img/placeholder.jpg'
                width={50}
                height={50}
                alt={product.name}
                className='w-20 h-20 rounded-md border'
              />
              <div className="text-left">
                <h4 className="font-semibold text-gray-800">{product.name}</h4>

                <p className="text-red-500 font-bold">${product.price}</p>
                <p className="text-gray-600 text-sm">QTY: 1</p>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowPopup(false)}
                className="px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition"
              >
                Continue Shopping
              </button>
              <Link href="/checkout-tab" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProductCard;
