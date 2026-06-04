import React, { useState, useEffect, useMemo } from 'react';
import ReportLayout, { ReportTable } from '../../components/reports/ReportLayout';
import { cashRegisterService } from '../../api/cashRegister.service';
import { Wallet } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

export default function RegisterReport() {
    const { formatCurrency } = useCurrency();
    const { user, profile } = useAuth();
    const businessId = useMemo(() => profile?.id || user?.businessId, [profile?.id, user?.businessId]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    });

    useEffect(() => { fetchData(); }, [dateRange]);

    useEffect(() => {
        console.log('[RegisterReport] Data state changed:', data.length, 'items');
        if (data.length > 0) {
            console.log('[RegisterReport] First data item:', data[0]);
        }
    }, [data]);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            if (!businessId) {
                setData([]);
                setError('Business ID not found. Please log in again.');
                return;
            }
            const res = await cashRegisterService.getSessionHistory(businessId, 0, 1000);
            console.log('[RegisterReport] Raw API response:', JSON.stringify(res, null, 2));

            // Handle ApiResponse<Page<T>> structure: res.data.content
            let list = [];
            if (Array.isArray(res)) {
                list = res;
                console.log('[RegisterReport] Response is array, length:', list.length);
            } else if (res?.data?.content) {
                list = res.data.content;
                console.log('[RegisterReport] Extracted from res.data.content, length:', list.length);
            } else if (res?.data) {
                list = Array.isArray(res.data) ? res.data : res.data.content || res.data.data || [];
                console.log('[RegisterReport] Extracted from res.data, length:', list.length);
            } else if (res?.content) {
                list = res.content;
                console.log('[RegisterReport] Extracted from res.content, length:', list.length);
            }

            console.log('[RegisterReport] Parsed list length:', list.length);
            if (list.length > 0) {
                console.log('[RegisterReport] First session:', list[0]);
                console.log('[RegisterReport] First session openTime:', list[0].openTime);
            }

            console.log('[RegisterReport] Date range:', {
                from: dateRange.from.toISOString(),
                to: dateRange.to.toISOString()
            });

            const filtered = list.filter(s => {
                // Handle Java LocalDateTime format (2024-01-15T10:30:00)
                const dateStr = s.openTime || s.createdAt;
                if (!dateStr) {
                    console.log(`[RegisterReport] Session ${s.id}: No date found`);
                    return false;
                }
                const sessionDate = new Date(dateStr);
                const isValidDate = !isNaN(sessionDate.getTime());
                const isInRange = isValidDate && sessionDate >= dateRange.from && sessionDate <= dateRange.to;
                console.log(`[RegisterReport] Session ${s.id}: dateStr=${dateStr}, parsed=${sessionDate.toISOString()}, valid=${isValidDate}, inRange=${isInRange}`);
                return isInRange;
            });

            console.log('[RegisterReport] Filtered count:', filtered.length, 'out of', list.length);
            setData(filtered);
        } catch (err) {
            console.error('Failed to load register sessions:', err);
            setData([]);
            setError(err?.response?.data?.message || err?.message || 'Failed to load register sessions');
            toast.error('Failed to load register sessions. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const closedSessions = data.filter(s => s.closeTime);
    const totalCashSales = closedSessions.reduce((s, ses) => s + (ses.cashSales || 0), 0);
    const totalDiscrepancy = closedSessions.reduce((s, ses) => {
        return s + (ses.variance || 0);
    }, 0);

    const summaryCards = [
        { label: 'Total Sessions', value: data.length },
        { label: 'Total Cash Sales', value: formatCurrency(totalCashSales) },
        { label: 'Closed Sessions', value: closedSessions.length },
        { label: 'Total Discrepancy', value: formatCurrency(totalDiscrepancy), color: totalDiscrepancy < 0 ? 'text-rose-500' : 'text-emerald-500' },
    ];

    const columns = [
        { header: '#', render: (r, i) => data.indexOf(r) + 1 },
        { header: 'Opened', render: r => new Date(r.openTime || r.createdAt).toLocaleString() },
        { header: 'Closed', render: r => r.closeTime ? new Date(r.closeTime).toLocaleString() : 'Active' },
        { header: 'Opening Bal', render: r => formatCurrency(r.openingBalance || 0) },
        { header: 'Cash Sales', render: r => formatCurrency(r.cashSales || 0) },
        { header: 'Card Sales', render: r => formatCurrency(r.cardSales || 0) },
        { header: 'Expected', render: r => formatCurrency(r.expectedCash || 0) },
        { header: 'Actual', render: r => r.actualCash != null ? formatCurrency(r.actualCash) : '-' },
        { header: 'Variance', render: r => {
            if (!r.closeTime) return '-';
            const variance = r.variance || 0;
            return <span className={variance < 0 ? 'text-rose-500' : variance > 0 ? 'text-amber-500' : 'text-emerald-500'}>{formatCurrency(variance)}</span>;
        }},
    ];

    return (
        <ReportLayout
            title="Register Report"
            subtitle="Cash register session history"
            icon={Wallet}
            summaryCards={summaryCards}
            dateRange={dateRange}
            onDateChange={setDateRange}
            loading={loading}
        >
            {error && (
                <div className="mb-4 p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-700">
                    <p className="font-medium">Error loading data</p>
                    <p className="text-sm">{error}</p>
                    <button
                        onClick={fetchData}
                        className="mt-2 px-3 py-1 text-sm bg-rose-600 text-white rounded hover:bg-rose-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}

           

            <ReportTable
                columns={columns}
                data={data}
                emptyMessage={error ? "Fix the error above to load data." : "No register sessions found for this period."}
            />
        </ReportLayout>
    );
}
