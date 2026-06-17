import React, { useState, useEffect } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { invoiceService } from '../../api/invoice.service';
import { expenseService } from '../../api/expense.service';
import { reportService } from '../../api/report.service';
import { TrendingUp } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useTheme } from '../../context/ThemeContext';

export default function ProfitLossReport() {
    const { formatCurrency } = useCurrency();
    const { isDarkMode } = useTheme();
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    });

    useEffect(() => { fetchData(); }, [dateRange]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [invRes, expRes, analyticsRes] = await Promise.all([
                invoiceService.getInvoices({ from: dateRange.from.toISOString().split('T')[0], to: dateRange.to.toISOString().split('T')[0] }),
                expenseService.getExpenses(),
                reportService.getAnalytics(dateRange.from.toISOString().split('T')[0], dateRange.to.toISOString().split('T')[0]),
            ]);

            const invList = Array.isArray(invRes) ? invRes : invRes?.content || invRes?.data || [];
            setInvoices(invList.filter(i => i.status === 'PAID'));

            const expList = Array.isArray(expRes) ? expRes : expRes?.data || [];
            setExpenses(expList.filter(e => {
                const d = new Date(e.expenseDate);
                return d >= dateRange.from && d <= dateRange.to;
            }));

            setAnalytics(analyticsRes?.metrics || null);
        } catch { setInvoices([]); setExpenses([]); setAnalytics(null); }
        finally { setLoading(false); }
    };

    // Use analytics data for proper COGS calculation, fallback to calculations if unavailable
    const revenue = analytics?.totalSales || invoices.reduce((s, i) => s + (i.totalAmount || i.total || 0), 0);
    const cogs = analytics?.cogs || 0; // Proper COGS from analytics (sum of quantity * unitCost)
    const opex = analytics?.totalExpenses || expenses.reduce((s, e) => s + (e.amount || 0), 0);
    const grossProfit = analytics?.grossProfit || (revenue - cogs);
    const netProfit = analytics?.profit || (grossProfit - opex);
    const margin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : '0.0';

    // Category breakdown for expenses
    const expByCategory = {};
    expenses.forEach(e => { const c = e.category || 'Other'; expByCategory[c] = (expByCategory[c] || 0) + (e.amount || 0); });
    const expenseRows = Object.entries(expByCategory).map(([cat, amt]) => ({ category: cat, amount: amt }));

    const summaryCards = [
        { label: 'Revenue', value: formatCurrency(revenue), color: 'text-emerald-500' },
        { label: 'Cost of Goods', value: formatCurrency(cogs) },
        { label: 'Gross Profit', value: formatCurrency(grossProfit), color: grossProfit >= 0 ? 'text-emerald-500' : 'text-rose-500' },
        { label: 'Expenses', value: formatCurrency(opex), color: 'text-amber-500' },
        { label: 'Net Profit', value: formatCurrency(netProfit), color: netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500' },
    ];

    const sectionTitle = (text) => (
        <div className={`px-4 py-3 border-b ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'} print:bg-gray-100 print:border-gray-300`}>
            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} print:text-gray-600`}>{text}</span>
        </div>
    );

    const lineItem = (label, value, bold = false, color = '', key = null) => (
        <div key={key} className={`flex justify-between px-4 py-2.5 border-b ${isDarkMode ? 'border-white/[0.03]' : 'border-slate-50'} print:border-gray-200`}>
            <span className={`text-xs ${bold ? 'font-black uppercase' : 'font-semibold'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} print:text-black`}>{label}</span>
            <span className={`text-xs ${bold ? 'font-black' : 'font-semibold'} ${color || (isDarkMode ? 'text-white' : 'text-slate-900')} print:text-black`}>{formatCurrency(value)}</span>
        </div>
    );

    return (
        <ReportLayout title="Profit & Loss" subtitle="Revenue, costs and net income" icon={TrendingUp} summaryCards={summaryCards} dateRange={dateRange} onDateChange={setDateRange} loading={loading}>
            <div>
                {sectionTitle('Revenue')}
                {lineItem('Sales Revenue (Paid Invoices)', revenue)}
                {lineItem('Total Revenue', revenue, true, 'text-emerald-500')}

                {sectionTitle('Cost of Goods Sold')}
                {lineItem('Received Purchase Orders', cogs)}
                {lineItem('Total COGS', cogs, true)}

                {sectionTitle('Gross Profit')}
                {lineItem('Revenue - COGS', grossProfit, true, grossProfit >= 0 ? 'text-emerald-500' : 'text-rose-500')}

                {sectionTitle('Operating Expenses')}
                {expenseRows.map((r, i) => lineItem(r.category, r.amount, false, '', `expense-${i}`))}
                {expenseRows.length === 0 && lineItem('No expenses recorded', 0, false, '', 'expense-empty')}
                {lineItem('Total Expenses', opex, true, 'text-amber-500', 'expense-total')}

                {sectionTitle('Net Profit / Loss')}
                {lineItem('Gross Profit - Operating Expenses', netProfit, true, netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500')}
                <div className={`flex justify-between px-4 py-3 ${isDarkMode ? 'bg-white/[0.02]' : 'bg-slate-50'} print:bg-gray-100`}>
                    <span className={`text-xs font-black uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Profit Margin</span>
                    <span className={`text-xs font-black ${Number(margin) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{margin}%</span>
                </div>
            </div>
        </ReportLayout>
    );
}
