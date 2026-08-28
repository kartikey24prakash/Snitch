import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../auth/hook/useAuth'
import { useToast } from '../context/ToastContext'

const Nav = () => {
    const user = useSelector(state => state.auth.user)
    const cartItems = useSelector(state => state.cart.items || [])
    const { handleLogout } = useAuth()
    const { showToast } = useToast()
    const navigate = useNavigate()
    const [drawerOpen, setDrawerOpen] = useState(false)

    async function onLogout() {
        await handleLogout()
        showToast('Signed out successfully', 'info')
        setDrawerOpen(false)
        navigate('/login')
    }

    return (
        <>
            <nav className="px-6 md:px-12 lg:px-16 xl:px-24 pt-8 pb-6 flex items-center justify-between border-b relative z-30" style={{ borderColor: '#e4e2df', backgroundColor: '#fbf9f6' }}>
                <Link
                    to="/"
                    className="text-sm md:text-base font-medium tracking-[0.35em] uppercase hover:opacity-80 transition-opacity"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9A96E' }}
                >
                    Snitch.
                </Link>

                {/* ── Desktop Navigation ── */}
                <div className="hidden md:flex gap-6 items-center text-[10px] uppercase tracking-[0.2em] font-medium" style={{ color: '#7A6E63' }}>
                    {user ? (
                        <>
                            <Link to="/profile" className="transition-colors hover:text-[#C9A96E]" style={{ color: '#1b1c1a' }}>
                                {user.fullname}
                            </Link>

                            {user.role === 'seller' ? (
                                <Link to="/seller/dashboard" className="transition-colors hover:text-[#C9A96E]">Seller Dashboard</Link>
                            ) : (
                                <Link to="/orders" className="transition-colors hover:text-[#C9A96E]">Orders</Link>
                            )}

                            <Link
                                to="/cart"
                                className="relative flex items-center hover:opacity-70 transition-opacity"
                                style={{ color: '#1b1c1a' }}
                                aria-label="Shopping cart"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                                    <line x1="3" y1="6" x2="21" y2="6"/>
                                    <path d="M16 10a4 4 0 0 1-8 0"/>
                                </svg>
                                {cartItems.length > 0 && (
                                    <span
                                        className="absolute -top-2 -right-2 flex items-center justify-center rounded-full text-white"
                                        style={{
                                            backgroundColor: '#C9A96E',
                                            width: '16px',
                                            height: '16px',
                                            fontSize: '9px',
                                            fontFamily: "'Inter', sans-serif",
                                            fontWeight: 600,
                                            letterSpacing: 0,
                                        }}
                                    >
                                        {cartItems.length > 9 ? '9+' : cartItems.length}
                                    </span>
                                )}
                            </Link>

                            <button
                                onClick={onLogout}
                                className="transition-colors hover:text-[#8b2a2a] cursor-pointer"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="transition-colors hover:text-[#C9A96E]">Sign In</Link>
                            <Link to="/register" className="transition-colors hover:text-[#C9A96E]">Sign Up</Link>
                        </>
                    )}
                </div>

                {/* ── Mobile Hamburger & Quick Cart ── */}
                <div className="flex md:hidden items-center gap-4">
                    {user && (
                        <Link
                            to="/cart"
                            className="relative flex items-center"
                            style={{ color: '#1b1c1a' }}
                            aria-label="Shopping cart"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                                <line x1="3" y1="6" x2="21" y2="6"/>
                                <path d="M16 10a4 4 0 0 1-8 0"/>
                            </svg>
                            {cartItems.length > 0 && (
                                <span
                                    className="absolute -top-2 -right-2 flex items-center justify-center rounded-full text-white"
                                    style={{
                                        backgroundColor: '#C9A96E',
                                        width: '15px',
                                        height: '15px',
                                        fontSize: '8px',
                                        fontFamily: "'Inter', sans-serif",
                                        fontWeight: 600,
                                    }}
                                >
                                    {cartItems.length > 9 ? '9+' : cartItems.length}
                                </span>
                            )}
                        </Link>
                    )}

                    <button
                        onClick={() => setDrawerOpen(prev => !prev)}
                        className="p-2 text-xl leading-none flex flex-col justify-center gap-1.5 w-7 h-7 cursor-pointer"
                        aria-label="Toggle navigation"
                    >
                        <span className={`block h-0.5 w-full bg-[#1b1c1a] transition-transform duration-300 ${drawerOpen ? 'rotate-45 translate-y-2' : ''}`} />
                        <span className={`block h-0.5 w-full bg-[#1b1c1a] transition-opacity duration-300 ${drawerOpen ? 'opacity-0' : ''}`} />
                        <span className={`block h-0.5 w-full bg-[#1b1c1a] transition-transform duration-300 ${drawerOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                    </button>
                </div>
            </nav>

            {/* ── Mobile Drawer Backdrop ── */}
            {drawerOpen && (
                <div
                    onClick={() => setDrawerOpen(false)}
                    className="fixed inset-0 bg-[#1b1c1a]/40 backdrop-blur-xs z-40 md:hidden"
                />
            )}

            {/* ── Mobile Drawer Panel ── */}
            <div
                className={`fixed top-0 right-0 bottom-0 w-72 z-50 p-8 flex flex-col justify-between transition-transform duration-300 ease-in-out md:hidden shadow-2xl ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
                style={{ backgroundColor: '#fbf9f6', borderLeft: '1px solid #e4e2df' }}
            >
                <div className="space-y-8">
                    <div className="flex justify-between items-center pb-4 border-b" style={{ borderColor: '#e4e2df' }}>
                        <span className="text-xs font-medium tracking-[0.32em] uppercase" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9A96E' }}>
                            Snitch.
                        </span>
                        <button
                            onClick={() => setDrawerOpen(false)}
                            className="text-2xl leading-none cursor-pointer"
                            style={{ color: '#7A6E63' }}
                        >
                            ×
                        </button>
                    </div>

                    <div className="flex flex-col gap-6 text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: '#1b1c1a' }}>
                        <Link to="/" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                            The Collection
                        </Link>

                        {user ? (
                            <>
                                <Link to="/profile" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                                    Profile ({user.fullname})
                                </Link>

                                {user.role === 'seller' ? (
                                    <Link to="/seller/dashboard" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                                        Seller Dashboard
                                    </Link>
                                ) : (
                                    <Link to="/orders" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                                        Order History
                                    </Link>
                                )}

                                <Link to="/cart" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E] flex items-center justify-between">
                                    <span>Bag</span>
                                    <span>({cartItems.length})</span>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                                    Sign In
                                </Link>
                                <Link to="/register" onClick={() => setDrawerOpen(false)} className="hover:text-[#C9A96E]">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {user && (
                    <button
                        onClick={onLogout}
                        className="w-full py-3 text-[10px] uppercase tracking-[0.2em] border transition-colors cursor-pointer"
                        style={{ borderColor: '#d0c5b5', color: '#8b2a2a' }}
                    >
                        Sign Out
                    </button>
                )}
            </div>
        </>
    )
}

export default Nav
