import mongoose from "mongoose";
import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";
import { requireAuth } from "@/lib/auth";
import { cancelOrder, getCustomerOrderDetail } from "@/services/order.service";
import { AppError } from "@/lib/errors";
import { validate } from "@/lib/validate";
import { cancelOrderSchema } from "@/validators/order.validator";

export const GET = asyncHandler(async (_, { params }) => {
    const { id } = await params;
    const user = await requireAuth();

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid order ID");
    }

    const order = await getCustomerOrderDetail(user, id);

    return apiResponse("Order found successfully!", order, 200);
})

export const PUT = asyncHandler(async (request, { params }) => {
    const { id } = await params;
    const user = await requireAuth();

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid order ID");
    }

    const body = await request.json();
    const data = validate(cancelOrderSchema, body);
    const order = await cancelOrder(user, data, id);

    return apiResponse("Order cancelled successfully!", order, 200);
});

