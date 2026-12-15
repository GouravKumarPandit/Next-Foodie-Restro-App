import mongoose from "mongoose";
import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";
import { AppError } from "@/lib/errors";
import { getPublicFoodById } from "@/services/food.service";

export const GET = asyncHandler(async (request, { params }) => {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid food ID");
    }

    const food = await getPublicFoodById(id);

    if(!food) throw new AppError(404, "Food not found!");

    return apiResponse("Food fetched successfully!", food, 200);
});
