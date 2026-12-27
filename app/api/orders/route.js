import { asyncHandler } from "@/lib/asyncHandler";
import { validate } from "@/lib/validate";
import { orderSchema, orderListQuerySchema } from "@/validators/order.validator";
import { placeOrder, getCustomerOrders } from "@/services/order.service";
import { apiResponse } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";

export const GET = asyncHandler(async (request) => {
    const user = await requireAuth();

    const { searchParams } = new URL(request.url);
    // get() returns null for a missing param; undefined lets Zod apply its default.
    const filters = validate(orderListQuerySchema, {
        status: searchParams.get("tabStatus") ?? undefined,
        search: searchParams.get("search") ?? undefined,
    });

    const data = await getCustomerOrders(user._id, filters);

    return apiResponse(
        data.customerOrders.length === 0
            ? "No orders found!!"
            : "Order fetched successfully!",
        data,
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

