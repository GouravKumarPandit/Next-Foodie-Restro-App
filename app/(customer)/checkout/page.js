"use client";

import Link from "next/link";
import {
    ArrowLeft,
    CheckCircle2,
    Clock3,
    CreditCard,
    MapPin,
    Phone,
    ShoppingBag,
    Truck,
    WalletCards,
    User,
    Plus
} from "lucide-react";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import CancelButton from "@/components/ui/CancelButton";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { useCart } from "../../../context/CartContext";
import { useEffect, useRef, useState } from "react";
import ItemPlaceOrder from "../../../components/placeholder/ItemPlaceOrder";
import { toast } from "react-toastify";
import DeliveryAddress from "../../../components/checkout/DeliveryAddress";
import AddressForm from "../../../components/checkout/AddressForm";
import CartFoodRow from "../../../components/checkout/CartFoodRow";
import { getUnitPrice } from "../../../lib/utils";

const paymentOptions = [
    {
        key: "COD",
        value: "Cash on Delivery",
    },
    // UPI and Card come with online payments (Task 25). The API accepts only "COD" until then.
];

export default function CheckoutPage() {
    const router = useRouter();
    const { user, authLoading } = useAuth();
    const [placing, setPlacing] = useState(false)
    // true after a successful order, so the "empty cart → /cart" effect doesn't redirect
    const orderPlacedRef = useRef(false);
    const [userAddress, setUserAddress] = useState([]);
    const [addressLoading, setAddressLoading] = useState(true);
    const { cart, cartLoading, resetCart } = useCart();
    const [itemsLoading, setItemsLoading] = useState(false);
    const [checkoutItems, setCheckoutItems] = useState([]);
    const [editDeliveryAddress, setEditDeliveryAddress] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [editAddressData, setEditAddressData] = useState({});
    const [addAddress, setAddAddress] = useState(false);

    // Only the item total for now. Discount, delivery fee and tax come with the preview API (Task 8).
    const [subtotal, setSubTotal] = useState(0);

    const [deliveryNote, setDeliveryNote] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");

    const hasUnavailableItems = checkoutItems.some((item) => item.unavailable);

    const handleSetEditAddress = () => {
        setEditDeliveryAddress(true);
        const editAddress = userAddress.find((address) => address._id === selectedAddress);
        setEditAddressData(editAddress);
    }

    const handleAddNewAddress = () => {
        setEditAddressData({});
        setAddAddress(true);
        setEditDeliveryAddress(true);
    }

    // Used by both Save and Cancel, so the form state is always reset in one place
    const closeAddressForm = () => {
        setAddAddress(false);
        setEditAddressData({});
        setEditDeliveryAddress(false);
    }

    const handlePlaceOrder = async (event) => {
        event.preventDefault();
        if(placing) return;

        if (!selectedAddress) {
            toast.error("Please select address!");
            return;
        }

        try {
            setPlacing(true);

            const placeOrder = {
                addressId: selectedAddress,
                deliveryNote,
                paymentMethod
            }

            const response = await fetch('/api/orders', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(placeOrder)
            });

            const result = await response.json();

            if (!response.ok) {
                // Show the first validation message (e.g. delivery note too long) if there is one
                toast.error(result.errors?.[0]?.message || result.message);
                return;
            }

            if (result.success) {
                orderPlacedRef.current = true; // set BEFORE resetCart empties the cart
                resetCart(); // the server already emptied the cart in the DB, so only clear it locally
                toast.success(result.message);
                // TODO: go to the order success page /orders/[id] when it exists (Tasks 10 & 12)
                router.push("/");
            }
        } catch (error) {
            console.log("Place Order Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally{
            setPlacing(false);
        }
    }

    const getUserAddress = async () => {
        try {
            const response = await fetch("/api/customer/address");
            const result = await response.json();

            if (!response.ok || !result.success || !result.data) {
                toast.error(result?.message || "Failed to get address!");
                return;
            }

            setUserAddress(result.data);

            const defaultAddress = result.data.find(address => address.isDefault);

            // Keep the user's current choice; pick the default only when nothing is selected yet
            setSelectedAddress(
                prev => prev ?? defaultAddress?._id ?? result.data[0]?._id ?? null
            );
        } catch (error) {
            console.log("Get Address Error >> ", error);
            toast.error("Failed to get address!");
        } finally {
            setAddressLoading(false);
        }
    }

    useEffect(() => {
        if (authLoading) return;

        getUserAddress();
    }, [authLoading])

    useEffect(() => {
        if (cartLoading || orderPlacedRef.current) return;

        if (!cart.length) {
            router.push("/cart");
            return;
        }

        const loadCartFoods = async () => {
            setItemsLoading(true);

            try {
                const foodData = await Promise.all(
                    cart.map(async (item) => {
                        const response = await fetch(`/api/foods/${item.food_id}`);
                        const result = await response.json();
    
                        if (!response.ok || !result.success || !result.data) {
                            return {
                                _id: item.food_id,
                                food_id: item.food_id,
                                name: "This item is no longer available",
                                quantity: item.quantity,
                                unavailable: true,
                            };
                        }
    
                        return {
                            ...result.data,
                            food_id: item.food_id,
                            quantity: item.quantity,
                            unavailable: result.data.isActive === false || result.data.isAvailable === false,
                        };
                    })
                );
    
                const totalPrice = foodData.reduce((sum, food) => {
                    if (food.unavailable) return sum;
                    return sum + getUnitPrice(food) * food.quantity;
                }, 0);
    
                setCheckoutItems(foodData);
                setSubTotal(totalPrice);
            } catch (error) {
                console.log("Load Checkout Items Error >> ", error);
                toast.error("Failed to load your order items!");
            } finally {
                setItemsLoading(false);
            }
        }

        loadCartFoods();
    }, [cart, cartLoading, router]);

    return (
        <main className="min-h-screen bg-gray-50">
            {/* Header */}
            <section className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                                <CreditCard
                                    size={17}
                                    className="text-orange-500"
                                />

                                <span>Checkout</span>
                            </div>

                            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                Complete Your Order
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Enter your delivery details and choose your
                                preferred payment method.
                            </p>
                        </div>

                        <Link
                            href="/cart"
                            className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                        >
                            <ArrowLeft size={17} />
                            Back to Cart
                        </Link>
                    </div>
                </div>
            </section>

            {/* Checkout Content */}
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                    {/* Left */}
                    <div className="space-y-6 lg:col-span-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-4">
                            <div className="border-b border-gray-100 flex justify-between pb-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                        <MapPin size={19} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Delivery Address
                                        </h2>

                                        <p className="mt-0.5 text-sm text-gray-500">
                                            Where should we deliver your order?
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Address Details */}
                            {
                                <div className="mt-3 space-y-2">
                                    {user ? (
                                        <>
                                            <div className="space-y-3">
                                                {/* User Details */}
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        <User size={18} className="text-gray-500" />
                                                        <span className="text-sm font-semibold text-gray-900">
                                                            {[user.first_name, user.last_name].filter(Boolean).join(" ")}
                                                        </span>
                                                    </div>

                                                    {user.phone && (
                                                        <div className="flex items-center gap-2">
                                                            <Phone size={14} className="text-gray-400" />
                                                            <span className="text-sm text-gray-600">
                                                                {[user.dialcode && `+${user.dialcode}`, user.phone]
                                                                    .filter(Boolean).join(" - ")}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {
                                                    editDeliveryAddress ?
                                                        <div className="space-y-5 pt-5">
                                                            <AddressForm 
                                                                editAddressData={editAddressData} 
                                                                addAddress={addAddress}

                                                                onSaved={(savedAddress) => {
                                                                    getUserAddress();                     // reload the list
                                                                    setSelectedAddress(savedAddress._id); // select the address just added or edited
                                                                    closeAddressForm();
                                                                }}
                                                                onCancel={closeAddressForm}
                                                            />
                                                        </div>
                                                    :
                                                        addressLoading ?
                                                        (
                                                            <div className="animate-pulse space-y-3">
                                                                <div className="h-24 w-full rounded-xl bg-gray-200" />
                                                                <div className="h-24 w-full rounded-xl bg-gray-200" />
                                                            </div>
                                                        )
                                                        :
                                                        userAddress.length > 0 ? 
                                                        (
                                                            <div className="space-y-3">
                                                                {userAddress.map((address) => {

                                                                    return <DeliveryAddress 
                                                                                key={address._id} 
                                                                                address={address} 
                                                                                selectedAddress={selectedAddress}
                                                                                setSelectedAddress={setSelectedAddress}
                                                                                setEditDeliveryAddress={handleSetEditAddress}
                                                                            />
                                                                })}

                                                                <button
                                                                    type="button"
                                                                    onClick={handleAddNewAddress}
                                                                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-orange-300 bg-orange-50/50 px-4 py-3 text-sm font-semibold text-orange-600 transition hover:border-orange-500 hover:bg-orange-50"
                                                                >
                                                                    <Plus size={18} />
                                                                    Add New Address
                                                                </button>
                                                            </div>
                                                        )
                                                        :
                                                        (
                                                            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center">
                                                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
                                                                    <MapPin size={26} className="text-orange-500" />
                                                                </div>

                                                                <h3 className="mt-4 text-base font-semibold text-gray-900">
                                                                    No delivery address found
                                                                </h3>

                                                                <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                                                                    You haven&apos;t added any delivery address yet.
                                                                    Add an address to continue with your order.
                                                                </p>

                                                                <button
                                                                    type="button"
                                                                    onClick={handleAddNewAddress}
                                                                    className="mt-5 cursor-pointer inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                                                                >
                                                                    <Plus size={17} /> Add New Address
                                                                </button>
                                                            </div> 
                                                        )                                               
                                                }
                                            </div> 
                                        </>
                                    ) : (
                                        <div className="animate-pulse space-y-3">
                                            <div className="h-4 w-40 rounded bg-gray-200" />
                                            <div className="h-4 w-32 rounded bg-gray-200" />
                                            <div className="h-3 w-full rounded bg-gray-200" />
                                            <div className="h-3 w-3/4 rounded bg-gray-200" />
                                        </div>
                                    )}
                                </div>
                            }
                        </div>

                        {/* Delivery Instructions */}
                        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 p-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                        <Truck size={19} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Delivery Instructions
                                        </h2>

                                        <p className="mt-0.5 text-sm text-gray-500">
                                            Add instructions for the delivery
                                            partner.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Delivery Note
                                </label>

                                <textarea
                                    rows={4}
                                    maxLength={250}
                                    value={deliveryNote}
                                    onChange={(e) => setDeliveryNote(e.target.value)}
                                    placeholder="Example: Please call me when you arrive..."
                                    className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
                                />

                                <p className="mt-2 text-xs text-gray-400">
                                    Optional
                                </p>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 p-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                        <WalletCards size={19} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Payment Method
                                        </h2>

                                        <p className="mt-0.5 text-sm text-gray-500">
                                            Choose how you want to pay.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 p-5">
                                <Select
                                    label="Payment Method"
                                    options={paymentOptions}
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    placeholder="Choose payment method"
                                />

                                {/* Selected Payment Preview */}
                                <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm">
                                            <CreditCard size={17} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">
                                                Cash on Delivery
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-gray-600">
                                                Pay the delivery partner when
                                                your order arrives.
                                            </p>
                                        </div>

                                        <CheckCircle2
                                            size={18}
                                            className="ml-auto shrink-0 text-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right - Order Summary */}
                    <aside className="lg:sticky lg:top-6">
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            {/* Header */}
                            <div className="border-b border-gray-100 p-5">
                                <div className="flex items-center gap-2">
                                    <ShoppingBag
                                        size={19}
                                        className="text-orange-500"
                                    />

                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Your Order
                                    </h2>
                                </div>

                                <p className="mt-1 text-sm text-gray-500">
                                    {checkoutItems.length} items
                                </p>
                            </div>

                            {/* Items */}
                            <div className="divide-y divide-gray-100">
                                {
                                    (cartLoading || itemsLoading) ?
                                        <ItemPlaceOrder />
                                    :
                                        checkoutItems.map((item) => (
                                            <CartFoodRow key={item._id} item={item} />
                                        ))
                                }
                            </div>

                            {/* Price Details */}
                            <div className="border-t border-gray-100 p-5">
                                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                                    Price Details
                                </h3>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">
                                            Subtotal
                                        </span>

                                        <span className="font-medium text-gray-900">
                                            ₹{subtotal}
                                        </span>
                                    </div>

                                    {/* Discount, Delivery Fee and Tax rows come back with the preview API (Task 8) */}

                                    <div className="border-t border-dashed border-gray-200 pt-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-base font-semibold text-gray-900">
                                                    Total
                                                </p>

                                            </div>

                                            <p className="text-2xl font-bold text-orange-600">
                                                ₹{subtotal}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Place Order */}
                                <Button
                                    disabled={placing || !selectedAddress || authLoading || itemsLoading || hasUnavailableItems}
                                    type="button"
                                    className="mt-5 w-full py-3"
                                    onClick={handlePlaceOrder}
                                    label={placing ? "Placing..." : `Place Order · ₹${subtotal}`}
                                />

                                {hasUnavailableItems && (
                                    <p className="mt-2 text-center text-xs font-medium text-red-500">
                                        Remove unavailable items from your cart to continue.
                                    </p>
                                )}

                                {!addressLoading && !selectedAddress && (
                                    <p className="mt-2 text-center text-xs font-medium text-red-500">
                                        Add a delivery address to continue.
                                    </p>
                                )}

                                <CancelButton
                                    href="/cart"
                                    className="mt-2 w-full justify-center"
                                    label="Back to Cart"
                                />
                            </div>

                            {/* Info */}
                            <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                                <div className="flex items-start gap-3">
                                    <Clock3
                                        size={17}
                                        className="mt-0.5 shrink-0 text-orange-500"
                                    />

                                    <div>
                                        <p className="text-xs font-semibold text-gray-800">
                                            Estimated delivery
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Your order should arrive in
                                            approximately 30–45 minutes.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}