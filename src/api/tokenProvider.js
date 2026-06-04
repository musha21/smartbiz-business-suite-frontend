// src/api/tokenProvider.js
let inMemoryToken = localStorage.getItem('token');

export const getToken = () => {
    // Always check localStorage as source of truth
    return localStorage.getItem('token') || inMemoryToken;
};

export const setToken = (token) => {
    inMemoryToken = token;
    if (token) {
        localStorage.setItem('token', token);
    } else {
        localStorage.removeItem('token');
    }
};

export const clearToken = () => {
    inMemoryToken = null;
    localStorage.removeItem('token');
};
