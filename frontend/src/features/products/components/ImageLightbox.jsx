import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function ImageLightbox({ images, startIndex = 0, onClose }) {
    const [index, setIndex] = useState(startIndex)
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const raf = requestAnimationFrame(() => setVisible(true))
        return () => cancelAnimationFrame(raf)
    }, [])

    useEffect(() => {
        function handleKey(e) {
            if (e.key === 'Escape') onClose()
            if (e.key === 'ArrowRight') setIndex(i => (i + 1) % images.length)
            if (e.key === 'ArrowLeft')  setIndex(i => (i - 1 + images.length) % images.length)
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [images.length, onClose])

    const prev = () => setIndex(i => (i - 1 + images.length) % images.length)
    const next = () => setIndex(i => (i + 1) % images.length)

    const content = (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-200"
            style={{
                backgroundColor: 'rgba(27,28,26,0.95)',
                opacity: visible ? 1 : 0,
            }}
            onClick={onClose}
        >
            {/* Image */}
            <img
                src={images[index]?.url}
                alt={`Image ${index + 1}`}
                className="object-contain transition-transform duration-200"
                style={{
                    maxHeight: '90vh',
                    maxWidth: '90vw',
                    transform: visible ? 'scale(1)' : 'scale(0.95)',
                }}
                onClick={e => e.stopPropagation()}
            />

            {/* Close */}
            <button
                onClick={onClose}
                className="absolute top-6 right-8 text-3xl leading-none transition-colors duration-200 cursor-pointer"
                style={{ color: '#fbf9f6', opacity: 0.7 }}
                onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.style.opacity = '0.7'}
                aria-label="Close lightbox"
            >
                ×
            </button>

            {/* Counter */}
            {images.length > 1 && (
                <div
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: '#B5ADA3' }}
                >
                    {index + 1} / {images.length}
                </div>
            )}

            {/* Prev / Next */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={e => { e.stopPropagation(); prev() }}
                        className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border transition-all duration-200 cursor-pointer"
                        style={{ borderColor: '#e4e2df', color: '#fbf9f6', backgroundColor: 'rgba(251,249,246,0.1)' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(251,249,246,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(251,249,246,0.1)'}
                        aria-label="Previous image"
                    >
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        onClick={e => { e.stopPropagation(); next() }}
                        className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border transition-all duration-200 cursor-pointer"
                        style={{ borderColor: '#e4e2df', color: '#fbf9f6', backgroundColor: 'rgba(251,249,246,0.1)' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(251,249,246,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(251,249,246,0.1)'}
                        aria-label="Next image"
                    >
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </>
            )}
        </div>
    )

    return createPortal(content, document.body)
}
