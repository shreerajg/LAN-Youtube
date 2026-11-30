import React, { useState, useRef, useEffect } from 'react';
import { useFont } from '../context/FontContext';
import { motion, AnimatePresence } from 'framer-motion';

const fonts = [
    { id: 'inter', name: 'Inter', family: "'Inter', sans-serif" },
    { id: 'roboto', name: 'Roboto', family: "'Roboto', sans-serif" },
    { id: 'outfit', name: 'Outfit', family: "'Outfit', sans-serif" },
    { id: 'nunito', name: 'Nunito', family: "'Nunito', sans-serif" },
    { id: 'space-grotesk', name: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
    { id: 'poppins', name: 'Poppins', family: "'Poppins', sans-serif" },
    { id: 'montserrat', name: 'Montserrat', family: "'Montserrat', sans-serif" },
    { id: 'manrope', name: 'Manrope', family: "'Manrope', sans-serif" },
    { id: 'dm-sans', name: 'DM Sans', family: "'DM Sans', sans-serif" },
    { id: 'plus-jakarta', name: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans', sans-serif" },
    { id: 'sora', name: 'Sora', family: "'Sora', sans-serif" },
    { id: 'quicksand', name: 'Quicksand', family: "'Quicksand', sans-serif" },
    { id: 'rubik', name: 'Rubik', family: "'Rubik', sans-serif" },
    { id: 'lato', name: 'Lato', family: "'Lato', sans-serif" },
    { id: 'open-sans', name: 'Open Sans', family: "'Open Sans', sans-serif" },
    { id: 'playfair', name: 'Playfair Display', family: "'Playfair Display', serif" },
    { id: 'merriweather', name: 'Merriweather', family: "'Merriweather', serif" },
    { id: 'lora', name: 'Lora', family: "'Lora', serif" },
    { id: 'fira-code', name: 'Fira Code', family: "'Fira Code', monospace" },
    { id: 'jetbrains-mono', name: 'JetBrains Mono', family: "'JetBrains Mono', monospace" },
    { id: 'pacifico', name: 'Pacifico', family: "'Pacifico', cursive" },
    { id: 'caveat', name: 'Caveat', family: "'Caveat', cursive" }
];

export default function FontSwitcher() {
    const { font, setFont } = useFont();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const activeFont = fonts.find(f => f.id === font) || fonts[0];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 transition-colors"
                title="Change Font"
            >
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h12M9 3v18M21 16v5h-5" />
                </svg>
                <span className="text-sm font-medium text-slate-300 hidden sm:block">
                    {activeFont.name}
                </span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-44 max-h-80 overflow-y-auto bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-50"
                    >
                        <div className="py-1">
                            {fonts.map((f) => (
                                <button
                                    key={f.id}
                                    onClick={() => {
                                        setFont(f.id);
                                        setIsOpen(false);
                                    }}
                                    style={{ fontFamily: f.family, fontSize: f.id === 'caveat' || f.id === 'pacifico' ? 18 : 14 }}
                                    className={`w-full text-left px-4 py-2 text-slate-300 transition-colors ${
                                        font === f.id
                                            ? 'bg-violet-500/20 text-violet-400'
                                            : 'hover:bg-slate-700 hover:text-white'
                                    }`}
                                >
                                    {f.name}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
