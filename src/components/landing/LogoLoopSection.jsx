import React from 'react';
import LogoLoop from './LogoLoop';

const LogoLoopSection = () => {
    const logos = [
        { node: <span className="text-2xl font-bold text-gray-500">FOURSQUARE</span>, title: "FOURSQUARE" },
        { node: <span className="text-2xl font-bold text-gray-500">tumblr.</span>, title: "Tumblr" },
        { node: <span className="text-2xl font-bold text-gray-500">Pinterest</span>, title: "Pinterest" },
        { node: <span className="text-2xl font-bold text-gray-500">twitch</span>, title: "Twitch" },
        { node: <span className="text-2xl font-bold text-gray-500">CONCERN</span>, title: "CONCERN" },
        { node: <span className="text-2xl font-bold text-gray-500">BeReal.</span>, title: "BeReal" },
        { node: <span className="text-2xl font-bold text-gray-500">pathé</span>, title: "Pathé" },
    ];

    return (
        <section className="relative py-12 bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
            `}</style>
            
            {/* Logo Loop */}
            <div className="relative z-10 w-full max-w-6xl mx-auto mb-6" style={{ height: '60px' }}>
                <LogoLoop
                    logos={logos}
                    speed={30}
                    direction="left"
                    logoHeight={36}
                    gap={80}
                    hoverSpeed={0}
                    scaleOnHover={true}
                    fadeOut={true}
                    fadeOutColor="#000000"
                    ariaLabel="Trusted companies"
                />
            </div>

            {/* Trust Text */}
            <p className="text-center text-sm text-gray-500 saas-font">
                Trusted by over 120+ companies around the world
            </p>
        </section>
    );
};

export default LogoLoopSection;
