import React, { createContext, useCallback, useContext, useReducer } from 'react'
import ToastContainer from '../Components/Toast'

export const ToastContext = createContext(null)

function reducer(state, action) {
    switch (action.type) {
        case 'ADD': return [...state, action.toast]
        case 'REMOVE': return state.filter(t => t.id !== action.id)
        default: return state
    }
}

export function ToastProvider({ children }) {
    const [toasts, dispatch] = useReducer(reducer, [])

    const showToast = useCallback((message, type = 'info') => {
        const id = `${Date.now()}-${Math.random()}`
        dispatch({ type: 'ADD', toast: { id, message, type } })
        setTimeout(() => dispatch({ type: 'REMOVE', id }), 3500)
    }, [])

    const removeToast = useCallback((id) => dispatch({ type: 'REMOVE', id }), [])

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </ToastContext.Provider>
    )
}

export function useToast() {
    const ctx = useContext(ToastContext)
    if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
    return ctx
}
