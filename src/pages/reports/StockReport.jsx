import React, { useState, useEffect } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { productService } from '../../api/product.service';
import { Package } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function StockReport() {
    const { formatCurrency } = useCurrency();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await productService.getProducts();
            const list = Array.isArray(res) ? res : res?.data || [];
            setData(list);
        } catch { setData([]); }
        finally { setLoading(false); }
    };

    const totalProducts = data.length;
    const totalStockValue = data.reduce((s, p) => s + ((p.quantity || p.stock || 0) * (p.costPrice || p.cost || 0)), 0);
    const totalRetailValue = data.reduce((s, p) => s + ((p.quantity || p.stock || 0) * (p.sellingPrice || p.price || 0)), 0);
    const lowStock = data.filter(p => {
        const qty = p.quantity || p.stock || 0;
        const reorder = p.reorderLevel || p.reorderPoint || 5;
        return qty > 0 && qty <= reorder;
    }).length;
    const outOfStock = data.filter(p => (p.quantity || p.stock || 0) === 0).length;

    const summaryCards = [
        { label: 'Total Products', value: totalProducts },
        { label: 'Stock Value (Cost)', value: formatCurrency(totalStockValue) },
        { label: 'Retail Value', value: formatCurrency(totalRetailValue), color: 'text-emerald-500' },
        { label: 'Low Stock', value: lowStock, color: 'text-amber-500' },
        { label: 'Out of Stock', value: outOfStock, color: 'text-rose-500' },
    ];

    const getStockStatus = (p) => {
        const qty = p.quantity || p.stock || 0;
        const reorder = p.reorderLevel || p.reorderPoint || 5;
        if (qty === 0) return { text: 'Out of Stock', color: 'bg-rose-500/10 text-rose-500' };
        if (qty <= reorder) return { text: 'Low Stock', color: 'bg-amber-500/10 text-amber-500' };
        return { text: 'In Stock', color: 'bg-emerald-500/10 text-emerald-500' };
    };

    const columns = [
        { header: 'SKU', render: r => r.sku || '-' },
        { header: 'Product', key: 'name' },
        { header: 'Category', render: r => r.category?.name || r.categoryName || '-' },
        { header: 'Qty', render: r => r.quantity || r.stock || 0 },
        { header: 'Cost Price', render: r => formatCurrency(r.costPrice || r.cost || 0) },
        { header: 'Sell Price', render: r => formatCurrency(r.sellingPrice || r.price || 0) },
        { header: 'Stock Value', render: r => formatCurrency((r.quantity || r.stock || 0) * (r.costPrice || r.cost || 0)) },
        { header: 'Status', render: r => { const s = getStockStatus(r); return <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${s.color}`}>{s.text}</span>; } },
    ];

    return (
        <ReportLayout title="Stock Report" subtitle="Inventory valuation & status" icon={Package} summaryCards={summaryCards} loading={loading}>
            <ReportTable columns={columns} data={data} emptyMessage="No products found." />
        </ReportLayout>
    );
}
