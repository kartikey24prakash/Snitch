import productModel from "../models/product.model.js";


export const stockOfVariant = async (productId, variantId) => {
    const product = await productModel.findOne({
        _id: productId,
        "variants._id": variantId
    })

    const variant = product?.variants?.find(variant => variant._id.toString() === variantId)

    // Fall back to base product stock if variant not found
    return variant?.stock ?? product?.stock ?? 0
}