/**
 * AI Utilities for Sales Forecasting and Inventory Prediction
 */

/**
 * Performs a simple linear regression to predict the next value in a series.
 * Formula: y = mx + b
 * @param {number[]} data - Array of historical values (e.g. monthly revenue)
 * @returns {number} Predicted next value
 */
export const predictNextValue = (data) => {
    if (!data || data.length < 2) return data?.[0] || 0;

    const n = data.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;

    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += data[i];
        sumXY += i * data[i];
        sumXX += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Predict for the next index (n)
    const prediction = slope * n + intercept;
    return Math.max(0, prediction);
};

/**
 * Calculates stock velocity and predicts exhaustion date.
 * @param {number} currentStock - Current units in stock
 * @param {number} totalSales - Total units sold in the period
 * @param {number} days - Number of days in the period
 * @returns {Object} { velocity, daysRemaining, exhaustionDate }
 */
export const predictStockExhaustion = (currentStock, totalSales, days = 30) => {
    const velocity = totalSales / days; // units per day
    
    if (velocity <= 0) return { velocity: 0, daysRemaining: Infinity, exhaustionDate: null };
    
    const daysRemaining = Math.floor(currentStock / velocity);
    const exhaustionDate = new Date();
    exhaustionDate.setDate(exhaustionDate.getDate() + daysRemaining);
    
    return { velocity, daysRemaining, exhaustionDate };
};

/**
 * Suggests an automated expense category based on description.
 * (Simplified NLP simulation)
 */
export const suggestExpenseCategory = (description) => {
    const desc = description.toLowerCase();
    
    const mapping = {
        'Inventory': ['stock', 'purchase', 'product', 'supplier', 'batch', 'bulk'],
        'Utilities': ['electricity', 'water', 'internet', 'bill', 'phone', 'utility'],
        'Rent': ['rent', 'lease', 'office', 'shop', 'space'],
        'Marketing': ['ad', 'facebook', 'google', 'marketing', 'poster', 'promo', 'branding'],
        'Salaries': ['salary', 'wage', 'payroll', 'employee', 'bonus'],
        'Logistics': ['delivery', 'transport', 'shipping', 'fuel', 'petrol', 'courier']
    };

    for (const [category, keywords] of Object.entries(mapping)) {
        if (keywords.some(k => desc.includes(k))) {
            return category;
        }
    }

    return 'Other';
};
