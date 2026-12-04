import React, { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { sendHeartbeat } from './api'

const HomePage = lazy(() => import('./pages/HomePage'))
const PlayerPage = lazy(() => import('./pages/PlayerPage'))
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const FilesPage = lazy(() => import('./pages/FilesPage'))
const ChatPage = lazy(() => import('./pages/ChatPage'))
const LANDashboard = lazy(() => import('./pages/LANDashboard'))
const StatsPage = lazy(() => import('./pages/StatsPage'))
import { ToastProvider } from './components/Toast'

function PageWrapper({ children }) {
    return (
        <motion.div 
            className="page-wrapper mobile-bottom-nav-padding"
            initial={{ opacity: 0, y: 15, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(0px)' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    )
}

function RouteLoader() {
    return (
        <div className="min-h-screen" style={{ background: 'var(--c-bg)' }}>
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full border-[3px] border-violet-500/20 border-t-violet-500 animate-spin" />
                    <span className="text-sm font-medium text-slate-400 tracking-wide">Loading workspace…</span>
                </div>
                <div className="skeleton h-56 rounded-3xl mb-6" />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="rounded-2xl overflow-hidden bg-surface-800 border border-white/[0.03]">
                            <div className="skeleton w-full" style={{ paddingBottom: '56.25%' }} />
                            <div className="p-3 space-y-2">
                                <div className="skeleton h-4 w-4/5" />
                                <div className="skeleton h-3 w-2/5" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function SystemStatusFooter() {
    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
            <div className="border-t border-cyan-500/30 bg-black/40 backdrop-blur-md px-4 py-1.5 flex items-center justify-between text-[10px] sm:text-xs">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                    <span className="font-mono text-cyan-400 font-semibold tracking-widest uppercase">
                        [SYS_AUTH]: DEV_SHREERAJ_GUDADE // STACK_ACTIVE
                    </span>
                </div>
                <div className="hidden sm:flex font-mono text-violet-400 font-semibold tracking-widest uppercase opacity-70">
                    PHANTOM CORE ENGINE v1.0.4
                </div>
            </div>
        </div>
    )
}

export default function App() {
    const location = useLocation()
    
    useEffect(() => {
        let deviceId = localStorage.getItem('lan_device_id')
        if (!deviceId) {
            deviceId = Math.random().toString(36).substring(2, 10)
            localStorage.setItem('lan_device_id', deviceId)
        }
        
        const pingHeartbeat = () => {
            const name = localStorage.getItem('lan_chat_name') || 'Anonymous'
            sendHeartbeat(deviceId, name).catch(console.error)
        }
        
        pingHeartbeat()
        const interval = setInterval(pingHeartbeat, 10000)
        return () => clearInterval(interval)
    }, [])

    return (
        <ToastProvider>
            <AnimatePresence mode="wait">
                <Suspense fallback={<RouteLoader />}>
                    <Routes location={location} key={location.pathname}>
                        <Route path="/" element={<PageWrapper><HomePage /></PageWrapper>} />
                        <Route path="/player/:id" element={<PageWrapper><PlayerPage /></PageWrapper>} />
                        <Route path="/history" element={<PageWrapper><HistoryPage /></PageWrapper>} />
                        <Route path="/files" element={<PageWrapper><FilesPage /></PageWrapper>} />
                        <Route path="/chat" element={<PageWrapper><ChatPage /></PageWrapper>} />
                        <Route path="/lan" element={<PageWrapper><LANDashboard /></PageWrapper>} />
                        <Route path="/stats" element={<PageWrapper><StatsPage /></PageWrapper>} />
                        <Route path="*" element={<PageWrapper><HomePage /></PageWrapper>} />
                    </Routes>
                </Suspense>
            </AnimatePresence>
            <SystemStatusFooter />
        </ToastProvider>
    )
}
