import { STATUS_META } from "../../lib/orderStatus";
import { formatDateTime } from "../../lib/utils";
import { StatusIcon } from "./OrderStatusBadge";

const BY_LABEL = {
    customer: "You",
    admin: "Restaurant",
    staff: "Restaurant",
    system: "QuickBite",
};

// Vertical timeline of everything that happened to the order, newest first.
// Reads statusHistory: { status, at, note, by?: { role, userId } }.
// Older test data stored `by` as a plain string, so both shapes are accepted.
const getByLabel = (by) => {
    const role = typeof by === "string" ? by : by?.role;
    return role ? BY_LABEL[role] || role : null;
};

function StatusTimeline({ history = [] }) {
    const entries = [...history].sort((a, b) => new Date(b.at) - new Date(a.at));

    if (!entries.length) {
        return <p className="text-sm text-gray-500">No status updates yet.</p>;
    }

    return (
        <ol className="relative space-y-4 border-l-2 border-gray-100 pl-5">
            {entries.map((entry, index) => {
                const meta = STATUS_META[entry.status] || STATUS_META.Pending;
                const isLatest = index === 0;
                const byLabel = getByLabel(entry.by);

                return (
                    <li key={`${entry.status}-${entry.at}`} className="relative">
                        <span
                            className={`absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full text-white ring-4 ring-white ${meta.dot}`}
                        >
                            <StatusIcon status={entry.status} size={12} />
                        </span>

                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                            <p className={`text-sm font-semibold ${isLatest ? "text-gray-900" : "text-gray-700"}`}>
                                {meta.label}
                                {isLatest && (
                                    <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                                        Latest
                                    </span>
                                )}
                            </p>
                            <time className="text-xs text-gray-400">{formatDateTime(entry.at)}</time>
                        </div>

                        <p className="mt-0.5 text-xs text-gray-500">
                            {entry.note || meta.description}
                            {byLabel && <span className="text-gray-400"> · by {byLabel}</span>}
                        </p>
                    </li>
                );
            })}
        </ol>
    );
}

export default StatusTimeline;
