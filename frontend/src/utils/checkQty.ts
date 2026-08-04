import { toast } from "react-hot-toast";

export async function checkQty(qty: number, variant_id: number | string) {
  try {
    console.log('qty, variant_id',qty,variant_id)
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/check-qty`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qty, variant_id }),
    });

    const data = await res.json();
    const stock = data?.data?.stock?.stock || 0;

    if (!res.ok) throw new Error(data.error || "Something went wrong");

    if (qty > stock) {
      toast.error("Insufficient stock available");
      return false;
    }else{
        return true;
    }

    return stock;
  } catch (err: any) {
    toast.error(err.message || "Request failed");
    return null;
  }
}
