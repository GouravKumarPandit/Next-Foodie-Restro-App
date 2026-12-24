import mongoose from "mongoose";
import connectDB from "../lib/db";
import { AppError } from "../lib/errors";
import UserAddress from "../models/Address";

const ADDRESS_LIMIT = 5;

const clearDefaultAddresses = async (userId) => {
    await UserAddress.updateMany(
        { user_id: userId, isDefault: true },
        { $set: { isDefault: false } }
    );
};

export const findUserAddress = async (id, userId) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(400, "Invalid address ID");
    }

    const address = await UserAddress.findOne({
        _id: id,
        user_id: userId,
    });

    if (!address) {
        throw new AppError(404, "Address not found");
    }

    return address;
};

export const getUserAllAddress = async (userId) => {
    await connectDB();

    return UserAddress.find({ user_id: userId })
        .sort({ isDefault: -1, updatedAt: -1 })
        .lean();
};

export const getDefaultAddress = async (userId) => {
    await connectDB();

    const address = await UserAddress.findOne({
        user_id: userId,
        isDefault: true,
    }).lean();

    if (!address) {
        throw new AppError(404, "Default address not found");
    }

    return address;
};

export const createAddress = async (validatedData, userId) => {
    await connectDB();

    const addressCount = await UserAddress.countDocuments({ user_id: userId });

    if (addressCount >= ADDRESS_LIMIT) {
        throw new AppError(400, "You can only save 5 addresses");
    }

    const shouldBeDefault = addressCount === 0 || validatedData.isDefault === true;

    if (shouldBeDefault) {
        await clearDefaultAddresses(userId);
    }

    return UserAddress.create({
        user_id: userId,
        label: validatedData.label || "Others",
        city: validatedData.city,
        state: validatedData.state,
        country: validatedData.country,
        pincode: validatedData.pincode,
        address: validatedData.address,
        landmark: validatedData.landmark || "",
        isDefault: shouldBeDefault,
    });
};

export const updateAddress = async (validatedData, userId, id) => {
    await connectDB();

    const address = await findUserAddress(id, userId);
    const shouldBeDefault = validatedData.isDefault === true;

    if (shouldBeDefault) {
        await clearDefaultAddresses(userId);
    }

    address.label = validatedData.label || address.label || "Others";
    address.city = validatedData.city;
    address.state = validatedData.state;
    address.country = validatedData.country;
    address.pincode = validatedData.pincode;
    address.address = validatedData.address;
    address.landmark = validatedData.landmark || "";

    if (shouldBeDefault) {
        address.isDefault = true;
    }

    await address.save();

    return address;
};

export const deleteAddress = async (id, userId) => {
    await connectDB();

    const address = await findUserAddress(id, userId);
    const wasDefault = address.isDefault;

    await address.deleteOne();

    if (wasDefault) {
        const nextAddress = await UserAddress.findOne({ user_id: userId }).sort({ updatedAt: -1 });

        if (nextAddress) {
            nextAddress.isDefault = true;
            await nextAddress.save();
        }
    }

    return address;
};

export const setDefaultAddress = async (id, userId) => {
    await connectDB();

    const address = await findUserAddress(id, userId);

    await clearDefaultAddresses(userId);

    address.isDefault = true;
    await address.save();

    return address;
};
