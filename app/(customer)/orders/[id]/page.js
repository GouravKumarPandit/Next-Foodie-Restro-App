"use client"

import Link from "next/link";
import {
    ArrowLeft,
    Bike,
    CheckCircle2,
    ClipboardList,
    Clock3,
    CreditCard,
    History,
    MapPin,
    MessageSquareText,
    PackageX,
    Phone,
    ReceiptText,
    RotateCcw,
    XCircle,
} from "lucide-react";
import OrderStatusBadge, { StatusIcon } from "../../../../components/order/OrderStatusBadge";
import OrderProgress from "../../../../components/order/OrderProgress";
import StatusTimeline from "../../../../components/order/StatusTimeline";
import { BillRow, FoodThumb, VegMark, getCancelledByRole } from "../../../../components/order/OrderParts";
import {
    CANCELLABLE_STATUSES,
    PAYMENT_METHOD_LABEL,
    PAYMENT_STATUS_STYLE,
    STATUS_META,
    getStatusTime,
    isActiveOrder,
} from "../../../../lib/orderStatus";
import { formatDateTime, formatPrice, formatTime } from "../../../../lib/utils";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { useReorder } from "../../../../hooks/useReorder";
import CancelOrderModal from "../../../../components/order/CancelOrderModal";

// Colour of the status card at the top of the page.
const HERO_TONE = {
    Pending: "border-amber-200 bg-amber-50",
    Confirmed: "border-sky-200 bg-sky-50",
    Preparing: "border-orange-200 bg-orange-50",
    "Out for delivery": "border-blue-200 bg-blue-50",
    Delivered: "border-green-200 bg-green-50",
    Cancelled: "border-red-200 bg-red-50",
};

function Card({ icon: Icon, title, action, children }) {
    return (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Icon size={16} className="text-orange-500" />
                    {title}
                </h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-4 text-sm">
            <span className="shrink-0 text-gray-500">{label}</span>
            <span className="text-right font-medium text-gray-900">{value}</span>
        </div>
    );
}

function OrderDetailsSkeleton() {
    return (
        <div className="mx-auto max-w-7xl animate-pulse px-4 py-6 sm:px-6 lg:px-8">
            <div className="h-4 w-28 rounded bg-gray-200" />
            <div className="mt-4 h-8 w-56 rounded bg-gray-200" />
            <div className="mt-6 h-40 rounded-xl bg-gray-200" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <div className="h-64 rounded-xl bg-gray-200" />
                    <div className="h-56 rounded-xl bg-gray-200" />
                </div>
                <div className="space-y-6">
                    <div className="h-56 rounded-xl bg-gray-200" />
                    <div className="h-40 rounded-xl bg-gray-200" />
                </div>
            </div>
        </div>
    );
}

function OrderNotFound() {
    return (
        <div className="mx-auto max-w-md px-4 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
                <PackageX size={28} className="text-orange-500" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-gray-900">Order not found</h1>
            <p className="mt-1 text-sm text-gray-500">
                This order doesn&apos;t exist, or it doesn&apos;t belong to your account.
            </p>
            <Link
                href="/orders"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
                <ArrowLeft size={16} />
                Back to My Orders
            </Link>
        </div>
    );
}

