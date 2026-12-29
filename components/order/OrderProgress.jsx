import { Check, XCircle } from "lucide-react";
import { ORDER_STEPS, STATUS_META, getStatusTime } from "../../lib/orderStatus";
import { formatTime, formatDateTime } from "../../lib/utils";
import { StatusIcon } from "./OrderStatusBadge";
import { getCancelledByRole } from "./OrderParts";

// Horizontal stepper: Pending → Confirmed → Preparing → Out for delivery → Delivered.
// Steps up to the current status are "done", the current one is highlighted, the rest are upcoming.
// The time under each done step comes from statusHistory.
function OrderProgress({ order, compact = false }) {
    if (order.status === "Cancelled") {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-3">
                <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                <div className="text-sm">
                    <p className="font-semibold text-red-700">
                        Cancelled {getCancelledByRole(order.cancelledBy) === "customer" ? "by you" : "by the restaurant"}
                        {order.cancelledAt && (
                            <span className="font-normal text-red-600"> · {formatDateTime(order.cancelledAt)}</span>
                        )}
                    </p>
                    {order.cancelReason && (
                        <p className="mt-0.5 text-red-600">Reason: {order.cancelReason}</p>
                    )}
                </div>
            </div>
        );
    }

    const currentIndex = ORDER_STEPS.indexOf(order.status);

    return (
        <ol className="flex items-start">
            {ORDER_STEPS.map((step, index) => {
                const isDone = index < currentIndex || order.status === "Delivered";
                const isCurrent = index === currentIndex && order.status !== "Delivered";
                const time = getStatusTime(order, step);

                return (
                    <li key={step} className="relative flex flex-1 flex-col items-center text-center">
                        {/* line to the next step */}
                        {index < ORDER_STEPS.length - 1 && (
                            <span
                                className={`absolute left-1/2 top-3.5 h-0.5 w-full ${index < currentIndex || order.status === "Delivered" ? "bg-green-500" : "bg-gray-200"}`}
                            />
                        )}

                        <span
                            className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                                isDone
                                    ? "border-green-500 bg-green-500 text-white"
                                    : isCurrent
                                        ? "border-orange-500 bg-orange-500 text-white ring-4 ring-orange-100"
                                        : "border-gray-200 bg-white text-gray-300"
                            }`}
                        >
                            {isDone ? <Check size={14} strokeWidth={3} /> : <StatusIcon status={step} size={13} />}
                        </span>

                        {!compact && (
                            <>
                                <span
                                    className={`mt-2 px-1 text-[11px] font-semibold leading-tight sm:text-xs ${
                                        isCurrent ? "text-orange-600" : isDone ? "text-gray-800" : "text-gray-400"
                                    }`}
                                >
                                    {STATUS_META[step].label}
                                </span>
                                <span className="mt-0.5 text-[10px] text-gray-400 sm:text-[11px]">
                                    {time ? formatTime(time) : "—"}
                                </span>
                            </>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

export default OrderProgress;
