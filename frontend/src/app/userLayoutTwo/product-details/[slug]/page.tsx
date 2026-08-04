"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Header from "../../../../home_components/Header";
import Footer from "../../../../home_components/Footer";
import ProductDescription from "../../../../home_components/ProductDescription";
import ProductRating from "../../../../home_components/ProductRating";
import ShopCard from "../../../../home_components/ShopCard";
import ZoomImage from "../../../../home_components/ZoomImage";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { CheckCircle, Minus, Plus } from "lucide-react";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AvatarImage from "@/components/AvatarImage";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { toast } from "react-hot-toast";
import { checkQty } from "@/utils/checkQty";

const ProductDetailsPage = () => {
  const params = useParams();
  const slug = params.slug;

  const [product, setProduct] = useState<any>(null);
  const [categoryProduct, setCategoryProduct] = useState<any>(null);
  const [shop, setShop] = useState<any>(null);
  const [activeVariant, setActiveVariant] = useState<any>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [sellerId, setSellerId] = useState();
  const [stockQty, setStockQty] = useState();
  const [mainProduct, setMainProduct] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState();
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);

  const [oldPrice, setOldPrice] = useState(0);
  const [finalPrice, setFinalPrice] = useState();
  const [isFlashDealActive, setIsFlashDealActive] = useState(false);
  const [isDiscountActive, setIsDiscountActive] = useState(false);

  // ------------------ Fetch Product ------------------

  // product discount calculation 

  const isDiscountOrFlasDeal = (
    mainStart, // main discount start
    mainEnd,   // main discount end
    flashStart, // flash deal start
    flashEnd,   // flash deal end
    price,
    deal_discount,
    deal_discount_type,
    main_discount,
    main_discount_type
  ) => {
    const now = Math.floor(Date.now() / 1000);

    let finalPrice = price;
    let discountAmount = 0;

    setIsFlashDealActive(false);
    setIsDiscountActive(false);


    if (flashStart && flashEnd) {

      const flashStartTs = Math.floor(new Date(flashStart).getTime() / 1000);
      const flashEndTs = Math.floor(new Date(flashEnd).getTime() / 1000);

      if (now >= flashStartTs && now <= flashEndTs) {
        setIsFlashDealActive(true);
        if (deal_discount && deal_discount > 0) {
          if (deal_discount_type === "percent") {
            discountAmount = (price * deal_discount) / 100;
          } else {
            discountAmount = deal_discount; // flat
          }
        }
      }
    }

    if (!isFlashDealActive && mainStart && mainEnd) {
      const mainStartTs = Math.floor(new Date(mainStart).getTime() / 1000);
      const mainEndTs = Math.floor(new Date(mainEnd).getTime() / 1000);

      if (now >= mainStartTs && now <= mainEndTs) {
        setIsDiscountActive(true);
        if (main_discount && main_discount > 0) {
          if (main_discount_type === "percent") {
            discountAmount = (price * main_discount) / 100;
          } else {
            discountAmount = main_discount;
          }
        }
      }
    }

    finalPrice = price - discountAmount;
    if (finalPrice < 0) finalPrice = 0;

    setOldPrice(price);
    setFinalPrice(parseFloat(finalPrice.toFixed(2)));
    setDiscountAmount(parseFloat(discountAmount.toFixed(2)));
  };


  const updateQty = async () => {
    const newQty = qty + 1;
    const stock = await checkQty(newQty, activeVariant ? activeVariant.id : product.single_product_varinat_id);
    if (stock) {
      setQty(newQty);
    }
  };


  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-product-by-slug/${slug}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        const data = json.data;

        if (!data || !data.product) {
          setLoading(false);
          return;
        }

        const baseProduct = data.product;

        setSellerId(baseProduct.user_id);

        // photos
        const photosArray = baseProduct.photos
          ? Object.values(JSON.parse(baseProduct.photos))
          : [];

        // variant product stock
        if (baseProduct?.variant_product === 0) {
          const stock_qty = data?.items?.[0]?.stock?.stock ?? 0;
          setStockQty(stock_qty);
        }


        setMainProduct(baseProduct);

        const brandName = baseProduct.brand?.name || "Unknown";
        const brandImg = baseProduct.brand?.logo;


        let variants: any[] = [];
        if (baseProduct.variant_product === 1 && Array.isArray(data.items)) {
          variants = data.items.map((item: any) => {
            const skuParts = item.skuCode?.split("-") || [];
            const color = skuParts[0] || "";
            const size = skuParts[1] || "";

            return {
              id: item.id,
              label: `${color}-${size}`,
              color,
              size,
              price: item.price || 0,
              stock: item.stock?.stock || 0,
              images: [
                item.product_image
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.product_image}`
                  : "/placeholder.png",
              ],
            };
          });
        }

        const product_price = baseProduct.unit_price || variants[0]?.price || 0;

        const productData = {
          id: baseProduct.id,
          name: baseProduct.name,
          description: baseProduct.description || "",
          price: product_price,
          brand: brandName,
          weight: baseProduct.weight,
          brandImg: brandImg,
          shipping_type: baseProduct.shipping_type,
          single_product_varinat_id:
            baseProduct.variant_product === 0 ? data.items[0].id : "",
          rating: baseProduct.rating || 0,
          reviews: baseProduct.reviews || [],
          stock:
            baseProduct.current_stock ||
            variants.reduce((sum, v) => sum + v.stock, 0),
          deliveryDays: baseProduct.est_shipping_days || 3,
          photos: photosArray.map(
            (img: any) =>
              `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${img}`
          ),
          variants: variants.length
            ? [
              {
                id: 1,
                name: "Available Variants",
                options: variants,
              },
            ]
            : [],
        };


        const result = isDiscountOrFlasDeal(
          baseProduct?.discount_start_date,
          baseProduct?.discount_end_date,
          baseProduct?.flashDeal?.flash.start_date,
          baseProduct?.flashDeal?.flash.end_date,
          product_price,
          baseProduct?.flashDeal?.discount,
          baseProduct?.flashDeal?.discount_type,
          baseProduct?.discount,
          baseProduct?.discount_type
        );

        console.log("flashDeal:", baseProduct?.flashDeal);

        setProduct(productData);
        setCategoryProduct(json.category_product);
        setShop(baseProduct?.user?.shop || null);


        if (variants.length > 0) {
          setActiveImage(variants[0].images[0]);
        } else {
          setActiveImage(productData.photos[0]);
        }

      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch product:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [slug]);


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

  const handleVariantChange = (variantOption: any) => {

    setOldPrice(variantOption.price)
    isDiscountOrFlasDeal(
      mainProduct?.discount_start_date,
      mainProduct?.discount_end_date,
      mainProduct?.flashDeal?.flash.start_date,
      mainProduct?.flashDeal?.flash.end_date,
      variantOption.price,
      mainProduct.flashDeal?.discount,
      mainProduct.flashDeal?.discount_type,
      mainProduct.discount,
      mainProduct.discount_type
    );


    setStockQty(variantOption.stock);
    setActiveVariant(variantOption);
    setActiveImage(variantOption.images[0]);
  };


  const getItemFromCart = (product_id: number, variant_id?: number) => {
    const { items } = useCartStore.getState();
    return items.find(
      (item) =>
        item.product_id === product_id &&
        (variant_id === undefined || item.variant_id === variant_id)
    );
  };

  console.log('variantOption', isFlashDealActive, isDiscountActive, oldPrice)

  //  const addToCartHandler = (is_buy_now=false) => { 

  //   if(stockQty){
  //          const { addToCart } = useCartStore.getState();
  //         const cartItem = getItemFromCart(product.id, activeVariant?.id);

  //         const currentQtyInCart = cartItem ? cartItem.quantity : 0;

  //         if (currentQtyInCart + qty <= stockQty) {
  //           addToCart({
  //             seller_id: sellerId,
  //             product_id: product.id,
  //             variant_id: activeVariant?activeVariant.id : product.single_product_varinat_id,
  //             name: activeVariant?.item_name || product.name,

  //             price: finalPrice,
  //             quantity: qty,
  //             weight: product.weight,
  //             variant: activeVariant?.label,
  //             shipping_type: product.shipping_type,
  //             image: activeImage,
  //           });

  //           // console.log("After:", useCartStore.getState().items);
  //           toast.success("Product added to cart!");
  //           addToCartPopUp();
  //         } else {
  //           toast.error("This product is currently out of stock!");
  //           return;
  //         }

  //       console.log('is_buy_now',is_buy_now);
  //   }else{

  //  toast.error("Please select a variant before adding to cart!");
  //   }
  // };



  const addToCartHandler = (is_buy_now = false) => {
    if (!stockQty) {
      toast.error("Please select a variant before adding to cart!");
      return;
    }

    const { addToCart } = useCartStore.getState();
    const cartItem = getItemFromCart(product.id, activeVariant?.id);
    const currentQtyInCart = cartItem ? cartItem.quantity : 0;

    if (currentQtyInCart + qty <= stockQty) {
      addToCart({
        seller_id: sellerId,
        product_id: product.id,
        variant_id: activeVariant ? activeVariant.id : product.single_product_varinat_id,
        name: activeVariant?.item_name || product.name,
        price: finalPrice,
        quantity: qty,
        weight: product.weight,
        variant: activeVariant?.label,
        shipping_type: product.shipping_type,
        image: activeImage,
      });

      toast.success("Product added to cart!");

      if (is_buy_now) {
        // Redirect to checkout page
        window.location.href = "/checkout-tab";
        // Or if using Next.js router:
        // router.push("/checkout");
      } else {
        addToCartPopUp();
      }
    } else {
      toast.error("This product is currently out of stock!");
    }
  };

  console.log('finalPrice', finalPrice, discountAmount);

  const addToCartPopUp = () => {
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  }

  if (loading || !product) {
    return (
      <SkeletonTheme baseColor="#f3f4f6" highlightColor="#e5e7eb">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <section className="bg-white border-gray-200 shadow-md p-3 md:p-7 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

            <div className="col-span-12 md:col-span-4 flex flex-col items-center">
              <Skeleton height={350} width={350} />
              <div className="flex gap-3 mt-4">
                <Skeleton height={80} width={80} count={3} />
              </div>
            </div>


            <div className="col-span-12 md:col-span-6 space-y-4">
              <Skeleton height={30} width={`70%`} />
              <Skeleton height={20} width={`50%`} />
              <Skeleton height={100} />
              <Skeleton height={40} width={`50%`} />
              <Skeleton height={60} />
              <Skeleton height={40} count={3} />
              <Skeleton height={50} width={`80%`} />
              <Skeleton height={50} width={`80%`} />
            </div>


            <div className="col-span-12 md:col-span-2 space-y-4">
              <Skeleton height={200} />
              <Skeleton height={120} count={3} />
            </div>
          </section>
        </main>
        <Footer />
      </SkeletonTheme>
    );
  }


  return (
    <div className="min-h-screen bg-background font-amazon">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <section className="bg-white border-gray-200 shadow-md p-3 md:p-7 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

            {/* -------- Left: Image Gallery -------- */}
            <div className="col-span-12 md:col-span-4 flex flex-col items-center md:items-start">
              <ZoomImage src={activeImage} alt={product?.name} />

              <div className="relative w-full max-w-md mt-3">
                <Swiper
                  modules={[Navigation]}
                  spaceBetween={10}
                  slidesPerView={3}
                  navigation={{
                    prevEl: ".prev-btn",
                    nextEl: ".next-btn",
                  }}
                >
                  {(activeVariant?.images?.length
                    ? activeVariant.images
                    : product?.photos
                  ).map((img, idx) => (
                    <SwiperSlide key={idx} className="flex justify-center">
                      <button
                        onClick={() => setActiveImage(img)}
                        className={`w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${activeImage === img
                            ? "border-yellow-500 ring-2 ring-yellow-300"
                            : "border-transparent opacity-75 hover:opacity-100"
                          }`}
                      >
                        <img
                          src={img}
                          alt={`thumb-${idx}`}
                          className="object-cover w-full h-full"
                        />
                      </button>
                    </SwiperSlide>
                  ))}
                </Swiper>

                <button className="prev-btn absolute left-0 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 cursor-pointer z-10 text-lg font-bold">
                  ‹
                </button>
                <button className="next-btn absolute right-0 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 cursor-pointer z-10 text-lg font-bold">
                  ›
                </button>
              </div>
            </div>

            {/* -------- Right: Product Info -------- */}
            <div className="col-span-12 md:col-span-6 flex flex-col justify-start">
              <h1 className="text-3xl font-bold text-gray-900">{product?.name}</h1>

              <div className="flex items-center mt-1 text-xs">
                <div className="flex mr-1 text-gray-500 text-sm">
                  <span className="mr-1">{product?.rating}</span>
                  {renderStars(product?.rating)}
                </div>
                <span className="text-text-secondary">
                  ({(product.reviews?.length) || 0} Reviews)
                </span>
              </div>

              <hr className="border-t border-gray-300 my-2" />

              {/* Brand Info */}
              <div className="flex items-center space-x-4 mt-2">

                <AvatarImage
                  src={
                    product.brandImg
                      ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.brandImg}`
                      : "/assets/img/placeholder.jpg"
                  }
                  fallbackSrc='/assets/img/placeholder.jpg'
                  width={50}
                  height={50}
                  alt={product.brand}
                  className='w-20 h-20 object-cover rounded-lg'
                />


                <div>
                  <p className="text-gray-600 text-sm">Brand</p>
                  <p className="font-semibold text-gray-600">{product.brand}</p>

                </div>
              </div>

              <div className="mt-5">
                <p className="text-gray-700 mb-1">Price</p>

                {isDiscountActive || isFlashDealActive ? (

                  <div className="flex items-baseline gap-3">
                    {/* Final (Discounted) Price */}
                    <p className="text-4xl font-bold text-yellow-500">
                      ৳{finalPrice?.toFixed(2)}
                      <span className="text-base font-normal text-gray-500 ml-1">/ Pc</span>
                    </p>

                    {/* Old (Original) Price */}
                    <p className="text-lg font-medium text-gray-400 line-through">
                      ৳{oldPrice?.toFixed(2)}
                    </p>
                  </div>
                ) : (

                  <p className="text-4xl font-bold text-yellow-500">
                    ৳{oldPrice?.toFixed(2)}
                    <span className="text-base font-normal text-gray-500 ml-1">/ Pc</span>
                  </p>
                )}

                {/* Optional: “You Save” line */}
                {(isDiscountActive || isFlashDealActive) && (
                  <p className="text-sm text-green-600 mt-1 font-medium">
                    You save ৳{(oldPrice - finalPrice).toFixed(2)}!
                  </p>
                )}
              </div>



              {/* Stock & Delivery */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-5">
                <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-400 rounded-xl px-5 py-3">
                  <CheckCircle className="text-green-500 w-5 h-5" />
                  <span className="text-gray-700 text-sm font-medium">
                    {(activeVariant?.stock || product.stock) > 0
                      ? "In Stock"
                      : "Out of Stock"}
                  </span>
                </div>
                <div className="bg-gray-100 border border-gray-300 rounded-lg px-5 py-3 text-center">
                  <p className="text-gray-500 text-sm">Estimated delivery time</p>
                  <p className="text-gray-700 font-medium">
                    {product.deliveryDays} day
                    {product.deliveryDays > 1 ? "s" : ""}
                  </p>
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

                    <div className="flex items-center justify-center gap-4 mb-4">
                      <img
                        src={activeImage}
                        alt={slug}
                        className="w-20 h-20 rounded-md border"
                      />
                      <div className="text-left">
                        <h4 className="font-semibold text-gray-800">{slug}</h4>
                        {/* <p className="text-gray-500 line-through">${product.oldPrice}</p> */}
                        <p className="text-red-500 font-bold">৳{finalPrice * qty}</p>
                        <p className="text-gray-600 text-sm">QTY: {qty}</p>
                      </div>
                    </div>

                    <div className="flex justify-center gap-3">
                      <Link href="/"
                        className="px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition"
                      >
                        Continue Shopping
                      </Link>
                      <Link href="/checkout-tab" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition">
                        Proceed to Checkout
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Variant Selection */}
              {product.variants.length > 0 && (
                <div className="mt-6">
                  {product.variants.map((variant: any) => (
                    <div key={variant.id} className="mb-4">
                      <p className="font-semibold text-gray-700 mb-2">{variant.name}</p>
                      <div className="flex gap-3 flex-wrap">
                        {variant.options.map((option: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => handleVariantChange(option)}
                            className={`px-4 py-2 border rounded-lg font-medium transition-all  ${activeVariant?.label === option.label
                                ? "bg-[#ff9900] text-white shadow-md"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                              }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity */}
              <div className="mt-5">
                <p className="text-gray-700 mb-2 font-medium">Quantity</p>
                <div className="flex items-center border border-gray-300 rounded-lg w-fit">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-2 hover:bg-gray-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 font-semibold">{qty}</span>
                  <button
                    onClick={() => { updateQty() }}
                    className="p-2 hover:bg-gray-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Total Price */}
              <p className="mt-5 text-xl font-semibold text-yellow-600">
                Total Price: ৳{" "}
                {(finalPrice * qty).toFixed(2)}
              </p>

              {/* Buy/Add to Cart */}
              <div className="mt-5 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => addToCartHandler(true)}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-lg py-3 rounded-lg shadow transition"
                >
                  Buy Now
                </button>
                <button
                  onClick={() => addToCartHandler(false)}
                  className="flex-1 bg-black hover:bg-gray-800 text-white font-semibold text-lg py-3 rounded-lg shadow transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>

            {/* -------- Sidebar -------- */}
            <div className="col-span-12 md:col-span-2 flex flex-col justify-start">
              <ShopCard shop={shop} />
              <p className="mt-3">Related Products</p>
              {categoryProduct.map((cat_item, idx) => {
                const lowestPrice = Math.min(...cat_item.items.map(item => item.price));

                return (
                  <Link href={`/product-details/${cat_item.product.slug}`}>

                    <div
                      key={idx}
                      className="flex items-center max-w-sm bg-white rounded-lg shadow-sm overflow-hidden mt-2"
                    >
                      <AvatarImage
                        src={
                          cat_item.product?.thumbnail_img
                            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${cat_item.product?.thumbnail_img}`
                            : "/assets/img/placeholder.jpg"
                        }
                        fallbackSrc='/assets/img/placeholder.jpg'
                        width={50}
                        height={50}
                        alt={cat_item.name}
                        className='w-20 h-20 object-cover'
                      />

                      <div className="p-1">
                        <h3 className="text-gray-700 text-sm font-medium overflow-hidden text-ellipsis whitespace-nowrap">
                          {cat_item.name}
                        </h3>
                        <p className="text-sm font-semibold text-gray-900">
                          ৳{lowestPrice}
                        </p>
                      </div>
                    </div>
                  </Link>

                );
              })}

            </div>
          </div>

          <ProductDescription description={product.description} isOpen={true} />
          <ProductRating product={product} />

        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetailsPage;
