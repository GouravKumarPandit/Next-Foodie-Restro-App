import { apiResponse } from "../../../../../lib/apiResponse";
import { asyncHandler } from "../../../../../lib/asyncHandler";
import { requireAuth } from "../../../../../lib/auth";
import { getDefaultAddress, setDefaultAddress } from "../../../../../services/address.service";

export const GET = asyncHandler(async () => {
    const user = await requireAuth();
    const defaultAddress = await getDefaultAddress(user._id);

    return apiResponse("Default address fetched successfully!", defaultAddress, 200);
});

export const PATCH = asyncHandler(async (request) => {
    const user = await requireAuth();
    const body = await request.json();
    const defaultAddress = await setDefaultAddress(body.id, user._id);

    return apiResponse("Default address updated successfully!", defaultAddress, 200);
});
