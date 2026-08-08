import { addItem, getCart, incrementCartItemApi, decrementCartItemApi, removeCartItemApi } from "../services/cart.api"
import { useDispatch } from "react-redux"
import { incrementCartItem, setItems, decrementCartItem, removeCartItem } from "../state/cart.slice"

export const useCart = () => {

    const dispatch = useDispatch()

    async function handleAddItem({ productId, variantId }) {
        const data = await addItem({ productId, variantId })

        return data
    }

    async function handleGetCart() {
        const data = await getCart()
        dispatch(setItems(data.cart.items))
    }

    async function handleIncrementCartItem({ productId, variantId }) {
        const data = await incrementCartItemApi({ productId, variantId })
        dispatch(incrementCartItem({ productId, variantId }))
        return data
    }

    async function handleDecrementCartItem({ productId, variantId }) {
        const data = await decrementCartItemApi({ productId, variantId })
        dispatch(decrementCartItem({ productId, variantId }))
        return data
    }

    async function handleRemoveCartItem({ productId, variantId }) {
        const data = await removeCartItemApi({ productId, variantId })
        dispatch(removeCartItem({ productId, variantId }))
        return data
    }
    
    return { handleAddItem, handleGetCart, handleIncrementCartItem, handleDecrementCartItem, handleRemoveCartItem }
}
