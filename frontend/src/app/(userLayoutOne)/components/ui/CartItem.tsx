import { Trash2 } from 'lucide-react';
import React from 'react'
import AvatarImage from "../../../../components/AvatarImage";

function CartItem({ item, darkMode, updateQty, removeFromCart }) {
    const borderColor = darkMode ? "border-gray-700" : "border-gray-300";
    const cardBg = darkMode ? "bg-[#1a2a32]" : "bg-gray-50";
    const textColor = darkMode ? "text-white" : "text-gray-900";
    const textMuted = darkMode ? "text-gray-300" : "text-gray-600";
    // console.log(item);
    

    return (
        <div className={`border-b ${borderColor} p-4 ${cardBg}`}>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex-shrink-0 flex items-center gap-4 flex-1">
                    <div className="bg-white rounded-lg p-2 border border-gray-300">

                        <AvatarImage
                            src={
                                item?.image
                                    ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.image}`
                                    : "/assets/img/placeholder.jpg"
                            }
                            fallbackSrc="/assets/img/placeholder.jpg"
                            alt={item.name}
                            className="w-20 h-20 md:w-24 md:h-24 object-contain"
                        />
                        
                    </div>

                    <div className="flex-1">
                        <h3 className={`font-semibold text-lg line-clamp-1 ${textColor}`}>
                            {item.name}
                        </h3>
                        <p className={`text-sm ${textMuted}`}>Brand: {item.brand_name}</p>
                        <p className={`text-sm ${textMuted}`}>Variant: {item.variant.replace(/-+$/, '')}</p>
                    </div>
                </div>

                <div className="flex-1 flex items-center justify-between">
                    <div className="flex border border-[#07B6CD] rounded">
                        <button className="px-4 py-2" onClick={() => updateQty(item.product_id, item.variant_id, -1)}>
                            -
                        </button>
                        <div className="px-4 py-2">{item.quantity}</div>
                        <button className="px-4 py-2" onClick={() => updateQty(item.product_id, item.variant_id, 1)}>
                            +
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <p className={`text-lg font-semibold ${textColor}`}>${Number(item.price * item.quantity).toFixed(2)} </p>
                        <button onClick={() => removeFromCart(item.product_id, item.variant_id)} className="p-2 hover:bg-accent dark:hover:bg-gray-700 rounded">
                            <Trash2 size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CartItem
