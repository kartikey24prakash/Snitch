import React from 'react'

const STEPS = [
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
]

const CANCELLED = { key: 'cancelled', label: 'Cancelled' }

function getStepState(stepKey, currentStatus) {
    if (currentStatus === 'cancelled') return 'cancelled'
    const order = STEPS.map(s => s.key)
    const currentIdx = order.indexOf(currentStatus)
    const stepIdx = order.indexOf(stepKey)
    if (stepIdx < currentIdx) return 'completed'
    if (stepIdx === currentIdx) return 'active'
    return 'future'
}

export default function OrderStatusStepper({ status }) {
    const isCancelled = status === 'cancelled'
    const displaySteps = isCancelled
        ? [...STEPS.slice(0, 1), CANCELLED]
        : STEPS

    return (
        <div className="w-full py-3">
            <div className="flex items-start">
                {displaySteps.map((step, idx) => {
                    const state = isCancelled
                        ? (step.key === 'confirmed' ? 'completed' : 'cancelled-node')
                        : getStepState(step.key, status)

                    const nodeColor =
                        state === 'completed'    ? '#1b1c1a' :
                        state === 'active'       ? '#C9A96E' :
                        state === 'cancelled-node' ? '#8b2a2a' :
                        'transparent'

                    const nodeBorder =
                        state === 'future' ? '1px solid #d0c5b5' : 'none'

                    const labelColor =
                        state === 'active'       ? '#C9A96E' :
                        state === 'completed'    ? '#1b1c1a' :
                        state === 'cancelled-node' ? '#8b2a2a' :
                        '#B5ADA3'

                    const lineColor =
                        idx < displaySteps.length - 1
                            ? (isCancelled && idx === 0 ? '#8b2a2a'
                               : getStepState(displaySteps[idx + 1]?.key, status) === 'future' ? '#e4e2df'
                               : '#1b1c1a')
                            : null

                    return (
                        <React.Fragment key={step.key}>
                            <div className="flex flex-col items-center" style={{ minWidth: '60px' }}>
                                {/* Node */}
                                <div
                                    style={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: '50%',
                                        backgroundColor: nodeColor,
                                        border: nodeBorder,
                                        flexShrink: 0,
                                        ...(state === 'active' ? {
                                            boxShadow: '0 0 0 3px rgba(201,169,110,0.25)'
                                        } : {}),
                                    }}
                                />
                                {/* Label */}
                                <span
                                    className="text-[8px] uppercase tracking-[0.12em] mt-2 text-center leading-tight font-medium"
                                    style={{ color: labelColor, fontFamily: "'Inter', sans-serif" }}
                                >
                                    {step.label}
                                </span>
                            </div>
                            {/* Connector line */}
                            {idx < displaySteps.length - 1 && (
                                <div
                                    className="flex-1 mt-1"
                                    style={{ height: 1, backgroundColor: lineColor }}
                                />
                            )}
                        </React.Fragment>
                    )
                })}
            </div>
        </div>
    )
}
