import { createProduct, getSellerProduct, getAllProducts ,getProductById, addProductVariant} from "../service/product.api"
import { useDispatch } from "react-redux"
import { setSellerProducts, setProducts, setTotalProducts } from "../state/product.slice"



export const useProduct = () => {

    const dispatch = useDispatch()

    async function handleCreateProduct(formData) {
        const data = await createProduct(formData)
        return data.product
    }

    async function handleGetSellerProduct() {
        const data = await getSellerProduct()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    async function handleGetAllProducts({ search = '', page = 1, limit = 20 } = {}) {
        const data = await getAllProducts({ search, page, limit })
        dispatch(setProducts(data.products || []))
        if (data.total !== undefined) {
            dispatch(setTotalProducts(data.total))
        }
        return data
    }

    async function handleGetProductById(productId) {
        const data = await getProductById(productId)
        return data.product
    }

    async function handleAddProductVariant(productId, newProductVariant) {
        const data = await addProductVariant(productId, newProductVariant)
        return data
    }

    return { handleCreateProduct, handleGetSellerProduct, handleGetAllProducts, handleGetProductById ,handleAddProductVariant}
}