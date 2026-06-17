import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
    const { profile } = useAuth();
    const [currency, setCurrency] = useState(() => localStorage.getItem('app_currency') || 'Rs.');

    // Sync from business profile whenever it changes
    useEffect(() => {
        if (profile?.currency) {
            setCurrency(profile.currency);
            localStorage.setItem('app_currency', profile.currency);
        }
    }, [profile?.currency]);

    useEffect(() => {
        localStorage.setItem('app_currency', currency);
    }, [currency]);

    // Format an amount using the current currency symbol as prefix
    const formatCurrency = (amount) => {
        const num = Number(amount) || 0;
        return `${currency} ${num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    // Return just the symbol
    const currencySymbol = currency;

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency, currencySymbol }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
    return context;
};
