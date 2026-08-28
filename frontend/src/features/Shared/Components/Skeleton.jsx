import React from 'react'

const base = {
    backgroundColor: '#eae8e5',
    borderRadius: 0,
}

function SkeletonBlock({ width = '100%', height = '16px', className = '' }) {
    return (
        <div
            className={`animate-pulse ${className}`}
            style={{ ...base, width, height }}
        />
    )
}

export default function Skeleton({ variant = 'rect', width, height, className = '' }) {
    if (variant === 'product-card') {
        return (
            <div className="flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
                <div className="aspect-[4/5] animate-pulse mb-6" style={base} />
                <div className="flex flex-col gap-2">
                    <SkeletonBlock width="70%" height="20px" />
                    <SkeletonBlock width="90%" height="12px" />
                    <SkeletonBlock width="50%" height="12px" />
                    <SkeletonBlock width="35%" height="14px" className="mt-1" />
                </div>
            </div>
        )
    }

    if (variant === 'order-card') {
        return (
            <div className="p-6 md:p-8 space-y-4" style={{ backgroundColor: '#f5f3f0' }}>
                <div className="flex justify-between">
                    <div className="space-y-2">
                        <SkeletonBlock width="80px" height="10px" />
                        <SkeletonBlock width="180px" height="24px" />
                    </div>
                    <div className="space-y-2 text-right">
                        <SkeletonBlock width="120px" height="10px" />
                        <SkeletonBlock width="80px" height="10px" />
                    </div>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="w-20 h-24 flex-shrink-0 animate-pulse" style={base} />
                    <div className="flex-1 space-y-2">
                        <SkeletonBlock width="60%" height="18px" />
                        <SkeletonBlock width="40%" height="10px" />
                        <SkeletonBlock width="30%" height="10px" />
                    </div>
                </div>
            </div>
        )
    }

    if (variant === 'text') {
        return <SkeletonBlock width={width || '100%'} height={height || '14px'} className={className} />
    }

    // default: rect
    return (
        <div
            className={`animate-pulse ${className}`}
            style={{ ...base, width: width || '100%', height: height || '200px' }}
        />
    )
}
