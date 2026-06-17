import React from 'react';
import { Plus } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const FloatingActionButton = ({ onClick, icon: Icon = Plus, label, visible = true }) => {
    const { isDarkMode } = useTheme();

    if (!visible) return null;

    return (
        <button
            onClick={onClick}
            className={`fixed bottom-6 right-6 z-[60] w-14 h-14 rounded-2xl shadow-xl shadow-indigo-600/20 flex items-center justify-center transition-transform active:scale-90 lg:hidden ${
                isDarkMode
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                    : 'bg-indigo-600 text-white hover:bg-indigo-500'
            }`}
            aria-label={label || 'Add new'}
        >
            <Icon size={24} />
        </button>
    );
};

export default FloatingActionButton;
