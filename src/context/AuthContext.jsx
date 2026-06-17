import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { clearAuthStorage } from '../utils/auth';
import { setToken } from '../api/tokenProvider';
import { profileService } from '../api/profile.service';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [state, setState] = useState({
        user: null,
        business: null,
        profile: null,
        token: null,
        isAuthenticated: false,
        isLoading: true,
        hasProfile: false,
        completionPercentage: 0,
    });

    useEffect(() => {
        const calculateCompletion = (profile) => {
            if (!profile) return 0;
            const fields = [
                'businessName', 'ownerName', 'email', 'phone', 'address',
                'industry', 'country', 'currency', 'invoicePrefix',
                'logo', 'brandTone', 'brandTagline', 'paymentTerms', 'brandColor'
            ];
            const filled = fields.filter(f => !!profile[f]);
            return Math.round((filled.length / fields.length) * 100);
        };

        const initializeAuth = async () => {
            try {
                const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/v1/api";
                const response = await axios.post(baseURL + '/auth/refresh', {}, { withCredentials: true });
                const newToken = response.data.token;
                setToken(newToken);

                // Use robust user structure from backend directly on refresh
                const userObj = {
                    id: response.data.userId,
                    username: response.data.username,
                    name: response.data.username,
                    email: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : '',
                    role: response.data.role,
                    businessId: response.data.businessId,
                    permissions: response.data.permissions || []
                };
                localStorage.setItem('user', JSON.stringify(userObj));

                const storedUser = userObj;
                if (storedUser) {

                    let profileData = null;
                    try {
                        profileData = await profileService.getProfile();
                    } catch (_) { }

                    const hasProfile = !!(profileData && profileData.businessName);
                    const completion = profileData ? calculateCompletion(profileData) : 0;

                    setState({
                        token: newToken,
                        user: storedUser,
                        business: null,
                        profile: profileData,
                        isAuthenticated: true,
                        isLoading: false,
                        hasProfile,
                        completionPercentage: completion,
                    });
                } else {
                    setState(prev => ({ ...prev, isLoading: false }));
                }
            } catch (e) {
                clearAuthStorage();
                setState(prev => ({ ...prev, isLoading: false }));
            }
        };

        initializeAuth();
    }, []);

    const login = async (data) => {
        const userObj = {
            id: data.userId || data.user?.id || data.owner?.id,
            username: data.username || data.user?.username,
            name: data.username || data.user?.name || data.owner?.name,
            fullName: data.user?.fullName || data.owner?.fullName,
            email: data.user?.email || data.owner?.email,
            role: data.role || data.user?.role || data.owner?.role,
            businessId: data.businessId,
            permissions: data.permissions || data.user?.permissions || []
        };

        // ✅ Save token to memory and user to localStorage
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(userObj));

        // ✅ Safe profile fetch - won't crash login if API fails
        let profileData = null;
        try {
            profileData = await profileService.getProfile();
        } catch (_) { }

        const hasProfile = !!(profileData && profileData.businessName);

        // ✅ setState completes BEFORE navigate() runs in LoginPage
        setState({
            token: data.token,
            user: userObj,
            profile: profileData,
            isAuthenticated: true,
            isLoading: false,
            hasProfile,
            completionPercentage: profileData ? 70 : 0,
        });

        return { hasProfile };
    };

    const updateProfileState = (newProfile) => {
        setState(prev => ({
            ...prev,
            profile: newProfile,
            hasProfile: !!(newProfile && newProfile.businessName),
            completionPercentage: newProfile ? 100 : 0,
        }));
    };

    const logout = async () => {
        try {
            const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/v1/api";
            await axios.post(baseURL + '/auth/logout', {}, { withCredentials: true });
        } catch (e) {
            console.error("Logout API failed", e);
        }
        
        clearAuthStorage();
        setState({
            token: null,
            user: null,
            business: null,
            profile: null,
            isAuthenticated: false,
            isLoading: false,
            hasProfile: false,
            completionPercentage: 0,
        });
    };

    const hasPermission = (permission) => {
        if (!state.user) return false;
        if (state.user.role === 'OWNER' || state.user.role === 'ADMIN') return true;
        return state.user.permissions?.includes(permission) || false;
    };

    return (
        <AuthContext.Provider value={{ ...state, login, logout, updateProfileState, hasPermission }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};