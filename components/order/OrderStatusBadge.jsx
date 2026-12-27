import { Bike, CheckCircle2, ChefHat, Clock3, ThumbsUp, XCircle } from "lucide-react";
import { STATUS_META } from "../../lib/orderStatus";

const STATUS_ICON = {
    Pending: Clock3,
    Confirmed: ThumbsUp,
    Preparing: ChefHat,
    "Out for delivery": Bike,
    Delivered: CheckCircle2,
    Cancelled: XCircle,
};

export function StatusIcon({ status, size = 14, className = "" }) {
    const Icon = STATUS_ICON[status] || Clock3;
    return <Icon size={size} className={className} />;
}

function OrderStatusBadge({ status }) {
    const meta = STATUS_META[status] || STATUS_META.Pending;

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badge}`}
        >
            <StatusIcon status={status} size={13} />
            {meta.label}
        </span>
    );
}

export default OrderStatusBadge;
