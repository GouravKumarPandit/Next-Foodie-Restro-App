"use client"

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
    ArrowRight,
    Bike,
    CheckCircle2,
    Clock3,
    Package,
    Search,
    ShoppingBag,
    UtensilsCrossed,
    XCircle,
} from "lucide-react";
import OrderCard from "../../../components/order/OrderCard";
import OrderProgress from "../../../components/order/OrderProgress";
import OrderStatusBadge from "../../../components/order/OrderStatusBadge";
import { OrderCardSkeleton, OrdersEmpty } from "../../../components/order/OrderStates";
import { STATUS_META } from "../../../lib/orderStatus";
import { formatPrice, formatTime } from "../../../lib/utils";

const tabs = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
];

// Shown until the first response arrives, so the badges read 0 instead of blank.
const EMPTY_COUNTS = { all: 0, active: 0, delivered: 0, cancelled: 0 };

export default function OrdersPage() {
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);
    const [counts, setCounts] = useState(EMPTY_COUNTS);
    const [totalSpent, setTotalSpent] = useState(0);
    const [liveOrder, setLiveOrder] = useState(null);
    const [tabStatus, setTabStatus] = useState("all");
    const [search, setSearch] = useState("");
    // The value actually sent to the API: it follows `search` 300ms after the user stops typing,
    // so typing "QB-00012" sends 1 request instead of 8.
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        // A new keystroke clears the previous timer before it fires.
        return () => clearTimeout(timer);
    }, [search]);

    // `signal` lets the caller cancel this request (see the effect below).
    const fetchAllOrders = useCallback(async (signal) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ tabStatus, search: debouncedSearch });
            const response = await fetch(`/api/orders?${params.toString()}`, { signal });
            const result = await response.json();

            if (!response.ok || !result.success || !result.data) {
                toast.error(result.errors?.[0]?.message || result?.message || "Failed to get your orders!");
                return;
            }

            const { customerOrders, allStatusCount, totalSpent, liveOrder } = result.data;
            setOrders(customerOrders);
            setCounts(allStatusCount);
            setTotalSpent(totalSpent);
            setLiveOrder(liveOrder);
        } catch (error) {
            // Aborted on purpose because a newer request replaced this one: not an error.
            if (error.name === "AbortError") return;
            console.log("Get Orders Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            // An aborted request must not hide the skeleton: the newer request is still loading.
            if (!signal?.aborted) setLoading(false);
        }
    }, [tabStatus, debouncedSearch]);

    useEffect(() => {
        // Each tab change / search starts a new request and aborts the previous one,
        // so a slow old response can never overwrite a newer one (race condition).
        const controller = new AbortController();
        fetchAllOrders(controller.signal);
        return () => controller.abort();
    }, [fetchAllOrders]);

    // Called by CancelOrderModal after a successful cancel: reload the list, counts and live order.
    const cancelOrder = () => {
        fetchAllOrders();
    }

    const isFiltered = tabStatus !== "all" || debouncedSearch !== "";

    return (
        <main className="min-h-screen bg-gray-50">
            {/* ---------- Header ---------- */}
            <section className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                                <Package size={17} className="text-orange-500" />
                                <span>My Orders</span>
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Your Orders</h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Track what&apos;s on the way and look back at earlier orders.
                            </p>
                        </div>

                        <Link
                            href="/menu"
                            className="inline-flex w-fit items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            <UtensilsCrossed size={17} />
                            Order food
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                            { label: "Total orders", value: counts.all, icon: ShoppingBag, tone: "text-gray-900" },
                            { label: "Active", value: counts.active, icon: Clock3, tone: "text-orange-600" },
                            { label: "Delivered", value: counts.delivered, icon: CheckCircle2, tone: "text-green-600" },
                            { label: "Total spent", value: formatPrice(totalSpent), icon: Package, tone: "text-gray-900" },
                        ].map(({ label, value, icon: Icon, tone }) => (
                            <div key={label} className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                                    <Icon size={14} />
                                    {label}
                                </div>
                                <p className={`mt-1 text-xl font-bold ${tone}`}>{value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                    {/* ---------- Order list ---------- */}
                    <div className="space-y-4 lg:col-span-2">
                        {/* Tabs + search */}
                        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex gap-1 overflow-x-auto" role="tablist">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={tabStatus === tab.key}
                                        onClick={() => setTabStatus(tab.key)} 
                                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                                            tabStatus === tab.key
                                                ? "bg-orange-500 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                    >
                                        {tab.label}
                                        <span
                                            className={`rounded-full px-1.5 text-xs ${
                                                tabStatus === tab.key ? "bg-white/25" : "bg-gray-100 text-gray-500"
                                            }`}
                                        >
                                            {counts[tab.key]}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div className="relative w-full sm:max-w-56">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="search"
                                    placeholder="Search order number"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-orange-400 focus:bg-white"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <>
                                <OrderCardSkeleton />
                                <OrderCardSkeleton />
                            </>
                        ) : orders.length === 0 ? (
                            <OrdersEmpty filtered={isFiltered} />
                        ) : (
                            orders.map((order, index) => (
                                <OrderCard key={order._id} order={order} cancelOrder={cancelOrder} defaultOpen={index === 0} />
                            ))
                        )}

                        {/* Pagination goes here (components/ui/Pagination) */}
                    </div>

                    {/* ---------- Sidebar ---------- */}
                    <aside className="space-y-4 lg:sticky lg:top-6">
                        {liveOrder ? (
                            <div className="overflow-hidden rounded-xl border border-orange-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between bg-orange-50 px-5 py-4">
                                    <div className="flex items-center gap-2">
                                        <span className="relative flex h-2.5 w-2.5">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange-500" />
                                        </span>
                                        <h2 className="text-sm font-semibold text-gray-900">Live order</h2>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-700">#{liveOrder.orderNumber}</span>
                                </div>

                                <div className="space-y-4 p-5">
                                    <div>
                                        <OrderStatusBadge status={liveOrder.status} />
                                        <p className="mt-2 text-sm text-gray-600">
                                            {liveOrder.statusHistory?.at(-1)?.note || STATUS_META[liveOrder.status].description}
                                        </p>
                                    </div>

                                    <OrderProgress order={liveOrder} compact />

                                    <div className="space-y-2 border-t border-dashed border-gray-200 pt-4 text-sm">
                                        {liveOrder.estimatedDeliveryAt && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Arriving by</span>
                                                <span className="font-semibold text-gray-900">
                                                    {formatTime(liveOrder.estimatedDeliveryAt)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Items</span>
                                            <span className="font-medium text-gray-900">{liveOrder.itemCount}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">To pay</span>
                                            <span className="font-bold text-orange-600">{formatPrice(liveOrder.total)}</span>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/orders/${liveOrder._id}`}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                                    >
                                        <Bike size={16} />
                                        Track order
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-gray-200 bg-white p-5 text-center shadow-sm">
                                <Bike size={22} className="mx-auto text-gray-300" />
                                <p className="mt-2 text-sm font-medium text-gray-700">No active orders</p>
                                <p className="mt-0.5 text-xs text-gray-500">Your live order will show up here.</p>
                            </div>
                        )}

                        {counts.cancelled > 0 && (
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                                <XCircle size={18} className="text-red-400" />
                                <p className="text-sm text-gray-600">
                                    {counts.cancelled} cancelled {counts.cancelled === 1 ? "order" : "orders"}
                                </p>
                            </div>
                        )}

                        <Link
                            href="/menu"
                            className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-orange-300"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                <ShoppingBag size={18} />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-900">Hungry again?</p>
                                <p className="mt-0.5 text-xs text-gray-500">Reorder a favourite in one tap.</p>
                            </div>
                            <ArrowRight size={16} className="text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-orange-500" />
                        </Link>
                    </aside>
                </div>
            </section>
        </main>
    );
}
