import { create } from "zustand";
import { getCookie } from "cookies-next";

interface WishlistState {
	ids: Set<number>;
	fetched: boolean;

	fetchWishlist: () => Promise<void>;

	addToWishlist: (productId: number) => Promise<string>;

	removeFromWishlist: (productId: number) => Promise<string>;

	reset: () => void;
}

const API = process.env.NEXT_PUBLIC_API_URL;

let _fetchPromise: Promise<void> | null = null;

export const useWishlistStore = create<WishlistState>((set, get) => ({
	ids: new Set(),
	fetched: false,

	fetchWishlist: () => {
		if (get().fetched) return Promise.resolve();
		if (_fetchPromise) return _fetchPromise;

		const token = getCookie("token");
		if (!token) return Promise.resolve();

		_fetchPromise = (async () => {
			try {
				const res = await fetch(`${API}/wishlists`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				if (!res.ok) return;
				const data = await res.json();
				const list: any[] = Array.isArray(data)
					? data
					: (data.data ?? data.wishlists ?? []);
				set({
					ids: new Set(list.map((w: any) => Number(w.product_id))),
					fetched: true,
				});
			} catch {
			} finally {
				_fetchPromise = null;
			}
		})();

		return _fetchPromise;
	},

	addToWishlist: async (productId) => {
		set((s) => ({ ids: new Set([...s.ids, productId]) }));
		const token = getCookie("token");
		try {
			const res = await fetch(`${API}/wishlists`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ product_id: productId }),
			});
			const json = await res.json();
			if (!res.ok) {
				// Roll back
				set((s) => {
					const next = new Set(s.ids);
					next.delete(productId);
					return { ids: next };
				});
				return json.message ?? `Error ${res.status}`;
			}
			return json.message ?? "Added to wishlist";
		} catch {
			set((s) => {
				const next = new Set(s.ids);
				next.delete(productId);
				return { ids: next };
			});
			return "Failed to add to wishlist";
		}
	},

	removeFromWishlist: async (productId) => {
		set((s) => {
			const next = new Set(s.ids);
			next.delete(productId);
			return { ids: next };
		});
		const token = getCookie("token");
		try {
			const res = await fetch(`${API}/wishlists/${productId}`, {
				method: "DELETE",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
			});
			const json = await res.json();
			if (!res.ok) {
				// Roll back
				set((s) => ({ ids: new Set([...s.ids, productId]) }));
				return json.message ?? `Error ${res.status}`;
			}
			return json.message ?? "Removed from wishlist";
		} catch {
			set((s) => ({ ids: new Set([...s.ids, productId]) }));
			return "Failed to remove from wishlist";
		}
	},

	reset: () => {
		_fetchPromise = null;
		set({ ids: new Set(), fetched: false });
	},
}));
