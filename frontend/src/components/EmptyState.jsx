import React from 'react'
import { motion } from 'framer-motion'

/**
 * Reusable empty-state block.
 * Usage:
 *   <EmptyState icon="🎬" title="No videos yet" description="..." actionLabel="Browse" onAction={...} />
 */
export default function EmptyState({ icon, title, description, actionLabel, onAction, className = '' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={`flex flex-col items-center justify-center text-center animate-fade-in ${className}`}
        >
            <div className="relative mb-5">
                <div className="absolute inset-0 bg-violet-500/10 blur-2xl rounded-full" />
                <div className="relative w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-5xl shadow-inner">
                    {icon}
                </div>
            </div>
            <p className="text-slate-200 font-bold text-2xl mb-2">{title}</p>
            {description && (
                <p className="text-slate-500 text-sm max-w-sm leading-relaxed">{description}</p>
            )}
            {actionLabel && onAction && (
                <button onClick={onAction} className="btn-primary px-6 py-2.5 text-sm font-bold mt-6">
                    {actionLabel}
                </button>
            )}
        </motion.div>
    )
}
