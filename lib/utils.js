export const hasDiscount = (food) =>
    Number(food?.discountPrice) > 0 &&
    Number(food?.discountPrice) < Number(food?.price);

export const getUnitPrice = (food) => hasDiscount(food) ? Number(food.discountPrice) : Number(food?.price) || 0;

export const formatDateTime = (date) => {
    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

export const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

export const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
