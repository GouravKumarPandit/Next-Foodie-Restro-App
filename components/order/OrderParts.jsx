import { ImageIcon } from "lucide-react";

// Small pieces shared by OrderCard (My Orders) and the order details page.

export function VegMark({ isVeg }) {
    return (
        <span
            title={isVeg ? "Veg" : "Non-veg"}
            className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${isVeg ? "border-green-600" : "border-red-600"}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-600"}`} />
        </span>
    );
}

export function FoodThumb({ item, className = "h-12 w-12" }) {
    return (
        <div className={`shrink-0 overflow-hidden rounded-lg border-2 border-white bg-gray-100 ${className}`}>
            {item.image?.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            ) : (
                <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon size={18} className="text-gray-400" />
                </div>
            )}
        </div>
    );
}

export function BillRow({ label, value, className = "text-gray-900" }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">{label}</span>
            <span className={`font-medium ${className}`}>{value}</span>
        </div>
    );
}

// Old orders stored cancelledBy as a string ("customer"); new ones store { role, userId }.
export const getCancelledByRole = (cancelledBy) =>
    typeof cancelledBy === "string" ? cancelledBy : cancelledBy?.role;
