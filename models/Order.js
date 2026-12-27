import mongoose from "mongoose";

const ORDER_STATUSES = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Out for delivery",
    "Delivered",
    "Cancelled",
];

const toPaise = (value) => Math.round(Number(value) * 100);

const orderItemSchema = new mongoose.Schema(
    {
        food_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50,
        },
        image: {
            type: String,
            trim: true,
        },
        isVeg: {
            type: Boolean,
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            max: 20,
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
    {
        status: {
            type: String,
            enum: ORDER_STATUSES,
            required: true,
        },
        at: {
            type: Date,
            required: true,
            default: Date.now,
        },
        note: {
            type: String,
            trim: true,
            maxlength: 200,
        },
        by: {
            role: {
                type: String,
                enum: ["customer", "admin", "staff"],
            },
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        },
    },
    { _id: false }
);

const deliveryAddressSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 40,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            minlength: 10,
            maxlength: 15,
        },
        dialcode: {
            type: String,
            trim: true,
            default: "91",
        },
        label: {
            type: String,
            enum: ["Home", "Office", "Parents", "Others"],
            trim: true,
        },
        address: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50,
        },
        city: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 15,
        },
        state: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 15,
        },
        country: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 15,
        },
        pincode: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 10,
            match: [/^\d+$/, "Pincode must contain only digits"],
        },
        landmark: {
            type: String,
            trim: true,
            maxlength: 50,
            validate: {
                validator: (value) => !value || value.length >= 2,
                message: "Landmark must be at least 2 characters",
            },
        },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        orderNumber: {
            type: String,
            unique: true,
            required: true,
            trim: true,
        },
        addressId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserAddress",
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items) => Array.isArray(items) && items.length > 0,
                message: "Order must contain at least one item",
            },
        },
        itemCount: {
            type: Number,
            required: true,
            min: 1,
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: true,
        },
        deliveryNote: {
            type: String,
            trim: true,
            maxlength: 250,
        },
        paymentMethod: {
            type: String,
            enum: ["COD", "UPI", "CARD"],
            default: "COD",
        },
        paymentStatus: {
            type: String,
            enum: ["Unpaid", "Paid", "Failed", "Refunded"],
            default: "Unpaid",
        },
        status: {
            type: String,
            enum: ORDER_STATUSES,
            default: "Pending",
            required: true,
        },
        statusHistory: {
            type: [statusHistorySchema],
            default: [],
        },
        estimatedDeliveryAt: {
            type: Date,
        },
        cancelledAt: {
            type: Date,
        },
        cancelReason: {
            type: String,
            trim: true,
            maxlength: 100,
        },
        cancelReasonNote: {
            type: String,
            trim: true,
            maxlength: 250,
        },
        cancelledBy: {
            role: {
                type: String,
                enum: ["customer", "admin", "staff"],
            },
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        deliveryFee: {
            type: Number,
            min: 0,
            default: 0,
        },
        tax: {
            type: Number,
            min: 0,
            default: 0,
        },
        discount: {
            type: Number,
            min: 0,
            default: 0,
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { timestamps: true }
);

orderSchema.index({ user_id: 1, createdAt: -1 });             // My Orders, "All" tab
orderSchema.index({ user_id: 1, status: 1, createdAt: -1 });  // My Orders, filtered tabs + live order
orderSchema.index({ status: 1, createdAt: -1 });

orderSchema.pre("validate", async function () {
    if (this.isNew && !this.orderNumber) {
        let serial = (await this.constructor.countDocuments()) + 1;
        let orderNumber = `QB-${String(serial).padStart(5, "0")}`;

        while (await this.constructor.findOne({ orderNumber })) {
            serial += 1;
            orderNumber = `QB-${String(serial).padStart(5, "0")}`;
        }

        this.orderNumber = orderNumber;
    }

    const items = Array.isArray(this.items) ? this.items : [];

    this.itemCount = items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    items.forEach((item, index) => {
        const expectedLine = toPaise(Number(item.quantity) * Number(item.unitPrice));

        if (expectedLine !== toPaise(item.lineTotal)) {
            this.invalidate(
                `items.${index}.lineTotal`,
                "Line total must equal quantity × unit price"
            );
        }
    });

    const expectedSubtotal = items.reduce(
        (sum, item) => sum + toPaise(item.lineTotal),
        0
    );

    if (items.length > 0 && expectedSubtotal !== toPaise(this.subtotal)) {
        this.invalidate("subtotal", "Subtotal must equal the sum of line totals");
    }

    const expectedTotal =
        toPaise(this.subtotal) -
        toPaise(this.discount || 0) +
        toPaise(this.deliveryFee || 0) +
        toPaise(this.tax || 0);

    if (expectedTotal !== toPaise(this.total)) {
        this.invalidate(
            "total",
            "Total must equal subtotal - discount + delivery fee + tax"
        );
    }

    if (this.status === "Cancelled") {
        if (!this.cancelledAt) {
            this.invalidate("cancelledAt", "Cancelled orders need a cancellation time");
        }

        if (!this.cancelledBy) {
            this.invalidate(
                "cancelledBy",
                "Cancelled orders need to record who cancelled them"
            );
        }
    }

    const history = this.statusHistory || [];
    const lastStatus = history[history.length - 1]?.status;

    if (!lastStatus || lastStatus !== this.status) {
        this.statusHistory.push({
            status: this.status || "Pending",
            at: new Date(),
        });
    }
});

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;