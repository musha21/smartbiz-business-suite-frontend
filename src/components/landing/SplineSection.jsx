import React, { Suspense, lazy } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));

const SplineSection = () => {
    return (
        <section className="relative w-full" style={{ height: '100vh', background: '#0A0A0F' }}>
            {/* Ambient top/bottom fade for seamless blending */}
            <div className="absolute inset-x-0 top-0 h-32 z-10 pointer-events-none" style={{ background: 'linear-gradient(to bottom, #0A0A0F, transparent)' }} />
            <div className="absolute inset-x-0 bottom-0 h-32 z-10 pointer-events-none" style={{ background: 'linear-gradient(to top, #0A0A0F, transparent)' }} />

            <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                </div>
            }>
                <Spline
                    scene="/scene.splinecode"
                    style={{ width: '100%', height: '100%' }}
                />
            </Suspense>
        </section>
    );
};

export default SplineSection;
