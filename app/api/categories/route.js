import { getPublicCategories } from "@/services/category.service";
import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";

export const GET = asyncHandler(async (request) => {
    const categories = await getPublicCategories();

    return apiResponse("Categories fetched successfully!", categories, 200);
});
