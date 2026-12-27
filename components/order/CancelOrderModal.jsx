import { AlertCircle, X } from 'lucide-react';
import { formatDateTime, formatPrice } from '../../lib/utils';
import { CANCEL_REASON } from '../../lib/orderStatus';
import Select from '../ui/Select';
import TextArea from '../ui/TextArea';
import { useState } from 'react';
import { toast } from 'react-toastify';
import OrderStatusBadge from './OrderStatusBadge';

function CancelOrderModal({ setCancelModal, order, cancelOrder }) {
    const [cancelReason, setCancelReason] = useState("");
    const [cancelReasonNote, setCancelReasonNote] = useState("");
    const [error, setError] = useState({ cancelReason: "", cancelReasonNote: "" });
    const [cancelOrderSubmit, setCancelOrderSubmit] = useState(false); 

    const handleCancelOrder = async () => {
        setCancelOrderSubmit(true);
        try {
            const formData = {
                cancelReason,
                cancelReasonNote
            }
            const response = await fetch(`/api/orders/${order._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                toast.error(result.errors?.[0]?.message || result.message);
                if (result.errors?.length) {
                    result.errors.forEach((error) => {
                        const name = error.path[0];

                        setError((prev) => ({
                            ...prev,
                            [name]: error.message
                        }));
                    });
                }

                return;
            }

            if (result.success) {
                toast.success(result.message);
                setCancelModal(false);
                cancelOrder();
            }
        } catch (error) {
            console.log("Order Cancel Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally{
            setCancelOrderSubmit(false);
        }
    }

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-lg max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-xl">
                    <div className="max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Cancel Order
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Please tell us why you want to cancel this order.
                                </p>
                            </div>

                            <button 
                                onClick={() => {
                                    setCancelReason("");
                                    setCancelReasonNote("");
                                    setCancelModal(false);
                                }}
                                className="rounded-lg p-2 cursor-pointer text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="space-y-5 p-6">
                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-gray-800">
                                        Order Information
                                    </h3>
                                    <OrderStatusBadge status={order.status} />
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Order ID</span>
                                        <span className="font-medium text-gray-800">
                                            #{order.orderNumber}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Order Date</span>
                                        <span className="font-medium text-gray-800">
                                            {formatDateTime(order.createdAt)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Total Amount</span>
                                        <span className="font-semibold text-gray-900">
                                            {formatPrice(order.total)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Cancellation Reason */}
                            <Select
                                label="Cancellation Reason"
                                options={CANCEL_REASON}
                                name="cancelReason"
                                errorMessage={error.cancelReason}
                                value={cancelReason}
                                placeholder="Choose Cancellation Reason"
                                required={true}
                                onChange={(e) => setCancelReason(e.target.value)}
                            />

                            <TextArea
                                label={"Additional Note"} 
                                required={false}
                                name="cancelReasonNote"
                                errorMessage={error.cancelReasonNote}
                                placeholder={"Add your cancel reason in short..."}
                                maxLength={250}
                                value={cancelReasonNote}
                                onChange={(e) => setCancelReasonNote(e.target.value)}
                            />

                            {/* Warning */}
                            <div className="flex gap-3 rounded-xl border border-red-100 bg-red-50 p-3">
                                <AlertCircle size={20} className="shrink-0 text-red-500" />
                                <p className="text-xs leading-5 text-red-600">
                                    Are you sure you want to cancel this order? This action may not be reversible.
                                </p>
                            </div>
                        </div>
                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
                            <button 
                                onClick={() => {
                                    setCancelReason("");
                                    setCancelReasonNote("");
                                    setCancelModal(false);
                                }}
                                className="rounded-xl cursor-pointer border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                                Keep Order
                            </button>

                            <button 
                                type="button"
                                disabled={!cancelReason || cancelOrderSubmit}
                                className={`rounded-xl ${cancelReason ? 'cursor-pointer' : 'cursor-not-allowed' }  bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600`}
                                onClick={handleCancelOrder}
                            >
                                {cancelOrderSubmit ? "Cancelling Order..." : "Cancel Order"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default CancelOrderModal