export default function OrderDetailsPage() {
    const params = useParams();
    const id = params.id; 
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [order, setOrder] = useState(null);
    const { reorder, isReordering } = useReorder();
    const [cancelModal, setCancelModal] = useState(false); 

    const fetchOrderDetail = async (id) => {
        try {
            const response = await fetch(`/api/orders/${id}`);
            const result = await response.json();

            if (!response.ok || !result.success || !result.data) {
                if(response.status === 404 || response.status === 400) setNotFound(true);
                // toast.error(result.errors?.[0]?.message || result?.message || "Failed to get your order!");

                return;
            }

            setOrder(result.data);
        } catch (error) {
            setNotFound(true);
            console.log("Get Order Detail Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        if(!id) return;

        fetchOrderDetail(id);
    }, [id])

    if (loading) return <main className="min-h-screen bg-gray-50"><OrderDetailsSkeleton /></main>;
    if (notFound || !order) return <main className="min-h-screen bg-gray-50"><OrderNotFound /></main>;

    const active = isActiveOrder(order.status);
    const canCancel = CANCELLABLE_STATUSES.includes(order.status);
    const isCancelled = order.status === "Cancelled";
    const deliveredAt = getStatusTime(order, "Delivered");
    const latestNote = order.statusHistory?.at(-1)?.note;
    const address = order.deliveryAddress || {};
    const meta = STATUS_META[order.status] || STATUS_META.Pending;

    return (
        <main className="min-h-screen bg-gray-50">
            {/* ---------- Header ---------- */}
            <section className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <Link
                        href="/orders"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-orange-600"
                    >
                        <ArrowLeft size={16} />
                        My Orders
                    </Link>

                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                    Order #{order.orderNumber}
                                </h1>
                                <OrderStatusBadge status={order.status} />
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                                Placed on {formatDateTime(order.createdAt)} · {order.itemCount}{" "}
                                {order.itemCount === 1 ? "item" : "items"} · {formatPrice(order.total)}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                            {canCancel && (
                                <button
                                    type="button"
                                    onClick={() => setCancelModal(true)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    <XCircle size={16} />
                                    Cancel order
                                </button>
                            )}
                            {!active && (
                                <button
                                    type="button"
                                    disabled={isReordering}
                                    onClick={() => reorder(order._id)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <RotateCcw size={16} />
                                    {isReordering ? "Adding..." : "Reorder"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                {/* ---------- Status hero ---------- */}
                <div className={`rounded-xl border p-5 shadow-sm sm:p-6 ${HERO_TONE[order.status] || HERO_TONE.Pending}`}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${meta.dot}`}>
                                <StatusIcon status={order.status} size={22} />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-gray-900">{meta.label}</p>
                                <p className="mt-0.5 text-sm text-gray-600">{latestNote || meta.description}</p>
                            </div>
                        </div>

                        {active && order.estimatedDeliveryAt && (
                            <div className="rounded-lg bg-white/80 px-4 py-3 text-left sm:text-right">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 sm:justify-end">
                                    <Clock3 size={14} />
                                    Estimated arrival
                                </p>
                                <p className="mt-0.5 text-xl font-bold text-gray-900">
                                    {formatTime(order.estimatedDeliveryAt)}
                                </p>
                            </div>
                        )}

                        {order.status === "Delivered" && deliveredAt && (
                            <div className="rounded-lg bg-white/80 px-4 py-3 text-left sm:text-right">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 sm:justify-end">
                                    <CheckCircle2 size={14} />
                                    Delivered on
                                </p>
                                <p className="mt-0.5 text-base font-bold text-gray-900">{formatDateTime(deliveredAt)}</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 rounded-lg bg-white p-4">
                        <OrderProgress order={order} />
                        {isCancelled && order.cancelReasonNote && (
                            <p className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                                <MessageSquareText size={15} className="mt-0.5 shrink-0 text-gray-400" />
                                &ldquo;{order.cancelReasonNote}&rdquo;
                                {getCancelledByRole(order.cancelledBy) === "customer" && (
                                    <span className="text-gray-400"> · your note</span>
                                )}
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                    {/* ---------- Left column ---------- */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Items */}
                        <Card
                            icon={ReceiptText}
                            title={`Items (${order.items.length})`}
                            action={<span className="text-xs text-gray-500">{order.itemCount} in total</span>}
                        >
                            <ul className="divide-y divide-gray-100">
                                {order.items.map((item) => (
                                    <li key={item.food_id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                                        <FoodThumb item={item} className="h-14 w-14" />
                                        <div className="min-w-0 flex-1">
                                            <p className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                                                <VegMark isVeg={item.isVeg} />
                                                <span className="line-clamp-1">{item.name}</span>
                                            </p>
                                            <p className="mt-0.5 text-xs text-gray-500">
                                                {formatPrice(item.unitPrice)} each
                                            </p>
                                        </div>
                                        <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700">
                                            × {item.quantity}
                                        </span>
                                        <p className="w-20 text-right text-sm font-semibold text-gray-900">
                                            {formatPrice(item.lineTotal)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </Card>

                        {/* Status history */}
                        <Card icon={History} title="Order timeline">
                            <StatusTimeline history={order.statusHistory} />
                        </Card>
                    </div>

                    {/* ---------- Right column ---------- */}
                    <aside className="space-y-6 lg:sticky lg:top-6">
                        {/* Bill */}
                        <Card icon={ClipboardList} title="Bill summary">
                            <div className="space-y-2.5">
                                <BillRow label={`Item total (${order.itemCount})`} value={formatPrice(order.subtotal)} />
                                {order.discount > 0 && (
                                    <BillRow label="Discount" value={`-${formatPrice(order.discount)}`} className="text-green-600" />
                                )}
                                <BillRow
                                    label="Delivery fee"
                                    value={order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}
                                    className={order.deliveryFee > 0 ? "text-gray-900" : "text-green-600"}
                                />
                                {order.tax > 0 && <BillRow label="Taxes" value={formatPrice(order.tax)} />}
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-dashed border-gray-200 pt-4">
                                <span className="text-sm font-semibold text-gray-900">
                                    {order.paymentStatus === "Paid" ? "Total paid" : "Total to pay"}
                                </span>
                                <span className="text-xl font-bold text-orange-600">{formatPrice(order.total)}</span>
                            </div>
                            {order.discount > 0 && (
                                <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-center text-xs font-medium text-green-700">
                                    You saved {formatPrice(order.discount)} on this order
                                </p>
                            )}
                        </Card>

                        {/* Payment */}
                        <Card icon={CreditCard} title="Payment">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-900">
                                    {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod}
                                </span>
                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${PAYMENT_STATUS_STYLE[order.paymentStatus]}`}>
                                    {order.paymentStatus}
                                </span>
                            </div>
                            {order.paymentMethod === "COD" && active && (
                                <p className="mt-2 text-xs text-gray-500">
                                    Please keep {formatPrice(order.total)} ready when your order arrives.
                                </p>
                            )}
                        </Card>

                        {/* Delivery address (snapshot saved in the order) */}
                        <Card
                            icon={MapPin}
                            title="Delivery address"
                            action={
                                address.label && (
                                    <span className="rounded-md border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                        {address.label}
                                    </span>
                                )
                            }
                        >
                            <p className="text-sm font-semibold text-gray-900">{address.fullName}</p>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                {[address.address, address.city, address.state, address.country, address.pincode]
                                    .filter(Boolean)
                                    .join(", ")}
                            </p>
                            {address.landmark && (
                                <p className="mt-1 text-xs text-gray-500">Landmark: {address.landmark}</p>
                            )}
                            {address.phone && (
                                <p className="mt-3 flex items-center gap-1.5 text-sm text-gray-600">
                                    <Phone size={14} className="text-gray-400" />
                                    {[address.dialcode && `+${address.dialcode}`, address.phone].filter(Boolean).join(" ")}
                                </p>
                            )}
                            {order.deliveryNote && (
                                <div className="mt-4 rounded-lg bg-gray-50 px-3 py-2.5">
                                    <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                        <MessageSquareText size={14} className="text-gray-400" />
                                        Delivery note
                                    </p>
                                    <p className="mt-1 text-sm text-gray-600">{order.deliveryNote}</p>
                                </div>
                            )}
                        </Card>

                        {/* Order info */}
                        <Card icon={Bike} title="Order info">
                            <div className="space-y-2.5">
                                <InfoRow label="Order number" value={`#${order.orderNumber}`} />
                                <InfoRow label="Placed on" value={formatDateTime(order.createdAt)} />
                                {isCancelled && order.cancelledAt && (
                                    <InfoRow label="Cancelled on" value={formatDateTime(order.cancelledAt)} />
                                )}
                                {isCancelled && order.cancelReason && (
                                    <InfoRow label="Reason" value={order.cancelReason} />
                                )}
                                <InfoRow label="Last updated" value={formatDateTime(order.updatedAt)} />
                            </div>
                        </Card>
                    </aside>
                </div>
            </section>
            {
                cancelModal ? <CancelOrderModal setCancelModal={setCancelModal} cancelOrder={() => fetchOrderDetail(order._id)} order={order} /> : null
            }
        </main>
    );
}
