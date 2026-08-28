/**
 * Returns true when a product has no purchasable stock.
 * A product is out of stock if:
 *   - it has variants and ALL variants have stock === 0
 *   - OR it has no variants and product.stock === 0
 */
export function isOutOfStock(product) {
    if (!product) return false
    if (product.variants && product.variants.length > 0) {
        return product.variants.every(v => (v.stock ?? 0) === 0)
    }
    return (product.stock ?? 0) === 0
}
