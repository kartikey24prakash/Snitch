import React, { useEffect, useState } from 'react'

const typeStyles = {
    success: { backgroundColor: '#1b1c1a', color: '#fbf9f6' },
    error:   { backgroundColor: '#8b2a2a', color: '#fbf9f6' },
    info:    { backgroundColor: '#C9A96E', color: '#1b1c1a' },
}

function ToastItem({ toast, onRemove }) {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const raf = requestAnimationFrame(() => setVisible(true))
        return () => cancelAnimationFrame(raf)
    }, [])

    return (
        <div
            className="flex items-center justify-between gap-4 px-5 py-4 transition-all duration-300 shadow-lg"
            style={{
                ...typeStyles[toast.type] || typeStyles.info,
                minWidth: '280px',
                maxWidth: '360px',
                transform: visible ? 'translateX(0)' : 'translateX(120%)',
                opacity: visible ? 1 : 0,
                fontFamily: "'Inter', sans-serif",
            }}
        >
            <span className="text-[10px] uppercase tracking-[0.18em] font-medium leading-relaxed">
                {toast.message}
            </span>
            <button
                onClick={() => onRemove(toast.id)}
                className="text-lg leading-none flex-shrink-0 cursor-pointer"
                style={{ opacity: 0.6 }}
                onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                aria-label="Dismiss"
            >
                ×
            </button>
        </div>
    )
}

export default function ToastContainer({ toasts, onRemove }) {
    if (!toasts || toasts.length === 0) return null

    return (
        <div
            className="fixed bottom-8 right-8 z-50 flex flex-col gap-3"
            style={{ pointerEvents: 'none' }}
        >
            {toasts.map(toast => (
                <div key={toast.id} style={{ pointerEvents: 'auto' }}>
                    <ToastItem toast={toast} onRemove={onRemove} />
                </div>
            ))}
        </div>
    )
}
