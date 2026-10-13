import { apiResponse } from "../../../../../lib/apiResponse";
import { asyncHandler } from "../../../../../lib/asyncHandler";
import { requireAuth } from "../../../../../lib/auth";
import { validate } from "../../../../../lib/validate";
import { deleteAddress, updateAddress } from "../../../../../services/address.service";
import { addressSchema } from "../../../../../validators/address.validator";

export const PUT = asyncHandler(async (request, { params }) => {
    const { id } = await params;
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = validate(addressSchema, body);
    const data = await updateAddress(validatedData, user._id, id);

    return apiResponse("Address updated successfully!", data, 200);
});

export const DELETE = asyncHandler(async (request, { params }) => {
    const { id } = await params;
    const user = await requireAuth();
    const deletedAddress = await deleteAddress(id, user._id);

    return apiResponse("Address removed successfully!", deletedAddress, 200);
});
