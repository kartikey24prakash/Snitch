import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getOrders, cancelOrderApi } from '../services/order.api'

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

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
})

const formatAttributes = (attributes = {}) => {
    const values = Object.values(attributes).filter(Boolean)
    return values.length ? values.join(' / ') : 'Standard Selection'
}

const OrderHistory = () => {
    const [orders, setOrders] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let ignore = false

        async function loadOrders() {
            try {
                const data = await getOrders()
                if (!ignore) {
                    setOrders(data.orders ?? [])
                }
            } catch (_error) {
                if (!ignore) {
                    setOrders([])
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false)
                }
            }
        }

        loadOrders()

        return () => {
            ignore = true
        }
    }, [])

    async function handleCancel(orderId) {
        try {
            await cancelOrderApi(orderId)
            setOrders(prev => prev.map(o =>
                o._id === orderId ? { ...o, status: 'cancelled' } : o
            ))
        } catch (_err) {
            // silent — status stays unchanged
        }
    }

    return (
        <>
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
                rel="stylesheet"
            />
            <div className="min-h-screen pb-24" style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}>
                <main className="max-w-6xl mx-auto px-6 md:px-12 lg:px-24 pt-12 lg:pt-20">
                    <div className="mb-10 space-y-3">
                        <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: tokens.secondary }}>
                            Your Orders
                        </p>
                        <h1 className="text-5xl md:text-6xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>
                            Order History
                        </h1>
                        <p style={{ color: tokens.onSurfaceVariant }}>
                            Every confirmed purchase is saved here after payment completes.
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="p-8" style={{ backgroundColor: tokens.surfaceLow, color: tokens.onSurfaceVariant }}>
                            Loading your orders...
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="p-10 space-y-4" style={{ backgroundColor: tokens.surfaceLow }}>
                            <p className="text-3xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>
                                No confirmed orders yet.
                            </p>
                            <p style={{ color: tokens.onSurfaceVariant }}>
                                Once checkout is completed successfully, your order will move from the cart into this history page.
                            </p>
                            <Link
                                to="/"
                                className="inline-block px-8 py-4 text-[11px] uppercase tracking-[0.2em]"
                                style={{ backgroundColor: tokens.onSurface, color: tokens.surface }}
                            >
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {orders.map(order => (
                                <section key={order._id} className="p-6 md:p-8 space-y-6" style={{ backgroundColor: tokens.surfaceLow }}>
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" style={{ borderBottom: `1px solid ${tokens.outlineVariant}`, paddingBottom: '1rem' }}>
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: tokens.secondary }}>
                                                Order Reference
                                            </p>
                                            <h2 className="text-2xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.primaryDark }}>
                                                #{order.razorpay?.orderId || order._id}
                                            </h2>
                                        </div>
                                        <div className="text-sm space-y-1" style={{ color: tokens.onSurfaceVariant }}>
                                            <p>Placed on {formatDate(order.createdAt)}</p>
                                            <p>Status: <span style={{ color: tokens.onSurface }}>{order.status}</span></p>
                                            <p>Total: <span style={{ color: tokens.onSurface }}>{formatCurrency(order.price?.amount, order.price?.currency)}</span></p>
                                            {order.status === 'confirmed' && (
                                                <button
                                                    onClick={() => handleCancel(order._id)}
                                                    className="mt-2 text-[10px] uppercase tracking-[0.18em] underline"
                                                    style={{ color: '#c0392b' }}
                                                >
                                                    Cancel Order
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {(order.orderItems ?? []).map(item => (
                                            <div key={`${order._id}-${item.productId}-${item.variantId}`} className="flex gap-4 md:gap-6 items-center">
                                                <div className="w-20 h-24 overflow-hidden flex-shrink-0" style={{ backgroundColor: tokens.surfaceHigh }}>
                                                    {item.images?.[0]?.url ? (
                                                        <img src={item.images[0].url} alt={item.title} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full" style={{ backgroundColor: tokens.surfaceHigh }} />
                                                    )}
                                                </div>
                                                <div className="flex-1 space-y-1">
                                                    <h3 className="text-lg" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>
                                                        {item.title}
                                                    </h3>
                                                    <p className="text-[11px] uppercase tracking-[0.15em]" style={{ color: tokens.outline }}>
                                                        {formatAttributes(item.attributes ? Object.fromEntries(Object.entries(item.attributes)) : {})}
                                                    </p>
                                                    <p className="text-[11px] uppercase tracking-[0.15em]" style={{ color: tokens.secondary }}>
                                                        Qty {item.quantity}
                                                    </p>
                                                </div>
                                                <p className="text-sm font-medium" style={{ color: tokens.onSurface }}>
                                                    {formatCurrency(item.price?.amount, item.price?.currency)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </>
    )
}

export default OrderHistory
