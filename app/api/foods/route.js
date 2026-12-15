import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";
import { getFoodsForCustomer } from "@/services/food.service";

export const GET = asyncHandler(async (request) => {
    const { searchParams } = new URL(request.url);

    const filters = {
        search: searchParams.get("search"),
        category: searchParams.get("category"),
        foodType: searchParams.get("foodType"),
        cuisine: searchParams.get("cuisine"),
        featured: searchParams.get("featured"),
        priceMin: searchParams.get("priceMin"),
        priceMax: searchParams.get("priceMax"),
        availability: searchParams.get("availability"),
    };

    const foods = await getFoodsForCustomer(filters);

    return apiResponse("Food fetched successfully!", foods, 200);
});
