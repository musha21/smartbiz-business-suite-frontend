import React, { useState, useEffect, useMemo } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { expenseService } from '../../api/expense.service';
import { CreditCard, Filter } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function ExpenseReport() {
    const { formatCurrency } = useCurrency();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    });
    const [selectedCategory, setSelectedCategory] = useState('');

    useEffect(() => { fetchData(); }, [dateRange, selectedCategory]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const all = await expenseService.getExpenses();
            const list = Array.isArray(all) ? all : all?.data || [];
            const filtered = list.filter(e => {
                const d = new Date(e.expenseDate);
                const matchesDate = d >= dateRange.from && d <= dateRange.to;
                const matchesCategory = !selectedCategory || e.category === selectedCategory;
                return matchesDate && matchesCategory;
            });
            setData(filtered);
        } catch { setData([]); }
        finally { setLoading(false); }
    };

    const total = data.reduce((s, e) => s + (e.amount || 0), 0);
    const categoryMap = {};
    data.forEach(e => { const c = e.category || 'Other'; categoryMap[c] = (categoryMap[c] || 0) + (e.amount || 0); });
    const topCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const days = Math.max(1, Math.ceil((dateRange.to - dateRange.from) / (1000 * 60 * 60 * 24)));

    // Get unique categories from all expenses for filter dropdown
    const allCategories = useMemo(() => {
        const all = Array.isArray(data) ? data : [];
        const cats = [...new Set(all.map(e => e.category).filter(Boolean))];
        return cats.sort();
    }, [data]);

    const summaryCards = [
        { label: 'Total Expenses', value: formatCurrency(total), color: 'text-rose-500' },
        { label: 'Transactions', value: data.length },
        { label: 'Avg / Day', value: formatCurrency(total / days) },
        ...(topCategories.length > 0 ? [{ label: `Top: ${topCategories[0][0]}`, value: formatCurrency(topCategories[0][1]) }] : []),
    ];

    const columns = [
        { header: 'Date', render: r => new Date(r.expenseDate).toLocaleDateString() },
        { header: 'Category', key: 'category' },
        { header: 'Note', render: r => r.note || '-' },
        { header: 'Amount', render: r => formatCurrency(r.amount || 0) },
        { header: 'Source', render: r => r.cashRegisterSessionId ? 'Cash Register' : 'Manual' },
    ];

    return (
        <ReportLayout 
            title="Expense Report" 
            subtitle="Spending breakdown by category" 
            icon={CreditCard} 
            summaryCards={summaryCards} 
            dateRange={dateRange} 
            onDateChange={setDateRange} 
            loading={loading}
            extraControls={
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400" />
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-widest border outline-none bg-white dark:bg-[#1a1b24] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                    >
                        <option value="">All Categories</option>
                        {allCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    {selectedCategory && (
                        <button
                            onClick={() => setSelectedCategory('')}
                            className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-500 hover:text-rose-600"
                        >
                            Clear
                        </button>
                    )}
                </div>
            }
        >
            <ReportTable columns={columns} data={data} emptyMessage="No expenses found for this period." />
        </ReportLayout>
    );
}
