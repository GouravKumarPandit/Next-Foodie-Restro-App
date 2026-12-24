import { z } from "zod";

const objectId = (label) =>
    z
        .string({
            error: `${label} is required`,
        })
        .regex(/^[a-fA-F0-9]{24}$/, `${label} is invalid`);

// The client sends only its choices. Items, prices and the address snapshot
// are built on the server from the DB (see placeOrder in order.service.js).
const orderSchema = z.object({
    addressId: objectId("Address"),

    deliveryNote: z
        .string({
            error: "Delivery note must be a string",
        })
        .trim()
        .max(250, "Delivery note cannot exceed 250 characters")
        .optional(),

    // Add "UPI" and "CARD" with online payments (Task 25).
    paymentMethod: z.enum(["COD"], {
        error: "Only Cash on Delivery is available right now",
    }),
});

export { orderSchema };
