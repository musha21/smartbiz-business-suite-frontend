import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const Skeleton = ({
    width,
    height = 16,
    className = '',
    circle = false,
    rounded = false,
    rows = 1,
    gap = 8,
    animate = true,
    block = false,
}) => {
    const { isDarkMode } = useTheme();

    const baseStyle = {
        width: width || (block ? '100%' : undefined),
        height: height,
    };

    const bg = isDarkMode ? 'bg-white/[0.04]' : 'bg-slate-200';
    const animation = animate ? 'animate-pulse' : '';
    const shape = circle ? 'rounded-full' : rounded ? `rounded-[${rounded}px]` : 'rounded-lg';

    if (rows > 1) {
        return (
            <div className="flex flex-col" style={{ gap }}>
                {Array.from({ length: rows }).map((_, i) => (
                    <div
                        key={i}
                        className={`${bg} ${animation} ${shape} ${className}`}
                        style={baseStyle}
                    />
                ))}
            </div>
        );
    }

    return (
        <div
            className={`${bg} ${animation} ${shape} ${className}`}
            style={baseStyle}
        />
    );
};

/* ─── Composite Skeletons ─── */

export const SkeletonStatCard = () => (
    <div className="border p-8 rounded-[32px] bg-transparent border-slate-200/5 dark:border-white/5 space-y-6">
        <div className="flex justify-between items-start">
            <Skeleton width={56} height={56} rounded={16} />
            <Skeleton width={40} height={12} rounded={8} />
        </div>
        <Skeleton width={120} height={14} />
        <Skeleton width={180} height={36} />
    </div>
);

export const SkeletonChart = () => (
    <div className="border p-8 rounded-[40px] bg-transparent border-slate-200/5 dark:border-white/5 space-y-6">
        <div className="flex justify-between items-center">
            <div className="space-y-2">
                <Skeleton width={100} height={10} />
                <Skeleton width={160} height={28} />
            </div>
            <Skeleton width={80} height={24} />
        </div>
        <Skeleton block height={280} rounded={16} />
    </div>
);

export const SkeletonTable = ({ columns = 4, rows = 5 }) => (
    <div className="border rounded-[32px] bg-transparent border-slate-200/5 dark:border-white/5 overflow-hidden space-y-4 p-8">
        <div className="flex gap-4 pb-4">
            {Array.from({ length: columns }).map((_, i) => (
                <Skeleton key={i} className="flex-1" height={10} rounded={4} />
            ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex gap-4">
                {Array.from({ length: columns }).map((_, c) => (
                    <Skeleton key={c} className="flex-1" height={16} rounded={8} />
                ))}
            </div>
        ))}
    </div>
);

export const SkeletonCard = () => (
    <div className="border p-8 rounded-[32px] bg-transparent border-slate-200/5 dark:border-white/5 space-y-4">
        <Skeleton width={140} height={20} />
        <Skeleton block height={60} rounded={16} />
    </div>
);

export default Skeleton;
