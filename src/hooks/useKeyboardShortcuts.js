import { useEffect, useCallback } from 'react';

const useKeyboardShortcuts = (shortcuts = {}) => {
    const handler = useCallback((e) => {
        // Ignore when typing in inputs/textarea
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

        const key = e.key.toLowerCase();
        const ctrl = e.ctrlKey || e.metaKey;

        for (const [combo, action] of Object.entries(shortcuts)) {
            const parts = combo.toLowerCase().split('+').map(p => p.trim());
            const needsCtrl = parts.includes('ctrl') || parts.includes('cmd');
            const needsAlt = parts.includes('alt');
            const needsShift = parts.includes('shift');
            const mainKey = parts.find(p => !['ctrl', 'cmd', 'alt', 'shift'].includes(p));

            if (
                key === mainKey &&
                ctrl === needsCtrl &&
                e.altKey === needsAlt &&
                e.shiftKey === needsShift
            ) {
                e.preventDefault();
                action();
            }
        }
    }, [shortcuts]);

    useEffect(() => {
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [handler]);
};

export default useKeyboardShortcuts;
