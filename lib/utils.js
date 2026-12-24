export const hasDiscount = (food) =>
    Number(food?.discountPrice) > 0 &&
    Number(food?.discountPrice) < Number(food?.price);

export const getUnitPrice = (food) => hasDiscount(food) ? Number(food.discountPrice) : Number(food?.price) || 0;