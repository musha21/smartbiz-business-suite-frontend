import React, { useState, useEffect } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { customerService } from '../../api/customer.service';
import { supplierService } from '../../api/supplier.service';
import { invoiceService } from '../../api/invoice.service';
import { Users } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useTheme } from '../../context/ThemeContext';

export default function ContactsReport() {
    const { formatCurrency } = useCurrency();
    const { isDarkMode } = useTheme();
    const [tab, setTab] = useState('customers');
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [custRes, suppRes, invRes] = await Promise.all([
                customerService.getCustomers(),
                supplierService.getSuppliers(),
                invoiceService.getInvoices({}),
            ]);

            const custList = Array.isArray(custRes) ? custRes : custRes?.data || [];
            const invList = Array.isArray(invRes) ? invRes : invRes?.content || invRes?.data || [];

            // Enrich customers with invoice data
            const enrichedCustomers = custList.map(c => {
                const custInvoices = invList.filter(i => i.customerId === c.id || i.customer?.id === c.id);
                const totalSpent = custInvoices.reduce((s, i) => s + (i.totalAmount || i.total || 0), 0);
                const lastInv = custInvoices.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))[0];
                return { ...c, totalInvoices: custInvoices.length, totalSpent, lastPurchase: lastInv?.createdAt || lastInv?.date || null };
            }).sort((a, b) => b.totalSpent - a.totalSpent);

            const suppList = Array.isArray(suppRes) ? suppRes : suppRes?.data || [];

            setCustomers(enrichedCustomers);
            setSuppliers(suppList);
        } catch { setCustomers([]); setSuppliers([]); }
        finally { setLoading(false); }
    };

    const totalCustomerSpend = customers.reduce((s, c) => s + (c.totalSpent || 0), 0);

    const summaryCards = tab === 'customers' ? [
        { label: 'Total Customers', value: customers.length },
        { label: 'Total Revenue', value: formatCurrency(totalCustomerSpend), color: 'text-emerald-500' },
        { label: 'Avg / Customer', value: formatCurrency(customers.length ? totalCustomerSpend / customers.length : 0) },
    ] : [
        { label: 'Total Suppliers', value: suppliers.length },
    ];

    const customerColumns = [
        { header: 'Name', key: 'name' },
        { header: 'Phone', key: 'phone' },
        { header: 'Email', key: 'email' },
        { header: 'Invoices', render: r => r.totalInvoices || 0 },
        { header: 'Total Spent', render: r => formatCurrency(r.totalSpent || 0) },
        { header: 'Last Purchase', render: r => r.lastPurchase ? new Date(r.lastPurchase).toLocaleDateString() : 'Never' },
    ];

    const supplierColumns = [
        { header: 'Name', key: 'name' },
        { header: 'Phone', key: 'phone' },
        { header: 'Email', key: 'email' },
        { header: 'Company', key: 'company' },
        { header: 'Address', render: r => r.address || '-' },
    ];

    return (
        <ReportLayout title="Contacts Report" subtitle="Customer & supplier directory" icon={Users} summaryCards={summaryCards} loading={loading}>
            {/* Tab Switcher */}
            <div className={`flex border-b print:hidden ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                {['customers', 'suppliers'].map(t => (
                    <button key={t} onClick={() => setTab(t)} className={`px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${tab === t ? 'border-indigo-600 text-indigo-500' : `border-transparent ${isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-700'}`}`}>
                        {t === 'customers' ? `Customers (${customers.length})` : `Suppliers (${suppliers.length})`}
                    </button>
                ))}
            </div>
            {tab === 'customers'
                ? <ReportTable columns={customerColumns} data={customers} emptyMessage="No customers found." />
                : <ReportTable columns={supplierColumns} data={suppliers} emptyMessage="No suppliers found." />
            }
        </ReportLayout>
    );
}
