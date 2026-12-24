import connectDB from "../lib/db";
import Cart from "../models/Cart";
import Order from "../models/Order";
import { AppError } from "../lib/errors";
import { getUnitPrice } from "../lib/utils";
import "../models/Food"; // registers the Food model so .populate("food_id") works
import { findUserAddress } from "./address.service";

export const getAllOrders = async () => {
    // For Admin and Staff
    await connectDB();

    const allOrders = await Order.find().lean();

    return allOrders;
}

export const getCustomerOrders = async (userId) => {
    await connectDB();

    const customerOrders = await Order.find({ user_id: userId }).lean();

    return customerOrders;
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
    // TODO: wrap Order.create + Cart.deleteMany in a transaction once the DB is a replica set
    // (MongoDB Atlas). Without it, if deleteMany fails, the order exists but the cart stays full.
    await Cart.deleteMany({ user_id: user._id });

    return newOrder;
}
