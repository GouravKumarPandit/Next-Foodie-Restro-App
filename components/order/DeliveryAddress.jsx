import { Pencil } from 'lucide-react';

function DeliveryAddress({ address, selectedAddress, setSelectedAddress, setEditDeliveryAddress }) {

    return (
        <div
            key={address._id}
            onClick={() => {setSelectedAddress(address._id);}}
            className={`cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 ${selectedAddress === address._id
                ? "border-orange-500 bg-orange-50/70"
                : "border-gray-200 bg-white hover:border-orange-300"
                }`}
            >
            {/* Card Header */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedAddress === address._id
                        ? "border-orange-500"
                        : "border-gray-300"
                        }`}>
                        {selectedAddress === address._id && (
                            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                        )}
                    </span>

                    <span className="text-sm font-semibold text-gray-900">
                        {address.label} Address
                    </span>

                    {selectedAddress === address._id && (
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-600">
                            SELECTED
                        </span>
                    )}
                </div>

            </div>

            {/* Address Details */}
            <div className="ml-7 mt-3">
                <p className="text-sm leading-relaxed text-gray-600">
                    {[
                        address.address,
                        address.city,
                        address.state,
                        address.country,
                        address.pincode
                    ].filter(Boolean).join(", ")}
                </p>

                {address.landmark && (
                    <p className="mt-2 text-sm text-gray-500">
                        <span className="font-semibold text-gray-700">
                            Landmark:
                        </span>{" "}
                        {address.landmark}
                    </p>
                )}
            </div>

            {/* Card Actions */}
            <div className="ml-7 mt-4 flex items-center justify-between border-t border-gray-200/80 pt-3">
                <div className='flex gap-2'>
                    <span className="rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600">
                        {address.label}
                    </span>
                    {address.isDefault && (<span className="rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600">
                        Default
                    </span>)}
                </div>

                {
                    selectedAddress === address._id && 
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditDeliveryAddress(true);
                                // Set address to edit here
                            }}
                            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                        >
                            <Pencil size={14} />
                            Edit
                        </button>

                        {/* <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                // Open delete confirmation here
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                        >
                            <Trash2 size={14} />
                            Delete
                        </button> */}
                    </div>
                }
            </div>
        </div>
    )
}

export default DeliveryAddress;