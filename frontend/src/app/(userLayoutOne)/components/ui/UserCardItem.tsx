import { Trash2 } from 'lucide-react';
import React from 'react'

function UserCardItem({ item, darkMode, updateQty, removeFromCart}) {
    const borderColor = darkMode ? "border-gray-700" : "border-gray-300";
    const cardBg = darkMode ? "bg-[#011F23]" : "bg-gray-50";
    const textColor = darkMode ? "text-white" : "text-gray-900";
        const buttonTheme = darkMode 
    ? "bg-[#07B6CD] hover:bg-[#0595a8] text-black"
    : "bg-[#07B6CD] hover:bg-[#0595a8] text-white";
    const textMuted = darkMode ? "text-gray-400" : "text-gray-600";

    return (
        <div  className={`border-b ${borderColor} p-4 ${cardBg}`}>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex-shrink-0 flex items-center gap-4 flex-2">
                    <div className="bg-white rounded-lg p-2 border border-gray-300">

                        {item.image && (
                            <img
                                src={item.image}
                                alt={item.name}
                                className="w-15 h-15 md:w-18 md:h-18 object-contain"
                            />
                        )}

                    </div>

                    <div className="flex-1">
                        <h3 className={`font-medium line-clamp-1 ${textColor}`}>
                            {item.name}
                        </h3>
                        <p className={`text-xs ${textMuted}`}>{item.brand??"Apple"}</p>
                        <p className={`text-xs ${textMuted}`}>{item.details}</p>
                    </div>
                </div>

                <div className="flex-3 flex items-center justify-between">
                    <div className="flex border border-[#07B6CD] rounded">
                        <button className="px-3 py-1" onClick={() => updateQty(item.product_id, item.variant_id, -1)}>
                            -
                        </button>
                        <div className="px-3 py-1">{item.quantity}</div>
                        <button className="px-3 py-1" onClick={() => updateQty(item.product_id, item.variant_id, 1)}>
                            +
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <p className={` font-semibold ${textColor}`}>${item.price}</p>
                        <div className={`w-24 text-xs ${item.stock === 'In Stock' ? 'text-green-400' : 'text-red-400'}`}>
                            {item.stock}
                        </div>
                        <button className={`flex-1 px-4 py-2 rounded-md font-semibold transition text-xs  ${buttonTheme}`} disabled={item.stock !== 'In Stock'}>
                            Add to Cart
                        </button>
                        <button onClick={() => removeFromCart(item.product_id, item.variant_id)} className="p-2 hover:bg-accent dark:hover:bg-gray-700 rounded">
                            <Trash2 size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserCardItem
