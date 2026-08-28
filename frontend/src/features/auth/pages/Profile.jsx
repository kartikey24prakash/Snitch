import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setUser } from '../state/auth.slice'
import { updateProfile, changePassword } from '../service/auth.api'
import { useToast } from '../../Shared/context/ToastContext'
import { Link } from 'react-router'

const tokens = {
    surface: '#fbf9f6',
    surfaceLow: '#f5f3f0',
    surfaceLowest: '#ffffff',
    surfaceHighest: '#e4e2df',
    onSurface: '#1b1c1a',
    onSurfaceVariant: '#4d463a',
    secondary: '#7A6E63',
    muted: '#B5ADA3',
    primary: '#C9A96E',
    outlineVariant: '#d0c5b5',
}

const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    fontSize: '11px',
    letterSpacing: '0.08em',
    backgroundColor: tokens.surfaceLow,
    border: `1px solid ${tokens.surfaceHighest}`,
    color: tokens.onSurface,
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
}

export default function Profile() {
    const user = useSelector(state => state.auth.user)
    const dispatch = useDispatch()
    const { showToast } = useToast()

    const [info, setInfo] = useState({
        fullname: user?.fullname || '',
        contact: user?.contact || '',
    })
    const [infoLoading, setInfoLoading] = useState(false)

    const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })
    const [pwdLoading, setPwdLoading] = useState(false)

    useEffect(() => {
        if (user) {
            setInfo({
                fullname: user.fullname || '',
                contact: user.contact || '',
            })
        }
    }, [user])

    async function handleSaveInfo(e) {
        e.preventDefault()
        try {
            setInfoLoading(true)
            const data = await updateProfile({ fullname: info.fullname, contact: info.contact })
            dispatch(setUser(data.user))
            showToast('Profile updated', 'success')
        } catch {
            showToast('Failed to update profile', 'error')
        } finally {
            setInfoLoading(false)
        }
    }

    async function handleChangePassword(e) {
        e.preventDefault()
        if (pwd.next !== pwd.confirm) {
            showToast('New passwords do not match', 'error')
            return
        }
        if (pwd.next.length < 6) {
            showToast('Password must be at least 6 characters', 'error')
            return
        }
        try {
            setPwdLoading(true)
            await changePassword({ currentPassword: pwd.current, newPassword: pwd.next })
            setPwd({ current: '', next: '', confirm: '' })
            showToast('Password changed', 'success')
        } catch {
            showToast('Failed to change password', 'error')
        } finally {
            setPwdLoading(false)
        }
    }

    const initials = user?.fullname?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

    const formatDate = (v) => v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

    return (
        <>
            <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />

            <div className="min-h-screen pb-24" style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}>
                <div className="max-w-5xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">

                    {/* Header */}
                    <div className="mb-12">
                        <p className="text-[10px] uppercase tracking-[0.24em] mb-2" style={{ color: tokens.primary }}>Account</p>
                        <h1 className="text-5xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>Profile</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Left — Account Overview */}
                        <div className="lg:col-span-1">
                            <div className="p-8 space-y-6" style={{ backgroundColor: tokens.surfaceLow }}>
                                {/* Avatar */}
                                <div className="flex flex-col items-center gap-4">
                                    <div
                                        className="w-20 h-20 flex items-center justify-center text-2xl font-light"
                                        style={{ backgroundColor: tokens.primary, color: tokens.onSurface, fontFamily: "'Cormorant Garamond', serif" }}
                                    >
                                        {initials}
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>{user?.fullname || '—'}</p>
                                        <p className="text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: tokens.muted }}>{user?.role}</p>
                                    </div>
                                </div>

                                <div style={{ height: 1, backgroundColor: tokens.surfaceHighest }} />

                                {/* Info */}
                                <div className="space-y-3 text-sm" style={{ color: tokens.onSurfaceVariant }}>
                                    <div>
                                        <p className="text-[9px] uppercase tracking-[0.2em] mb-1" style={{ color: tokens.muted }}>Email</p>
                                        <p className="text-[11px]">{user?.email || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] uppercase tracking-[0.2em] mb-1" style={{ color: tokens.muted }}>Member Since</p>
                                        <p className="text-[11px]">{formatDate(user?.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] uppercase tracking-[0.2em] mb-1" style={{ color: tokens.muted }}>Account Type</p>
                                        <p className="text-[11px] uppercase tracking-[0.1em]">{user?.role}</p>
                                    </div>
                                </div>

                                <div style={{ height: 1, backgroundColor: tokens.surfaceHighest }} />

                                <Link
                                    to={user?.role === 'seller' ? '/seller/dashboard' : '/'}
                                    className="block w-full py-3 text-center text-[10px] uppercase tracking-[0.2em] transition-all duration-300"
                                    style={{ border: `1px solid ${tokens.outlineVariant}`, color: tokens.onSurface }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = tokens.primary}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = tokens.outlineVariant}
                                >
                                    {user?.role === 'seller' ? 'Seller Dashboard' : 'Shop Now'}
                                </Link>
                            </div>
                        </div>

                        {/* Right — Edit Forms */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Personal Info */}
                            <div className="p-8" style={{ backgroundColor: tokens.surfaceLow }}>
                                <h2 className="text-2xl font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>Personal Information</h2>
                                <form onSubmit={handleSaveInfo} className="space-y-4">
                                    <div>
                                        <label className="block text-[9px] uppercase tracking-[0.2em] mb-2" style={{ color: tokens.muted }}>Full Name</label>
                                        <input
                                            type="text"
                                            value={info.fullname}
                                            onChange={e => setInfo(p => ({ ...p, fullname: e.target.value }))}
                                            style={inputStyle}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] uppercase tracking-[0.2em] mb-2" style={{ color: tokens.muted }}>Contact Number</label>
                                        <input
                                            type="text"
                                            value={info.contact}
                                            onChange={e => setInfo(p => ({ ...p, contact: e.target.value }))}
                                            style={inputStyle}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={infoLoading}
                                        className="py-3 px-8 text-[10px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer"
                                        style={{ backgroundColor: tokens.onSurface, color: tokens.surface, opacity: infoLoading ? 0.6 : 1 }}
                                        onMouseEnter={e => { if (!infoLoading) { e.currentTarget.style.backgroundColor = tokens.primary; e.currentTarget.style.color = tokens.onSurface } }}
                                        onMouseLeave={e => { e.currentTarget.style.backgroundColor = tokens.onSurface; e.currentTarget.style.color = tokens.surface }}
                                    >
                                        {infoLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </form>
                            </div>

                            {/* Change Password — only for non-Google users */}
                            {!user?.googleId && (
                                <div className="p-8" style={{ backgroundColor: tokens.surfaceLow }}>
                                    <h2 className="text-2xl font-light mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>Change Password</h2>
                                    <form onSubmit={handleChangePassword} className="space-y-4">
                                        {[{key:'current',label:'Current Password'},{key:'next',label:'New Password'},{key:'confirm',label:'Confirm New Password'}].map(({key,label})=>(
                                            <div key={key}>
                                                <label className="block text-[9px] uppercase tracking-[0.2em] mb-2" style={{ color: tokens.muted }}>{label}</label>
                                                <input
                                                    type="password"
                                                    value={pwd[key]}
                                                    onChange={e => setPwd(p => ({ ...p, [key]: e.target.value }))}
                                                    style={inputStyle}
                                                />
                                            </div>
                                        ))}
                                        <button
                                            type="submit"
                                            disabled={pwdLoading}
                                            className="py-3 px-8 text-[10px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer"
                                            style={{ backgroundColor: tokens.onSurface, color: tokens.surface, opacity: pwdLoading ? 0.6 : 1 }}
                                            onMouseEnter={e => { if (!pwdLoading) { e.currentTarget.style.backgroundColor = tokens.primary; e.currentTarget.style.color = tokens.onSurface }}}
                                            onMouseLeave={e => { e.currentTarget.style.backgroundColor = tokens.onSurface; e.currentTarget.style.color = tokens.surface }}
                                        >
                                            {pwdLoading ? 'Updating...' : 'Update Password'}
                                        </button>
                                    </form>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
