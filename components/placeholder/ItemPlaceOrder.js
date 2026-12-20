import Image from "next/image";

function ItemPlaceOrder() {
    return (
        <div className="flex gap-3 p-4 animate-pulse">
            <div className="h-16 w-16 shrink-0 rounded-lg bg-gray-200" />

            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <div className="h-4 w-2/3 rounded bg-gray-200" />
                    <div className="h-4 w-16 rounded bg-gray-200" />
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <div className="h-3 w-12 rounded bg-gray-200" />
                    <div className="h-3 w-20 rounded bg-gray-200" />
                </div>
            </div>
        </div>
    )
}

export default ItemPlaceOrder;