import connectDB from "../lib/db";
import Cart from "../models/Cart";
import Order from "../models/Order";
import { AppError } from "../lib/errors";
import { getUnitPrice } from "../lib/utils";
import { findUserAddress } from "./address.service";
import { ACTIVE_STATUSES, CANCELLABLE_STATUSES, isActiveOrder } from "../lib/orderStatus";
import Food from "../models/Food";
import { mergeItemsIntoCart } from "./cart.service";

export const getAllOrders = async () => {
    // For Admin and Staff
    await connectDB();

    const allOrders = await Order.find().lean();

    return allOrders;
}

// Tab key (already validated by orderListQuerySchema) -> MongoDB status filter. "all" has no filter.
const STATUS_FILTERS = {
    active: { $in: ACTIVE_STATUSES },
    delivered: "Delivered",
    cancelled: "Cancelled",
};

// Escapes regex special characters, so user input is matched as plain text.
// Without it, a search like "(a+)+$" is run as a pattern and can hang the DB (ReDoS).
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getCustomerOrderDetail = async (user, id) => {
    await connectDB();

    const order = await Order.findOne({ _id: id, user_id: user._id }).lean();

    if(!order){
        throw new AppError(404, "Order not found!");
    }

    return order; 
}

export const getCustomerOrders = async (userId, { status, search }) => {
    await connectDB();

    // List query: changes with the tab and the search box.
    const query = { user_id: userId };
    if (STATUS_FILTERS[status]) {
        query.status = STATUS_FILTERS[status];
    }
    if (search) {
        query.orderNumber = { $regex: escapeRegex(search), $options: "i" };
    }

    // The counts, total spent and live order describe ALL of the user's orders,
    // so they don't change when the user switches tab or searches.
    const [customerOrders, statusGroups, liveOrder] = await Promise.all([
        Order.find(query).sort({ createdAt: -1 }).lean(),
        Order.aggregate([
            // aggregate doesn't cast types: userId must be an ObjectId (user._id already is).
            { $match: { user_id: userId } },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                    spent: { $sum: "$total" },
                },
            },
        ]),
        Order.findOne({ user_id: userId, status: { $in: ACTIVE_STATUSES } })
            .sort({ createdAt: -1 })
            .lean(),
    ]);

    const allStatusCount = { all: 0, active: 0, delivered: 0, cancelled: 0 };
    let totalSpent = 0;

    statusGroups.forEach((group) => {
        allStatusCount.all += group.count;
        if (isActiveOrder(group._id)) {
            allStatusCount.active += group.count;
        } else if (group._id === "Delivered") {
            allStatusCount.delivered += group.count;
            totalSpent = group.spent;
        } else if (group._id === "Cancelled") {
            allStatusCount.cancelled += group.count;
        }
    });

    return {
        customerOrders,
        allStatusCount,
        totalSpent,
        liveOrder,
    };
}

export const placeOrder = async (user, body) => {
    await connectDB();

    const { addressId, deliveryNote, paymentMethod } = body;

    // Checks ID format (400) and ownership (404), so users can't order to someone else's address.
    const userAddress = await findUserAddress(addressId, user._id);

    const cartItems = await Cart.find({ user_id: user._id }).populate("food_id").lean();
    if(!cartItems.length){
        throw new AppError(400, "Your cart is empty");
    }

    const userName = [user.first_name, user.last_name].filter(Boolean).join(" ");
    const ordersItems = [];

    // Creating a order object and pushing it into the array. 
    cartItems.forEach((item) => {
        if (!item?.food_id || !item?.food_id.isActive || !item?.food_id.isAvailable){
            throw new AppError(409, `${item?.food_id?.name ?? "An item"} is no longer available. Please update your cart.`);
        }
        const orderInfo = {
            food_id: item?.food_id._id,
            name: item?.food_id.name,
            image: item?.food_id.image,
            isVeg: item?.food_id.isVeg,
            quantity: item?.quantity,
            unitPrice: getUnitPrice(item?.food_id),
            lineTotal: getUnitPrice(item?.food_id) * item?.quantity,
        };

        ordersItems.push(orderInfo);
    })

    // Calculating the total price 
    const totalPrice = ordersItems.reduce((sum, order) => {
        return sum + order.lineTotal;
    }, 0);

    // Creating the delivery address object 
    const deliveryAddress = {
        fullName: userName,
        phone: user.phone,
        dialcode: user.dialcode,
        label: userAddress.label,
        address: userAddress.address,
        city: userAddress.city,
        state: userAddress.state,
        country: userAddress.country,
        pincode: userAddress.pincode,
        landmark: userAddress.landmark,
    };

    const statusHistory = {
        status: "Pending",
        at: Date.now(),
        note: "Order Placed!",
        by: {
            role: "customer",
            userId: user._id,
        },
    }

    const estimatedDeliveryTime = new Date(
        Date.now() + 30 * 60 * 1000
    );

    const newOrder = await Order.create({
        user_id: user._id,
        addressId: userAddress._id,
        items: ordersItems,
        deliveryAddress,
        deliveryNote,
        paymentMethod,
        paymentStatus: "Unpaid",
        status: "Pending",
        statusHistory,
        estimatedDeliveryAt: estimatedDeliveryTime,
        subtotal: totalPrice,
        deliveryFee: 0,
        tax: 0,
        discount: 0,
        total: totalPrice,
    });

    // Clear Cart
    await Cart.deleteMany({ user_id: user._id });

    return newOrder;
}

export const cancelOrder = async (user, body, id) => {
    await connectDB();

    const statusHistory = {
        status: "Cancelled",
        note: body.cancelReasonNote,
        at: new Date(),
        by: {
            role: "customer",
            userId: user._id
        }
    }

    const order = await Order.findOneAndUpdate(
        {
            _id: id,
            user_id: user._id,
            status: {
                $in: CANCELLABLE_STATUSES
            }
        },
        {
            $set: {
                status: "Cancelled",
                cancelledAt: new Date(),
                cancelReason: body.cancelReason,
                cancelReasonNote: body.cancelReasonNote,
                cancelledBy: {
                    role: "customer",
                    userId: user._id
                }
            },
            $push: {
                statusHistory: statusHistory
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!order) {
        throw new AppError(404, "Order not found or cannot be cancelled");
    }

    return order;
}

export const reorderItems = async (user, orderId) => {
    await connectDB();

    const order = await Order.findOne({ _id: orderId, user_id: user._id }).lean();

    if(!order)  {
        throw new AppError(404, "Order not found!");
    }

    if(isActiveOrder(order.status)) {
        throw new AppError(409, "This order is still in progress!");
    }

    const foodIds = order.items.map((item) => item.food_id);
    const foodItems = await Food.find({ 
        _id: { $in: foodIds },
        isActive: true, 
        isAvailable: true
    }).select("_id").lean();

    if(!foodItems.length) {
        throw new AppError(409, "Sorry! None of the items from your previous order are currently available. Explore our menu to find something else.!");
    }

    const availableFood = new Set(foodItems.map((item) => item._id.toString()));
    const unavailableItems = [];
    const cartItems = [];

    order.items.forEach((item) => {
        if(availableFood.has(item.food_id.toString())) {
            const items = {
                food_id: item.food_id,
                quantity: item.quantity
            }
    
            cartItems.push(items);
        } else{
            unavailableItems.push({ name: item.name })
        }
    });

    const mergedCart = await mergeItemsIntoCart(cartItems, user._id);

    return {
        cart: mergedCart,
        unavailableItems: unavailableItems,
        addedCount: cartItems.length
    };
}
