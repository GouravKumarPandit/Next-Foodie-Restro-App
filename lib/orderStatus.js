// Shared order status config for the UI.
// Keep ORDER_STEPS in the same order as ORDER_STATUSES in models/Order.js.
// (Not imported from the model, because the model imports mongoose, which can't run in the browser.)

// The normal path of an order. "Cancelled" is not a step: it can end the order at any point before delivery.
export const ORDER_STEPS = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Out for delivery",
    "Delivered",
];

export const ACTIVE_STATUSES = ["Pending", "Confirmed", "Preparing", "Out for delivery"];

// A customer can cancel only before the kitchen starts preparing.
export const CANCELLABLE_STATUSES = ["Pending", "Confirmed"];

export const CANCEL_REASON = [
    {
        key: "Ordered by mistake",
        value: "Ordered by mistake"
    },
    {
        key: "Changed my mind",
        value: "Changed my mind"
    },
    {
        key: "Delivery taking too long",
        value: "Delivery taking too long"
    },
    {
        key: "Want to change my order",
        value: "Want to change my order"
    },
    {
        key: "Found a better option",
        value: "Found a better option"
    },
    {
        key: "Other",
        value: "Other"
    }
];

export const STATUS_META = {
    Pending: {
        label: "Order placed",
        description: "Waiting for the restaurant to confirm your order.",
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    Confirmed: {
        label: "Confirmed",
        description: "The restaurant has accepted your order.",
        badge: "border-sky-200 bg-sky-50 text-sky-700",
        dot: "bg-sky-500",
    },
    Preparing: {
        label: "Preparing",
        description: "Your food is being cooked.",
        badge: "border-orange-200 bg-orange-50 text-orange-700",
        dot: "bg-orange-500",
    },
    "Out for delivery": {
        label: "Out for delivery",
        description: "Your order is on the way.",
        badge: "border-blue-200 bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
    },
    Delivered: {
        label: "Delivered",
        description: "Enjoy your meal!",
        badge: "border-green-200 bg-green-50 text-green-700",
        dot: "bg-green-500",
    },
    Cancelled: {
        label: "Cancelled",
        description: "This order was cancelled.",
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

export const PAYMENT_METHOD_LABEL = {
    COD: "Cash on Delivery",
    UPI: "UPI",
    CARD: "Card",
};

export const PAYMENT_STATUS_STYLE = {
    Unpaid: "bg-gray-100 text-gray-600",
    Paid: "bg-green-50 text-green-700",
    Failed: "bg-red-50 text-red-700",
    Refunded: "bg-purple-50 text-purple-700",
};

export const isActiveOrder = (status) => ACTIVE_STATUSES.includes(status);

// Finds when a status happened, from the order's statusHistory.
export const getStatusTime = (order, status) =>
    order?.statusHistory?.find((entry) => entry.status === status)?.at;
