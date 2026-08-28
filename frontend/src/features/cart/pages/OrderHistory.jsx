import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getOrders, cancelOrderApi } from '../services/order.api'
import OrderStatusStepper from '../components/OrderStatusStepper'
import Skeleton from '../../Shared/Components/Skeleton'
import EmptyState from '../../Shared/Components/EmptyState'
import { useToast } from '../../Shared/context/ToastContext'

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
    const { showToast } = useToast()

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
            showToast('Order cancelled successfully', 'info')
        } catch (_err) {
            showToast('Failed to cancel order', 'error')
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
                    <div className="mb-12 space-y-3">
                        <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: tokens.secondary }}>
                            Your Acquisitions
                        </p>
                        <h1 className="text-5xl md:text-6xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>
                            Order History
                        </h1>
                        <p style={{ color: tokens.onSurfaceVariant }}>
                            Every confirmed piece is tracked and archived here following payment completion.
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="space-y-6">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <Skeleton key={i} variant="order-card" />
                            ))}
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="p-10" style={{ backgroundColor: tokens.surfaceLow }}>
                            <EmptyState
                                icon="receipt"
                                title="No confirmed orders yet."
                                description="Once checkout is completed successfully, your acquired pieces will appear in this history."
                                action={{ label: "Start Shopping", to: "/" }}
                            />
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {orders.map(order => (
                                <section key={order._id} className="p-6 md:p-8 space-y-6" style={{ backgroundColor: tokens.surfaceLow }}>
                                    
                                    {/* Order Header */}
                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4" style={{ borderBottom: `1px solid ${tokens.outlineVariant}`, paddingBottom: '1.25rem' }}>
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: tokens.secondary }}>
                                                Order Reference
                                            </p>
                                            <h2 className="text-2xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.primaryDark }}>
                                                #{order.razorpay?.orderId || order._id}
                                            </h2>
                                            <p className="text-xs" style={{ color: tokens.muted }}>Placed on {formatDate(order.createdAt)}</p>
                                        </div>

                                        <div className="text-right space-y-1">
                                            <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: tokens.secondary }}>Total Paid</p>
                                            <p className="text-lg font-medium" style={{ color: tokens.onSurface }}>
                                                {formatCurrency(order.price?.amount, order.price?.currency)}
                                            </p>
                                            {order.status === 'confirmed' && (
                                                <button
                                                    onClick={() => handleCancel(order._id)}
                                                    className="text-[10px] uppercase tracking-[0.18em] underline cursor-pointer hover:opacity-80"
                                                    style={{ color: '#8b2a2a' }}
                                                >
                                                    Cancel Order
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* ── Status Progress Stepper ── */}
                                    <div className="py-2 px-2" style={{ backgroundColor: tokens.surface, border: `1px solid ${tokens.surfaceHighest}` }}>
                                        <OrderStatusStepper status={order.status} />
                                    </div>

                                    {/* Delivery Address (if provided) */}
                                    {order.shippingAddress && (
                                        <div className="text-xs p-4 border" style={{ backgroundColor: tokens.surface, borderColor: tokens.surfaceHighest }}>
                                            <p className="text-[9px] uppercase tracking-[0.18em] font-medium mb-1" style={{ color: tokens.secondary }}>
                                                Shipping Destination
                                            </p>
                                            <p style={{ color: tokens.onSurface }}>
                                                {order.shippingAddress.fullname && <span className="font-medium">{order.shippingAddress.fullname} · </span>}
                                                {order.shippingAddress.line1}, {order.shippingAddress.line2 && `${order.shippingAddress.line2}, `}
                                                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                                                {order.shippingAddress.phone && ` · Tel: ${order.shippingAddress.phone}`}
                                            </p>
                                        </div>
                                    )}

                                    {/* Items List */}
                                    <div className="space-y-4 pt-2">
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
