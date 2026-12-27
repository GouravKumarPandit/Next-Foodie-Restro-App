import { z } from "zod";
import { CANCEL_REASON } from "../lib/orderStatus";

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

// Query string of GET /api/orders. Unknown tab values are rejected (400)
// instead of silently returning every order.
const orderListQuerySchema = z.object({
    status: z
        .enum(["all", "active", "delivered", "cancelled"], {
            error: "Invalid order status filter",
        })
        .default("all"),

    search: z
        .string()
        .trim()
        .max(20, "Search cannot exceed 20 characters")
        .default(""),
});

const cancelOrderSchema = z.object({
    cancelReason: z.enum(CANCEL_REASON.map((reason) => reason.key), { error: "Invalid cancel reason" }),
    
    cancelReasonNote: z
        .string()
        .trim()
        .max(250, "Cancel reason cannot exceed 250 characters")
        .optional(),
});

export { orderSchema, orderListQuerySchema, cancelOrderSchema };
