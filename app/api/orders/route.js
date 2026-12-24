import { asyncHandler } from "@/lib/asyncHandler";
import { validate } from "@/lib/validate";
import { orderSchema } from "@/validators/order.validator";
import { placeOrder, getCustomerOrders } from "@/services/order.service";
import { apiResponse } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";

export const GET = asyncHandler(async () => {
    const user = await requireAuth();
    const customerOrders = await getCustomerOrders(user._id);

    return apiResponse(
        customerOrders.length === 0
            ? "No orders found!!"
            : "Order fetched successfully!",
        customerOrders,
        200
    );
});

export const POST = asyncHandler(async (request) => {
    const user = await requireAuth();
    const body = await request.json();

    const data = validate(orderSchema, body);
    const order = await placeOrder(user, data);

    return apiResponse(
        "Order placed successfully!!",
        order,
        201
    );
});

