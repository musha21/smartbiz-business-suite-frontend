import React, { useState, useEffect } from 'react';
import LogoLoop from './LogoLoop';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';

const LogoLoopSection = () => {
    const [logos, setLogos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLogos = async () => {
            try {
                const url = `${API_BASE_URL}/partner-logos`;
                console.log("Fetching logos from:", url);
                
                const response = await axios.get(url);
                
                if (response.data && Array.isArray(response.data)) {
                    // Map backend data to LogoLoop format
                    const mappedLogos = response.data
                        .filter(logo => logo.active && logo.logo) // Only valid active logos
                        .map(logo => ({
                            src: logo.logo,
                            title: logo.companyName,
                            id: logo.id
                        }));
                    
                    if (mappedLogos.length > 0) {
                        setLogos(mappedLogos);
                    } else {
                        throw new Error("No active logos found");
                    }
                } else {
                    throw new Error("Invalid data format received");
                }
            } catch (error) {
                console.error("Logo Fetch Error Details:", {
                    message: error.message,
                    status: error.response?.status,
                    data: error.response?.data
                });
                
                // Fallback to defaults
                setLogos([
                    { node: <span className="text-2xl font-bold text-gray-500 italic tracking-tighter">FOURSQUARE</span>, title: "FOURSQUARE" },
                    { node: <span className="text-2xl font-bold text-gray-500 italic tracking-tighter">tumblr.</span>, title: "Tumblr" },
                    { node: <span className="text-2xl font-bold text-gray-500 italic tracking-tighter">Pinterest</span>, title: "Pinterest" },
                    { node: <span className="text-2xl font-bold text-gray-500 italic tracking-tighter">twitch</span>, title: "Twitch" },
                ]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLogos();
    }, []);

    return (
        <section className="relative py-12 bg-black overflow-hidden">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
            `}</style>
            
            {/* Logo Loop */}
            <div className={`relative z-10 w-full max-w-6xl mx-auto mb-6 transition-opacity duration-1000 ${isLoading ? 'opacity-0' : 'opacity-100'}`} style={{ height: '60px' }}>
                {logos.length > 0 && (
                    <LogoLoop
                        logos={logos}
                        speed={30}
                        direction="left"
                        logoHeight={32}
                        gap={80}
                        hoverSpeed={0}
                        scaleOnHover={true}
                        fadeOut={true}
                        fadeOutColor="#000000"
                        ariaLabel="Trusted companies"
                    />
                )}
            </div>

            {/* Trust Text */}
            <p className="text-center text-sm text-gray-500 saas-font animate-pulse-slow">
                Trusted by over 120+ companies around the world
            </p>
        </section>
    );
};

export default LogoLoopSection;
