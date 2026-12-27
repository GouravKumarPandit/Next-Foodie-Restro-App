import { ImageIcon } from 'lucide-react';
import Image from "next/image";
import { getUnitPrice } from '../../lib/utils';

function CartFoodRow({ item }) {
    return (
        <>
            <div className={`flex gap-3 p-4 ${item.unavailable ? "opacity-60" : ""}`}>
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {item.image?.trim() ? (
                        <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-100">
                            <ImageIcon className="text-gray-400" size={24} />
                        </div>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-2 text-sm font-medium text-gray-900">
                            {item.name}
                        </p>

                        {item.unavailable ? (
                            <p className="shrink-0 text-xs font-semibold text-red-500">
                                Unavailable
                            </p>
                        ) : (
                            <p className="shrink-0 text-sm font-semibold text-gray-900">
                                ₹{getUnitPrice(item) * item.quantity}
                            </p>
                        )}
                    </div>

                    <div className="mt-1 flex items-center justify-between">
                        <p className="text-xs text-gray-500">
                            Qty: {item.quantity}
                        </p>

                        {!item.unavailable && (
                            <p className="text-xs text-gray-400">
                                ₹{getUnitPrice(item)} each
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default CartFoodRow;