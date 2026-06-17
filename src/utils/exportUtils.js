/**
 * Converts an array of objects to a CSV string.
 * @param {Array<Object>} data The data to convert.
 * @param {Array<Object>} columns The columns to include. Format: { key: 'field', label: 'Label' }
 * @returns {string} The CSV string.
 */
export const convertToCSV = (data, columns) => {
    const headers = columns.map(col => `"${col.label}"`).join(',');
    const rows = data.map(row => {
        return columns.map(col => {
            let val = row[col.key];
            
            // Handle nested objects (like customer.name)
            if (col.key.includes('.')) {
                const parts = col.key.split('.');
                val = row;
                for (const part of parts) {
                    val = val ? val[part] : '';
                }
            }

            // Formatting for specific values
            if (val === null || val === undefined) val = '';
            
            // Escape double quotes
            const stringVal = String(val).replace(/"/g, '""');
            return `"${stringVal}"`;
        }).join(',');
    });

    return [headers, ...rows].join('\n');
};

/**
 * Triggers a download of a CSV file.
 * @param {string} csvContent The CSV string content.
 * @param {string} filename The name of the file to save.
 */
export const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
