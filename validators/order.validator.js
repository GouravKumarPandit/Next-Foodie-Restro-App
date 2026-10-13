import { z } from "zod";
import { addressSchema } from "./address.validator";

const requiredString = (label) =>
    z
        .string({
            error: (issue) =>
                issue.input === undefined
                    ? `${label} is required`
                    : `${label} must be a string`,
        })
        .trim()
        .min(1, { error: `${label} is required`, abort: true });

const objectId = (label) =>
    z
        .string({
            error: `${label} is required`,
        })
        .regex(/^[a-fA-F0-9]{24}$/, `${label} is invalid`);

const orderItemSchema = z.object({
    food_id: objectId("Food"),
    quantity: z
        .number({
            error: "Quantity must be a number",
        })
        .int("Quantity must be a whole number")
        .min(1, "Quantity must be at least 1")
        .max(20, "Maximum quantity allowed is 20"),
});

const orderDeliveryAddressSchema = addressSchema
    .omit({ isDefault: true })
    .extend({
        fullName: requiredString("Full name")
            .min(2, "Full name must be at least 2 characters")
            .max(40, "Full name cannot exceed 40 characters"),

        phone: requiredString("Phone")
            .min(10, "Phone must be at least 10 characters")
            .max(15, "Phone cannot exceed 15 characters")
            .regex(/^\d+$/, "Phone must contain only digits"),

        dialcode: z
            .string({
                error: "Dial code must be a string",
            })
            .trim()
            .min(1, "Dial code is required")
            .max(5, "Dial code cannot exceed 5 characters")
            .optional(),
    });

const orderSchema = z.object({
    addressId: objectId("Address").optional(),

    items: z
        .array(orderItemSchema)
        .min(1, "Order must contain at least one item"),

    deliveryAddress: orderDeliveryAddressSchema,

    deliveryNote: z
        .string({
            error: "Delivery note must be a string",
        })
        .trim()
        .max(250, "Delivery note cannot exceed 250 characters")
        .optional(),

    paymentMethod: z.enum(["COD", "UPI", "CARD"], {
        error: "Payment method must be COD, UPI, or CARD",
    }),
});

export { orderSchema };
