import React, { useState, useEffect } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { procurementService } from '../../api/procurement.service';
import { ClipboardList } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function PurchaseReport() {
    const { formatCurrency } = useCurrency();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    });

    useEffect(() => { fetchData(); }, [dateRange]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await procurementService.getPurchaseOrders();
            const list = Array.isArray(res) ? res : res?.data || [];
            const filtered = list.filter(po => {
                const d = new Date(po.orderDate || po.createdAt);
                return d >= dateRange.from && d <= dateRange.to;
            });
            setData(filtered);
        } catch { setData([]); }
        finally { setLoading(false); }
    };

    const totalSpent = data.reduce((s, po) => s + (po.total || 0), 0);
    const received = data.filter(po => po.status === 'RECEIVED').length;
    const pending = data.filter(po => po.status === 'SENT' || po.status === 'PARTIAL').length;
    const cancelled = data.filter(po => po.status === 'CANCELLED').length;

    const summaryCards = [
        { label: 'Total POs', value: data.length },
        { label: 'Total Spent', value: formatCurrency(totalSpent) },
        { label: 'Received', value: received, color: 'text-emerald-500' },
        { label: 'Pending', value: pending, color: 'text-amber-500' },
        { label: 'Cancelled', value: cancelled, color: 'text-rose-500' },
    ];

    const columns = [
        { header: 'PO #', render: r => r.poNumber || `PO-${r.id}` },
        { header: 'Date', render: r => new Date(r.orderDate || r.createdAt).toLocaleDateString() },
        { header: 'Supplier', render: r => r.supplierName || r.supplier?.name || '-' },
        { header: 'Items', render: r => r.lineItems?.length || r.items?.length || '-' },
        { header: 'Total', render: r => formatCurrency(r.total || 0) },
        { header: 'Status', render: r => <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${r.status === 'RECEIVED' ? 'bg-emerald-500/10 text-emerald-500' : r.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>{r.status}</span> },
        { header: 'Delivery', render: r => r.expectedDelivery ? new Date(r.expectedDelivery).toLocaleDateString() : '-' },
    ];

    return (
        <ReportLayout title="Purchase Report" subtitle="Purchase orders & supplier spending" icon={ClipboardList} summaryCards={summaryCards} dateRange={dateRange} onDateChange={setDateRange} loading={loading}>
            <ReportTable columns={columns} data={data} emptyMessage="No purchase orders found for this period." />
        </ReportLayout>
    );
}
