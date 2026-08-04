import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "react-hot-toast";

interface WishlistItem {
  product_id: number;
  name: string;
  price: number;
  image?: string;
  slug?: string;
}

interface CheckoutData {
  email: string;
  phone: string;
  address: string;
  first_name: string;
  last_name: string;
  division_id: string;
  district_id: string;
  upazilla_id: string;
  union_id: string;
  division: string;
  district: string;
  upazilla: string;
  union: string;
  note: string;
}

interface CartItem {
  seller_id: number;
  product_id: number;
  variant_id?: number;
  name: string;
  brand_name: string;
  price: number;
  weight: number;
  quantity: number;
  variant?: string;
  shipping_type?: string;
  image?: string;
}

interface CartState {
  items: CartItem[];
  addToCart: (item: CartItem) => string;
  wishLists: WishlistItem[];
  addToWishlist: (wishList: WishlistItem) => string;
  removeFromWishlist: (product_id: number) => void;
  removeFromCart: (product_id: number, variant_id?: number) => void;
  updateQuantity: (product_id: number, quantity: number, variant_id?: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
  totalUniqueProducts: () => number;

  paymentType: string;
  setPaymentType: (type: string) => void;
  
   authToken: string;
  setAuthToken: (type: string) => void;

  shippingCost: number;
  setShippingCost: (amount: number) => void;

  couponId: number;
  setCouponId: (id: number) => void;

  couponDiscount: number;
  setCouponDiscount: (amount: number) => void;
  deleteCouponDiscount: () => void;

   deleteCouponId: () => void;

  checkoutData: CheckoutData | null;
  setCheckoutData: (data: CheckoutData) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      wishLists: [],

      addToCart: (item) => {
        const items = [...get().items];
        const index = items.findIndex(
          (i) => i.product_id === item.product_id && i.variant_id === item.variant_id
        );

        let message = "";
        if (index > -1) {
          items[index].quantity += item.quantity;
          message = "Quantity updated in cart";
        } else {
          items.push(item);
          message = "Added to cart";
        }
        set({ items });
        return message;
      },

      removeFromCart: (product_id, variant_id) => {
        set({
          items: get().items.filter(
            (i) => !(i.product_id === product_id && i.variant_id === variant_id)
          ),
        });
         set({ couponDiscount: 0 });
         set({ couponId: null });
        toast.success("Product deleted from cart");
      },

      updateQuantity: (product_id, quantity, variant_id) => {
        const items = get().items.map((i) =>
          i.product_id === product_id && i.variant_id === variant_id
            ? { ...i, quantity }
            : i
        );
        set({ items });
      },

      clearCart: () => set({ items: [] }),

      totalItems: () =>
        get().items.reduce((acc, item) => acc + item.quantity, 0),

      totalUniqueProducts: () => get().items.length,

      totalPrice: () =>
        get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),

      addToWishlist: (wishItem) => {
        const wishLists = [...get().wishLists];
        const exists = wishLists.find((i) => i.product_id === wishItem.product_id);

        let message = "";
        if (exists) {
          toast.error("Already in wishlist");
        } else {
          wishLists.push(wishItem);
          toast.success("Added to wishlist");
        }
        set({ wishLists });
        return message;
      },

      removeFromWishlist: (product_id) => {
        const newWishlist = get().wishLists.filter(
          (item) => item.product_id !== product_id
        );
        set({ wishLists: newWishlist });
        toast.success("Removed from wishlist");
      },

      authToken: "",
      setAuthToken: (token) => set({ authToken: token }),

      paymentType: "cash_on_delivery",
      setPaymentType: (type) => set({ paymentType: type }),

      shippingCost: 0,
      setShippingCost: (amount) => set({ shippingCost: amount }),

      couponId: null as number | null,
      setCouponId: (id: number | null) => set({ couponId: id }),
       
       deleteCouponId: () => {
        set({ couponId: null });
        // toast.success("Coupon removed");
      },

      couponDiscount: 0,
      setCouponDiscount: (amount) => set({ couponDiscount: amount }),

      deleteCouponDiscount: () => {
        set({ couponDiscount: 0 });
        // toast.success("Coupon removed");
      },

      checkoutData: null,
      setCheckoutData: (data) => set({ checkoutData: data }),
    }),
    {
      name: "cart-storage",
      getStorage: () => localStorage,
    }
  )
);
