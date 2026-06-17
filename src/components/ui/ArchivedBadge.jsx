import React from 'react';
import { Archive } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Reusable badge to show archived status and date.
 *
 * Props:
 *  - date          {string|Date} The archivedAt timestamp
 *  - dark          {boolean}     Dark-mode flag
 */
const ArchivedBadge = ({ date, dark = false }) => {
    if (!date) return null;

    const formattedDate = format(new Date(date), "MMM d, yyyy 'at' h:mm a");

    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border w-fit ${dark ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-100 text-amber-600'}`}>
            <Archive size={12} className="shrink-0" />
            <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                Archived: {formattedDate}
            </span>
        </div>
    );
};

export default ArchivedBadge;
