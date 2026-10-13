import { apiResponse } from "../../../../lib/apiResponse";
import { asyncHandler } from "../../../../lib/asyncHandler";
import { requireAuth } from "../../../../lib/auth";
import { validate } from "../../../../lib/validate";
import { createAddress, getUserAllAddress } from "../../../../services/address.service";
import { addressSchema } from "../../../../validators/address.validator";

export const GET = asyncHandler(async () => {
    const user = await requireAuth();
    const userAllAddress = await getUserAllAddress(user._id);

    return apiResponse("Fetched user all address!", userAllAddress, 200);
});

export const POST = asyncHandler(async (request) => {
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = validate(addressSchema, body);
    const data = await createAddress(validatedData, user._id);

    return apiResponse("Address added successfully!", data, 201);
});
