import mongoose from "mongoose";
import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";
import { requireAuth } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { reorderItems } from "@/services/order.service";

export const POST = asyncHandler(async (request, { params }) => {
    const { id } = await params; 
    const user = await requireAuth();

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid order ID");
    }

    const cartCreate = await reorderItems(user, id);

    return apiResponse("Order added in the cart successfully!", cartCreate, 200);
});
