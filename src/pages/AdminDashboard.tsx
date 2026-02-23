import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
    LogOut, Download, Search, CheckCircle, Clock, DollarSign, Filter, RefreshCcw
} from 'lucide-react';
import './AdminDashboard.css';

interface Donation {
    id: string;
    first_name: string;
    last_name: string;
    phone: string;
    address: string;
    amount: number;
    status: 'pending' | 'confirmed';
    created_at: string;
}

export default function AdminDashboard() {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed'>('all');
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();

    const fetchDonations = async () => {
        setRefreshing(true);
        try {
            const { data, error } = await supabase
                .from('donations')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setDonations(data || []);
        } catch (err) {
            console.error('Error fetching donations', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDonations();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/admin/login');
    };

    const confirmDonation = async (id: string) => {
        try {
            const { error } = await supabase
                .from('donations')
                .update({ status: 'confirmed' })
                .eq('id', id);

            if (error) throw error;

            // Update local state locally
            setDonations(prev => prev.map(d => d.id === id ? { ...d, status: 'confirmed' } : d));
        } catch (err) {
            console.error('Error confirming donation', err);
        }
    };

    const exportToCSV = () => {
        const headers = ['المعرف', 'الاسم', 'اللقب', 'الهاتف', 'العنوان', 'المبلغ (دج)', 'الحالة', 'تاريخ التسجيل'];
        const csvContent = [
            headers.join(','),
            ...filteredDonations.map(d => [
                d.id,
                d.first_name,
                d.last_name,
                d.phone,
                `"${d.address.replace(/"/g, '""')}"`, // Handle commas in address
                d.amount,
                d.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار',
                new Date(d.created_at).toLocaleDateString('ar-DZ')
            ].join(','))
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `donations_export_${new Date().toLocaleDateString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // KPIs
    const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);
    const receivedAmount = donations.filter(d => d.status === 'confirmed').reduce((sum, d) => sum + d.amount, 0);
    const pendingAmount = donations.filter(d => d.status === 'pending').reduce((sum, d) => sum + d.amount, 0);

    // Filtered List
    const filteredDonations = useMemo(() => {
        return donations.filter(d => {
            const matchesSearch =
                d.first_name.includes(search) ||
                d.last_name.includes(search) ||
                d.phone.includes(search);
            const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [donations, search, statusFilter]);

    // Chart Data Preparation (Grouping by date)
    const chartData = useMemo(() => {
        const grouped = donations.reduce((acc, current) => {
            const date = new Date(current.created_at).toLocaleDateString('ar-DZ', { month: 'short', day: 'numeric' });
            if (!acc[date]) {
                acc[date] = { name: date, المؤكدة: 0, قيد_الانتظار: 0 };
            }
            if (current.status === 'confirmed') {
                acc[date].المؤكدة += current.amount;
            } else {
                acc[date].قيد_الانتظار += current.amount;
            }
            return acc;
        }, {} as Record<string, any>);

        // Return the last 7 days sorted
        return Object.values(grouped).slice(0, 7).reverse(); // Very simple approach, assuming desc order
    }, [donations]);

    if (loading) {
        return (
            <div className="flex-center">
                <div className="spinner-large"></div>
            </div>
        );
    }

    return (
        <div className="dashboard-wrapper animate-fade-in">
            <header className="dashboard-header">
                <div className="header-title">
                    <h1>لوحة تحكم المشرفين</h1>
                    <p>إدارة التبرعات والإحصائيات</p>
                </div>
                <div className="header-actions">
                    <button className="btn btn-outline" onClick={handleLogout}>
                        <LogOut size={20} className="ml-2" /> تسجيل الخروج
                    </button>
                </div>
            </header>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-icon total-icon">
                        <DollarSign size={24} />
                    </div>
                    <div className="kpi-content">
                        <h3 className="kpi-label">إجمالي التبرعات</h3>
                        <p className="kpi-value">{totalAmount.toLocaleString()} دج</p>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon received-icon">
                        <CheckCircle size={24} />
                    </div>
                    <div className="kpi-content">
                        <h3 className="kpi-label">المبالغ المستلمة</h3>
                        <p className="kpi-value text-success">{receivedAmount.toLocaleString()} دج</p>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon pending-icon">
                        <Clock size={24} />
                    </div>
                    <div className="kpi-content">
                        <h3 className="kpi-label">المبالغ قيد الانتظار</h3>
                        <p className="kpi-value text-warning">{pendingAmount.toLocaleString()} دج</p>
                    </div>
                </div>
            </div>

            <div className="dashboard-main-grid">
                {/* Chart Section */}
                <div className="card chart-card">
                    <div className="card-header">
                        <h3>تطور التبرعات (أخر الأيام)</h3>
                    </div>
                    <div className="card-body" style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <RechartsTooltip
                                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                    contentStyle={{ textAlign: 'right', direction: 'rtl', borderRadius: '8px' }}
                                />
                                <Legend wrapperStyle={{ direction: 'rtl' }} />
                                <Bar dataKey="المؤكدة" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="قيد_الانتظار" fill="#eab308" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Data Table Section */}
                <div className="card table-card full-width">
                    <div className="card-header table-header-flex">
                        <h3>قائمة التبرعات</h3>
                        <div className="table-actions">
                            <button className="icon-btn" onClick={fetchDonations} disabled={refreshing} title="تحديث">
                                <RefreshCcw size={20} className={refreshing ? 'animate-spin' : ''} />
                            </button>
                            <button className="btn btn-outline btn-sm" onClick={exportToCSV}>
                                <Download size={18} className="ml-2" /> تصدير CSV
                            </button>
                        </div>
                    </div>

                    <div className="table-filters">
                        <div className="search-box">
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="ابحث بالاسم أو الهاتف..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="filter-input"
                            />
                        </div>
                        <div className="filter-box">
                            <Filter size={18} className="filter-icon" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as any)}
                                className="filter-select"
                            >
                                <option value="all">كل الحالات</option>
                                <option value="pending">قيد الانتظار</option>
                                <option value="confirmed">مؤكدة (مستلمة)</option>
                            </select>
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="donations-table">
                            <thead>
                                <tr>
                                    <th>الاسم واللقب</th>
                                    <th>الهاتف</th>
                                    <th>العنوان</th>
                                    <th>المبلغ</th>
                                    <th>الحالة</th>
                                    <th>تاريخ التسجيل</th>
                                    <th>الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDonations.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-6 text-gray-500">
                                            لا توجد تبرعات مطابقة للبحث
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDonations.map((d) => (
                                        <tr key={d.id}>
                                            <td className="font-semibold">{d.first_name} {d.last_name}</td>
                                            <td dir="ltr" className="text-right">{d.phone}</td>
                                            <td className="truncate-text" title={d.address}>{d.address}</td>
                                            <td className="font-bold text-primary">{d.amount.toLocaleString()} دج</td>
                                            <td>
                                                <span className={`status-badge ${d.status}`}>
                                                    {d.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'}
                                                </span>
                                            </td>
                                            <td>{new Date(d.created_at).toLocaleDateString('ar-DZ')}</td>
                                            <td>
                                                {d.status === 'pending' ? (
                                                    <button
                                                        className="btn-confirm"
                                                        onClick={() => confirmDonation(d.id)}
                                                        title="تأكيد الاستلام"
                                                    >
                                                        <CheckCircle size={18} className="ml-1" /> تأكيد
                                                    </button>
                                                ) : (
                                                    <span className="text-success text-sm flex items-center">
                                                        <CheckCircle size={16} className="ml-1" /> تم الاستلام
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
