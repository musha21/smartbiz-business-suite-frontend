import { describe, it, expect } from 'vitest';
import { convertToCSV } from '../utils/exportUtils';

describe('exportUtils', () => {
    it('should convert data to CSV correctly', () => {
        const data = [
            { id: 1, name: 'Product A', price: 100 },
            { id: 2, name: 'Product B', price: 200 }
        ];
        const columns = [
            { key: 'name', label: 'Product Name' },
            { key: 'price', label: 'Price' }
        ];

        const csv = convertToCSV(data, columns);
        const lines = csv.split('\n');

        expect(lines[0]).toBe('"Product Name","Price"');
        expect(lines[1]).toBe('"Product A","100"');
        expect(lines[2]).toBe('"Product B","200"');
    });

    it('should handle nested objects in CSV conversion', () => {
        const data = [
            { id: 1, customer: { name: 'John Doe' }, total: 100 }
        ];
        const columns = [
            { key: 'customer.name', label: 'Customer' },
            { key: 'total', label: 'Total' }
        ];

        const csv = convertToCSV(data, columns);
        const lines = csv.split('\n');

        expect(lines[1]).toBe('"John Doe","100"');
    });
});
