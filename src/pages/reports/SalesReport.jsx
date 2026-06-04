import React, { useState, useEffect } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { invoiceService } from '../../api/invoice.service';
import { FileText } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function SalesReport() {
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
            const res = await invoiceService.getInvoices({
                from: dateRange.from.toISOString().split('T')[0],
                to: dateRange.to.toISOString().split('T')[0],
            });
            const list = Array.isArray(res) ? res : res?.content || res?.data || [];
            setData(list);
        } catch { setData([]); }
        finally { setLoading(false); }
    };

    const totalSales = data.reduce((s, i) => s + (i.totalAmount || i.total || 0), 0);
    const paidInvoices = data.filter(i => i.status === 'PAID');
    const unpaidInvoices = data.filter(i => i.status !== 'PAID' && i.status !== 'CANCELLED');
    const totalPaid = paidInvoices.reduce((s, i) => s + (i.totalAmount || i.total || 0), 0);
    const totalUnpaid = unpaidInvoices.reduce((s, i) => s + (i.totalAmount || i.total || 0), 0);
    const avgOrder = data.length ? totalSales / data.length : 0;

    const summaryCards = [
        { label: 'Total Sales', value: formatCurrency(totalSales) },
        { label: 'Paid', value: formatCurrency(totalPaid), color: 'text-emerald-500' },
        { label: 'Unpaid', value: formatCurrency(totalUnpaid), color: 'text-amber-500' },
        { label: 'Avg Order', value: formatCurrency(avgOrder) },
        { label: 'Invoices', value: data.length },
    ];

    const columns = [
        { header: 'Invoice #', key: 'invoiceNumber' },
        { header: 'Date', render: r => new Date(r.invoiceDate).toLocaleDateString() },
        { header: 'Customer', render: r => r.customerName || r.customer?.name || 'Walk-in' },
        { header: 'Items', render: r => r.itemCount ?? '-' },
        { header: 'Discount', render: r => formatCurrency(r.totalDiscount || 0) },
        { header: 'Total', render: r => formatCurrency(r.totalAmount || r.total || 0) },
        { header: 'Status', render: r => <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${r.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-500' : r.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>{r.status}</span> },
    ];

    return (
        <ReportLayout title="Sales Report" subtitle="Revenue & invoice breakdown" icon={FileText} summaryCards={summaryCards} dateRange={dateRange} onDateChange={setDateRange} loading={loading}>
            <ReportTable columns={columns} data={data} emptyMessage="No sales found for this period." />
        </ReportLayout>
    );
}
