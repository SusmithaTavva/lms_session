import React from 'react';
import Papa from 'papaparse';
import DateRangeFilter from '../../../components/DateRangeFilter';
import { Users, BookOpen, Clock, Award, TrendingUp, TrendingDown, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboardView = ({ stats, chartData, loading, dateRange, setDateRange }) => {
  // Download CSV handler
  const handleDownload = () => {
    const data = [stats];
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'admin-analytics-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  if (loading) return <div className="p-10 text-slate-400 animate-pulse font-medium">Syncing data...</div>;

  const StatCard = ({ label, value, icon: Icon, color, change }) => {
    const isPositive = change >= 0;
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;
    const trendColor = isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50';
    
    return (
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm group hover:border-indigo-500 transition-all">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon size={22} />
          </div>
          {change !== undefined && (
            <span className={`flex items-center gap-1 text-xs font-bold ${trendColor} px-2 py-1 rounded-md`}>
              <TrendIcon size={12} /> {isPositive ? '+' : ''}{change}%
            </span>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</p>
          <h3 className="text-3xl font-semibold text-primary-900 tracking-tight">{value}</h3>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 font-sans">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-semibold text-primary-900 tracking-tight">Analytics Overview</h1>
          <p className="text-slate-500 mt-1 font-medium text-base">Real-time performance metrics across the platform.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-64 transition-all" placeholder="Search parameters..." />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Total Students" value={stats?.totalStudents ?? 0} icon={Users} color="bg-indigo-50 text-indigo-600" change={stats?.studentsChange} />
        <StatCard label="Total Instructors" value={stats?.totalInstructors ?? 0} icon={Users} color="bg-emerald-50 text-emerald-600" change={stats?.instructorsChange} />
        <StatCard label="Pending Courses" value={stats?.pendingCourses ?? 0} icon={BookOpen} color="bg-amber-50 text-amber-600" change={stats?.pendingCoursesChange} />
        <StatCard label="Certificates Issued" value={stats?.certificates ?? 0} icon={Award} color="bg-rose-50 text-rose-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-[450px] flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-base font-semibold text-primary-900 uppercase tracking-wide">Learning Activity</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Lessons Completed</div>
            </div>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} dy={10} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="lessons" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Analytics Filter & Summary Card */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-primary-900 uppercase tracking-wide mb-4">Download Analytics</h3>
            <DateRangeFilter value={dateRange} onChange={setDateRange} />
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-primary-900 uppercase tracking-wide mb-3">Current Range Summary</p>
            <div className="bg-slate-50 rounded-lg p-4 mb-3">
              <div className="text-xs font-medium text-slate-600 mb-2">
                {dateRange?.startDate && dateRange?.endDate 
                  ? `${dateRange.startDate} to ${dateRange.endDate}` 
                  : '📊 All Time Data'}
              </div>
              <div className="grid grid-cols-1 gap-2 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-primary-900 font-semibold">Students:</span>
                  <span className="text-sm font-bold text-primary-900">{stats?.totalStudents ?? 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-primary-900 font-semibold">Instructors:</span>
                  <span className="text-sm font-bold text-primary-900">{stats?.totalInstructors ?? 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-primary-900 font-semibold">Pending Courses:</span>
                  <span className="text-sm font-bold text-primary-900">{stats?.pendingCourses ?? 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-primary-900 font-semibold">Certificates:</span>
                  <span className="text-sm font-bold text-primary-900">{stats?.certificates ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleDownload} 
            className="w-full mt-4 py-3 bg-primary-900 text-white hover:bg-black rounded-lg text-sm font-bold transition-all shadow-md hover:shadow-lg"
          >
            Download Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardView;