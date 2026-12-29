"use client";

import Link from "next/link";
import { useState } from "react";
import {
    ChevronDown,
    Clock3,
    CreditCard,
    History,
    ImageIcon,
    MapPin,
    MessageSquareText,
    Phone,
    ReceiptText,
    RotateCcw,
    XCircle,
} from "lucide-react";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderProgress from "./OrderProgress";
import StatusTimeline from "./StatusTimeline";
import {
    CANCELLABLE_STATUSES,
    PAYMENT_METHOD_LABEL,
    PAYMENT_STATUS_STYLE,
    getStatusTime,
    isActiveOrder,
} from "../../lib/orderStatus";
import { formatDateTime, formatPrice, formatTime } from "../../lib/utils";
import CancelOrderModal from "./CancelOrderModal";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useCart } from "../../context/CartContext";

function VegMark({ isVeg }) {
    return (
        <span
            title={isVeg ? "Veg" : "Non-veg"}
            className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${isVeg ? "border-green-600" : "border-red-600"}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-600"}`} />
        </span>
    );
}

function FoodThumb({ item, className = "h-12 w-12" }) {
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

function BillRow({ label, value, className = "text-gray-900" }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">{label}</span>
            <span className={`font-medium ${className}`}>{value}</span>
        </div>
    );
}

// Uses every field of an order: orderNumber, createdAt, status, items[], itemCount,
// subtotal / discount / deliveryFee / tax / total, paymentMethod, paymentStatus,
// deliveryAddress{}, deliveryNote, estimatedDeliveryAt, statusHistory[], cancelledAt / cancelReason / cancelledBy.
function OrderCard({ order, defaultOpen = false, cancelOrder }) {
    const router = useRouter();
    const [open, setOpen] = useState(defaultOpen);
    const [cancelModal, setCancelModal] = useState(false);
    const { syncCart } = useCart();
    const [isReOrderClick, setIsReOrderClick] = useState(false);

    const active = isActiveOrder(order.status);
    const canCancel = CANCELLABLE_STATUSES.includes(order.status);
    const deliveredAt = getStatusTime(order, "Delivered");
    const address = order.deliveryAddress || {};
    const itemSummary = order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ");

    const handleReorder = async (orderId) => {
        setIsReOrderClick(true);
        try {
            const response = await fetch(`/api/orders/${orderId}/reorder`, { method: "POST" });
            const result = await response.json();

            if (!response.ok) {
                toast.error(result.errors?.[0]?.message || result.message);

                return;
            }

            if (result.success) {
                const { cart, unavailableItems, addedCount  } = result.data;
                syncCart(cart);
                toast.success(`${addedCount} ${addedCount === 1 ? "item" : "items"} added to your cart`);
                if(unavailableItems.length){
                    const names = unavailableItems.map((food) => food.name)
                    toast.warning(`${names.join(", ")} ${names.length === 1 ? "is" : "are"} not available right now.`)
                }
                router.push("/cart");
            }
        } catch (error) {
            console.log("Re-Order Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally{
            setIsReOrderClick(false);
        }
    }

    return (
        <article
            className={`overflow-hidden rounded-xl border bg-white shadow-sm transition ${active ? "border-orange-200" : "border-gray-200"}`}>
            {/* ---------- Summary (always visible) ---------- */}
            <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-gray-900">#{order.orderNumber}</h3>
                            <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            Placed on {formatDateTime(order.createdAt)}
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{formatPrice(order.total)}</p>
                        <p className="mt-0.5 flex items-center justify-end gap-1.5 text-xs text-gray-500">
                            {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod}
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${PAYMENT_STATUS_STYLE[order.paymentStatus]}`}>
                                {order.paymentStatus}
                            </span>
                        </p>
                    </div>
                </div>

                {/* Items preview */}
                <div className="mt-4 flex items-center gap-3">
                    <div className="flex -space-x-3">
                        {order.items.slice(0, 3).map((item) => (
                            <FoodThumb key={item.food_id} item={item} />
                        ))}
                        {order.items.length > 3 && (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white bg-gray-100 text-xs font-semibold text-gray-600">
                                +{order.items.length - 3}
                            </div>
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-medium text-gray-800">{itemSummary}</p>
                        <p className="text-xs text-gray-500">
                            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                        </p>
                    </div>
                </div>

                {/* Where the order is now */}
                <div className="mt-5">
                    <OrderProgress order={order} />
                </div>

                {active && order.estimatedDeliveryAt && (
                    <p className="mt-4 flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700">
                        <Clock3 size={15} />
                        Arriving by <span className="font-semibold">{formatTime(order.estimatedDeliveryAt)}</span>
                    </p>
                )}

                {order.status === "Delivered" && deliveredAt && (
                    <p className="mt-4 text-sm text-green-700">
                        Delivered on {formatDateTime(deliveredAt)}
                    </p>
                )}
            </div>

            {/* ---------- Details (expand) ---------- */}
            {open && (
                <div className="grid gap-5 border-t border-gray-100 bg-gray-50/60 p-4 sm:p-5 md:grid-cols-2">
                    {/* Items + bill */}
                    <section className="rounded-xl border border-gray-200 bg-white p-4">
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                            <ReceiptText size={16} className="text-orange-500" />
                            Items & bill
                        </h4>

                        <ul className="divide-y divide-gray-100">
                            {order.items.map((item) => (
                                <li key={item.food_id} className="flex items-center gap-3 py-2.5">
                                    <FoodThumb item={item} className="h-10 w-10" />
                                    <div className="min-w-0 flex-1">
                                        <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                                            <VegMark isVeg={item.isVeg} />
                                            <span className="line-clamp-1">{item.name}</span>
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {item.quantity} × {formatPrice(item.unitPrice)}
                                        </p>
                                    </div>
                                    <p className="text-sm font-semibold text-gray-900">{formatPrice(item.lineTotal)}</p>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-3 space-y-2 border-t border-dashed border-gray-200 pt-3">
                            <BillRow label="Subtotal" value={formatPrice(order.subtotal)} />
                            {order.discount > 0 && (
                                <BillRow label="Discount" value={`-${formatPrice(order.discount)}`} className="text-green-600" />
                            )}
                            <BillRow
                                label="Delivery fee"
                                value={order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}
                                className={order.deliveryFee > 0 ? "text-gray-900" : "text-green-600"}
                            />
                            {order.tax > 0 && <BillRow label="Tax" value={formatPrice(order.tax)} />}
                            <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                                <span className="text-sm font-semibold text-gray-900">Total</span>
                                <span className="text-base font-bold text-orange-600">{formatPrice(order.total)}</span>
                            </div>
                        </div>

                        <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                            <CreditCard size={14} />
                            {PAYMENT_METHOD_LABEL[order.paymentMethod]} · {order.paymentStatus}
                        </p>
                    </section>

                    <div className="space-y-5">
                        {/* Delivery address (snapshot saved in the order) */}
                        <section className="rounded-xl border border-gray-200 bg-white p-4">
                            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                                <MapPin size={16} className="text-orange-500" />
                                Delivery address
                                {address.label && (
                                    <span className="rounded-md border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                        {address.label}
                                    </span>
                                )}
                            </h4>
                            <p className="text-sm font-medium text-gray-900">{address.fullName}</p>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                {[address.address, address.city, address.state, address.country, address.pincode]
                                    .filter(Boolean)
                                    .join(", ")}
                            </p>
                            {address.landmark && (
                                <p className="mt-1 text-xs text-gray-500">Landmark: {address.landmark}</p>
                            )}
                            {address.phone && (
                                <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                                    <Phone size={13} />
                                    {[address.dialcode && `+${address.dialcode}`, address.phone].filter(Boolean).join(" ")}
                                </p>
                            )}
                            {order.deliveryNote && (
                                <p className="mt-3 flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                                    <MessageSquareText size={14} className="mt-0.5 shrink-0 text-gray-400" />
                                    &ldquo;{order.deliveryNote}&rdquo;
                                </p>
                            )}
                        </section>

                        {/* Status history */}
                        <section className="rounded-xl border border-gray-200 bg-white p-4">
                            <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                                <History size={16} className="text-orange-500" />
                                Status history
                            </h4>
                            <StatusTimeline history={order.statusHistory} />
                        </section>
                    </div>
                </div>
            )}

            {/* ---------- Actions ---------- */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:px-5">
                <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    aria-expanded={open}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-orange-600"
                >
                    {open ? "Hide details" : "Show details"}
                    <ChevronDown size={16} className={`transition ${open ? "rotate-180" : ""}`} />
                </button>

                <div className="flex flex-wrap gap-2">
                    {canCancel && (
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            onClick={() => setCancelModal(true)}
                        >
                            <XCircle size={15} />
                            Cancel
                        </button>
                    )}

                    {!active && (
                        <button
                            type="button"
                            disabled={isReOrderClick}
                            onClick={() => handleReorder(order._id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:border-orange-300 hover:text-orange-600 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <RotateCcw size={15} />
                            {isReOrderClick ? "Adding..." : "Reorder"}
                        </button>
                    )}

                    <Link
                        href={`/orders/${order._id}`}
                        className="inline-flex items-center rounded-lg bg-orange-500 px-3.5 py-2 text-sm font-medium text-white hover:bg-orange-600 "
                    >
                        {active ? "Track order" : "View order"}
                    </Link>
                </div>

                {
                    cancelModal ? <CancelOrderModal setCancelModal={setCancelModal} cancelOrder={cancelOrder} order={order} /> : null
                }
            </div>
        </article>
    );
}

export default OrderCard;
