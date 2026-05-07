import React, { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrency] = useState(() => localStorage.getItem('app_currency') || 'LKR');
    const [rates, setRates] = useState({
        LKR: 1,
        USD: 0.0033, // Example rate
        EUR: 0.0030
    });

    useEffect(() => {
        localStorage.setItem('app_currency', currency);
    }, [currency]);

    const formatCurrency = (amount, targetCurrency = currency) => {
        const value = currency === 'LKR' ? amount : amount * (rates[currency] || 1);
        
        const config = {
            LKR: { locale: 'en-LK', symbol: 'Rs.' },
            USD: { locale: 'en-US', symbol: '$' },
            EUR: { locale: 'en-DE', symbol: '€' }
        }[targetCurrency] || { locale: 'en-US', symbol: targetCurrency };

        return `${config.symbol} ${Number(value).toLocaleString(config.locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const convertValue = (amount, from = 'LKR', to = currency) => {
        if (from === to) return amount;
        // Logic: amount * (1 / rates[from]) * rates[to]
        // But since our base is LKR:
        if (from === 'LKR') return amount * rates[to];
        return amount / rates[from];
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency, convertValue, rates }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
    return context;
};
