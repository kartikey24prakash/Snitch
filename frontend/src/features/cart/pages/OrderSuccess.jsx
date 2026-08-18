import React, { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router'
import { getOrderByReference } from '../services/order.api'

const tokens = {
    surface: '#fbf9f6',
    surfaceLow: '#f5f3f0',
    surfaceLowest: '#ffffff',
    surfaceHigh: '#eae8e5',
    surfaceHighest: '#e4e2df',
    onSurface: '#1b1c1a',
    onSurfaceVariant: '#4d463a',
    secondary: '#7A6E63',
    muted: '#B5ADA3',
    primary: '#C9A96E',
    primaryDark: '#745a27',
    outlineVariant: '#d0c5b5',
    outline: '#7f7668',
}

const formatCurrency = (amount, currency = 'INR') =>
    `${currency} ${Number(amount ?? 0).toLocaleString('en-IN')}`

const formatAttributes = (attributes = {}) => {
    const values = Object.values(attributes).filter(Boolean)
    return values.length ? values.join(' / ') : 'Standard Selection'
}

const normalizeOrder = (order, fallbackOrderId) => {
    if (!order) return null

    return {
        orderId: order.razorpay?.orderId || fallbackOrderId,
        paymentId: order.razorpay?.paymentId,
        totalPrice: order.price?.amount ?? 0,
        currency: order.price?.currency ?? 'INR',
        items: (order.orderItems ?? []).map(item => ({
            id: `${item.productId}-${item.variantId}`,
            title: item.title,
            quantity: item.quantity,
            image: item.images?.[0]?.url,
            attributes: item.attributes ? Object.fromEntries(Object.entries(item.attributes)) : {},
            price: item.price,
        })),
    }
}

const OrderSuccess = () => {
    const location = useLocation()

    const queryParams = new URLSearchParams(location.search)
    const orderId = queryParams.get('order_id') || 'SN-00000'
    const [orderSummary, setOrderSummary] = useState(location.state?.orderSummary ?? null)
    const [isLoadingOrder, setIsLoadingOrder] = useState(false)

    useEffect(() => {
        let ignore = false

        async function loadOrder() {
            if (orderSummary || !orderId || orderId === 'SN-00000') {
                return
            }

            try {
                setIsLoadingOrder(true)
                const data = await getOrderByReference(orderId)

                if (!ignore) {
                    setOrderSummary(normalizeOrder(data.order, orderId))
                }
            } catch (_error) {
                if (!ignore) {
                    setOrderSummary(null)
                }
            } finally {
                if (!ignore) {
                    setIsLoadingOrder(false)
                }
            }
        }

        loadOrder()

        return () => {
            ignore = true
        }
    }, [orderId, orderSummary])

    const items = orderSummary?.items ?? []
    const hasItems = items.length > 0
    const subtotal = orderSummary?.totalPrice ?? 0
    const currency = orderSummary?.currency ?? 'INR'
    const featuredItem = items[0]
    const estimatedArrival = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })

    return (
        <>
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
                rel="stylesheet"
            />
            <div
                className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
                style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
            >
                <main className="pt-12 lg:pt-20 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                        <div className="lg:col-span-7 space-y-12">
                            <section className="space-y-6">
                                <span
                                    className="uppercase tracking-[0.2em] text-[10px]"
                                    style={{ color: tokens.secondary }}
                                >
                                    TRANSACTION COMPLETE
                                </span>
                                <h1
                                    className="text-5xl md:text-7xl leading-tight font-light tracking-tight"
                                    style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
                                >
                                    A piece of our <br />
                                    <i className="italic">Atelier</i> is yours.
                                </h1>
                                <div className="space-y-2 mt-6">
                                    <p
                                        className="text-sm uppercase tracking-widest"
                                        style={{ color: tokens.outline }}
                                    >
                                        Order Reference
                                    </p>
                                    <p
                                        className="text-2xl"
                                        style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.primaryDark }}
                                    >
                                        #{orderId}
                                    </p>
                                </div>
                            </section>

                            <section
                                className="p-8 md:p-12 space-y-8"
                                style={{ backgroundColor: tokens.surfaceLow }}
                            >
                                <h3
                                    className="text-xl pb-4"
                                    style={{ fontFamily: "'Cormorant Garamond', serif", borderBottom: `1px solid ${tokens.outlineVariant}` }}
                                >
                                    Order Summary{hasItems ? ` (${items.length})` : ''}
                                </h3>

                                {isLoadingOrder ? (
                                    <p style={{ color: tokens.onSurfaceVariant }}>
                                        Loading your confirmed order details...
                                    </p>
                                ) : hasItems ? (
                                    <div className="space-y-6">
                                        {items.map(item => (
                                            <div key={item.id} className="flex gap-6 items-center">
                                                <div
                                                    className="w-24 h-32 flex-shrink-0 overflow-hidden"
                                                    style={{ backgroundColor: tokens.surfaceHigh }}
                                                >
                                                    {item.image ? (
                                                        <img
                                                            className="w-full h-full object-cover grayscale-[20%]"
                                                            alt={item.title}
                                                            src={item.image}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full" style={{ backgroundColor: tokens.surfaceHigh }} />
                                                    )}
                                                </div>
                                                <div className="flex-grow space-y-1">
                                                    <h4
                                                        className="text-lg"
                                                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                                                    >
                                                        {item.title}
                                                    </h4>
                                                    <p
                                                        className="text-sm uppercase tracking-tighter"
                                                        style={{ color: tokens.outline }}
                                                    >
                                                        {formatAttributes(item.attributes)}
                                                    </p>
                                                    <p
                                                        className="text-sm uppercase tracking-tighter"
                                                        style={{ color: tokens.secondary }}
                                                    >
                                                        Qty {item.quantity}
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {formatCurrency(item.price?.amount, item.price?.currency ?? currency)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: tokens.onSurfaceVariant }}>
                                        Your order has been confirmed. Order details will appear here after checkout.
                                    </p>
                                )}

                                <div
                                    className="space-y-4 pt-4"
                                    style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
                                >
                                    <div
                                        className="flex justify-between text-sm uppercase tracking-widest"
                                        style={{ color: tokens.secondary }}
                                    >
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(subtotal, currency)}</span>
                                    </div>
                                    <div
                                        className="flex justify-between text-sm uppercase tracking-widest"
                                        style={{ color: tokens.secondary }}
                                    >
                                        <span>Shipping</span>
                                        <span>Complimentary</span>
                                    </div>
                                    <div
                                        className="flex justify-between text-lg pt-2"
                                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                                    >
                                        <span>Total</span>
                                        <span style={{ color: tokens.primaryDark }}>{formatCurrency(subtotal, currency)}</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="lg:col-span-5 lg:sticky lg:top-40 space-y-12 mt-12 lg:mt-0">
                            <div className="space-y-10">
                                <div className="space-y-4">
                                    <h3
                                        className="text-xl italic"
                                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                                    >
                                        Arrival Estimate
                                    </h3>
                                    <p
                                        className="leading-relaxed"
                                        style={{ color: tokens.onSurfaceVariant }}
                                    >
                                        Your curated selection is being prepared for transit. Expected arrival by <span className="font-semibold" style={{ color: tokens.onSurface }}>{estimatedArrival}</span>.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <h3
                                        className="text-xl italic"
                                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                                    >
                                        Payment Details
                                    </h3>
                                    <p
                                        className="leading-relaxed uppercase tracking-tighter text-sm"
                                        style={{ color: tokens.onSurfaceVariant }}
                                    >
                                        Payment ID<br />
                                        {orderSummary?.paymentId || 'Will be available in your payment confirmation'}<br />
                                        {featuredItem?.title || 'Your order is now being processed'}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-4 pt-8">
                                    <Link
                                        to="/cart"
                                        className="py-5 px-8 text-center text-xs uppercase tracking-[0.2em] transition-all duration-300"
                                        style={{
                                            backgroundColor: tokens.primaryDark,
                                            color: '#ffffff',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.opacity = '0.9'
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.opacity = '1'
                                        }}
                                    >
                                        Back to Cart
                                    </Link>

                                    <Link
                                        to="/"
                                        className="py-5 px-8 text-center text-xs uppercase tracking-[0.2em] transition-all duration-300"
                                        style={{
                                            backgroundColor: 'transparent',
                                            border: `1px solid ${tokens.outline}`,
                                            color: tokens.onSurface,
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.backgroundColor = tokens.surfaceLow
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.backgroundColor = 'transparent'
                                        }}
                                    >
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>

                            <div
                                className="pt-12"
                                style={{ borderTop: `1px solid ${tokens.outlineVariant}40` }}
                            >
                                <p
                                    className="text-[10px] uppercase tracking-widest leading-loose"
                                    style={{ color: tokens.outline }}
                                >
                                    A confirmation email has been dispatched. For bespoke alterations or inquiries, please contact our private concierge.
                                </p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    )
}

export default OrderSuccess
