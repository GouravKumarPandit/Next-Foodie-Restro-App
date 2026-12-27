import Link from "next/link";
import { PackageOpen } from "lucide-react";

export function OrderCardSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex justify-between">
                <div className="space-y-2">
                    <div className="h-4 w-32 rounded bg-gray-200" />
                    <div className="h-3 w-44 rounded bg-gray-100" />
                </div>
                <div className="h-5 w-16 rounded bg-gray-200" />
            </div>
            <div className="mt-4 flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-gray-200" />
                <div className="h-12 w-12 rounded-lg bg-gray-200" />
                <div className="h-3 w-48 rounded bg-gray-100" />
            </div>
            <div className="mt-5 flex justify-between">
                {[...Array(5)].map((_, index) => (
                    <div key={index} className="h-7 w-7 rounded-full bg-gray-200" />
                ))}
            </div>
        </div>
    );
}

export function OrdersEmpty({ filtered = false }) {
    return (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
                <PackageOpen size={26} className="text-orange-500" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">
                {filtered ? "No orders here" : "No orders yet"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                {filtered
                    ? "Try another tab or clear your search."
                    : "When you place an order, you can track it here."}
            </p>
            {!filtered && (
                <Link
                    href="/menu"
                    className="mt-5 inline-flex items-center rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                    Browse menu
                </Link>
            )}
        </div>
    );
}
