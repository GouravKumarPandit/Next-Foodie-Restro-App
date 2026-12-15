import { createCategory } from "@/services/category.service";
import { apiResponse } from "@/lib/apiResponse";
import { asyncHandler } from "@/lib/asyncHandler";
import { categorySchema } from "@/validators/category.validator";
import { validate } from "@/lib/validate";
import { requireRole } from "@/lib/auth";
import { getAdminCategories } from "@/services/category.service";

export const GET = asyncHandler(async (request) => {
    await requireRole("admin", "staff");
    const categories = await getAdminCategories();

    return apiResponse("Categories fetched successfully!", categories, 200);
});

export const POST = asyncHandler(async (request) => {
    await requireRole("admin", "staff");
    const body = await request.json();

    const validatedData = validate(categorySchema, body);
    const category = await createCategory(validatedData);

    return apiResponse("Category created successfully!", category, 201);
});