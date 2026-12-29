import { useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";

export const useReorder = () => {
    const router = useRouter();
    const [isReordering, setIsReordering] = useState(false);
    const { syncCart } = useCart();
    
    const reorder = async (orderId) => {
        setIsReordering(true);
        try {
            const response = await fetch(`/api/orders/${orderId}/reorder`, { method: "POST" });
            const result = await response.json();
    
            if (!response.ok) {
                toast.error(result.errors?.[0]?.message || result.message);
    
                return;
            }
    
            if (result.success) {
                const { cart, unavailableItems, addedCount  } = result.data;
                syncCart(cart);
                toast.success(`${addedCount} ${addedCount === 1 ? "item" : "items"} added to your cart`);
                if(unavailableItems.length){
                    const names = unavailableItems.map((food) => food.name)
                    toast.warning(`${names.join(", ")} ${names.length === 1 ? "is" : "are"} not available right now.`)
                }
                router.push("/cart");
            }
        } catch (error) {
            console.log("Re-Order Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        } finally{
            setIsReordering(false);
        }
    }

    return { reorder, isReordering }
}