import React from 'react'
import { Link } from 'react-router'

const icons = {
    hanger: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M32 12a6 6 0 0 1 6 6c0 3-2 5-6 7L8 40h48L34 25c-2-1-2-3 0-4" />
            <line x1="32" y1="6" x2="32" y2="12" />
            <path d="M12 40v6a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4v-6" />
        </svg>
    ),
    box: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 20l24-12 24 12v24L32 56 8 44V20z" />
            <path d="M8 20l24 12 24-12" />
            <line x1="32" y1="32" x2="32" y2="56" />
            <path d="M20 14l24 12" />
        </svg>
    ),
    bag: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 24V18a16 16 0 0 1 32 0v6" />
            <path d="M8 24h48l-4 32H12L8 24z" />
            <path d="M24 36a8 8 0 0 0 16 0" />
        </svg>
    ),
    receipt: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8h40v48l-6-4-6 4-6-4-6 4-6-4-6 4V8z" />
            <line x1="22" y1="24" x2="42" y2="24" />
            <line x1="22" y1="32" x2="42" y2="32" />
            <line x1="22" y1="40" x2="34" y2="40" />
        </svg>
    ),
}

export default function EmptyState({ icon = 'box', title, description, action }) {
    return (
        <div className="py-24 flex flex-col items-center gap-6 text-center">
            <div style={{ opacity: 0.85 }}>
                {icons[icon] || icons.box}
            </div>
            {title && (
                <h2
                    className="text-3xl font-light"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                >
                    {title}
                </h2>
            )}
            {description && (
                <p
                    className="max-w-sm text-sm leading-relaxed"
                    style={{ color: '#7A6E63', fontFamily: "'Inter', sans-serif" }}
                >
                    {description}
                </p>
            )}
            {action && (
                <Link
                    to={action.to}
                    className="mt-2 px-8 py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300"
                    style={{ backgroundColor: '#1b1c1a', color: '#fbf9f6' }}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#C9A96E'; e.currentTarget.style.color = '#1b1c1a' }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#1b1c1a'; e.currentTarget.style.color = '#fbf9f6' }}
                >
                    {action.label}
                </Link>
            )}
        </div>
    )
}
