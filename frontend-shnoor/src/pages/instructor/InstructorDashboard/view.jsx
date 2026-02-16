import React, { useState } from 'react';
import Papa from 'papaparse';
import DateRangeFilter from '../../../components/DateRangeFilter';
import {
  Users,
  BookOpen,
  Star,
  Plus,
  Folder,
  MessageSquare,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Mail,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const InstructorDashboardView = ({ loading, userName, stats, navigate, dateRange, setDateRange }) => {
  const performanceData = [];
  const [searchTerm, setSearchTerm] = useState('');

  // Download CSV handler
  const handleDownload = () => {
    const data = [stats];
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'instructor-analytics-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-slate-500 font-medium animate-pulse">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] px-6 py-4 font-sans text-primary-900">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* HEADER */}
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-semibold tracking-tight">
            Instructor Portal
          </h1>
          <p className="text-slate-500 mt-1">
            Welcome back, {userName}. Overview of your course performance.
          </p>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <KpiCard
            title="My Courses"
            value={stats.myCourses}
            change={stats.coursesChange}
            isPositive
            icon={<BookOpen size={20} />}
          />
          <KpiCard
            title="Total Students"
            value={stats.totalStudents}
            change={stats.studentsChange}
            isPositive
            icon={<Users size={20} />}
          />
          <KpiCard
            title="Average Rating"
            value={stats.avgRating}
            change={null}
            isPositive={stats.avgRating >= 4}
            icon={<Star size={20} />}
          />
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ENGAGEMENT TRENDS */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 shadow-sm p-6 h-[380px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-base">Engagement Trends</h3>
              <span className="text-xs text-indigo-600">Student Activity</span>
            </div>

            <div className="flex-1 border border-dashed border-slate-200 rounded-md flex items-center justify-center text-slate-400 text-sm">
              No engagement data available
            </div>
          </div>

          {/* QUICK ACTIONS / ANALYTICS FILTER */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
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
                    <span className="text-xs text-primary-900 font-semibold">My Courses:</span>
                    <span className="text-sm font-bold text-primary-900">{stats?.myCourses ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-primary-900 font-semibold">Total Students:</span>
                    <span className="text-sm font-bold text-primary-900">{stats?.totalStudents ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-primary-900 font-semibold">Avg Rating:</span>
                    <span className="text-sm font-bold text-primary-900">{stats?.avgRating ?? 0}</span>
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

        {/* STUDENT PERFORMANCE MATRIX */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center px-6 py-4 border-b">
            <h3 className="font-semibold text-base">Student Performance Matrix</h3>
            <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter students..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#f8fafc] border-b">
                <tr>
                  {['Student Name', 'Course', 'Progress', 'Avg. Score', 'Status', 'Actions'].map(h => (
                    <th
                      key={h}
                      className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600 text-left"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-400">
                    No student data available
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InstructorDashboardView;

/* ---------- SUB COMPONENTS ---------- */

const KpiCard = ({ title, value, change, isPositive, icon }) => (
  <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 h-[140px] flex flex-col justify-between">
    <div className="flex justify-between">
      <div>
        <p className="text-xs font-semibold uppercase text-slate-500">{title}</p>
        <h3 className="text-3xl font-semibold mt-1">{value}</h3>
      </div>
      <div className="text-slate-400">{icon}</div>
    </div>
    {change !== null && change !== undefined ? (
      <div className="flex items-center gap-1.5 text-sm mt-3">
        {change >= 0 ? (
          <TrendingUp size={16} className="text-emerald-600" />
        ) : (
          <TrendingDown size={16} className="text-red-600" />
        )}
        <span className={change >= 0 ? 'text-emerald-600' : 'text-red-600'}>
          {change >= 0 ? '+' : ''}{change}%
        </span>
      </div>
    ) : (
      <div className="flex items-center gap-1.5 text-sm mt-3">
        {isPositive ? (
          <ArrowUpRight size={16} className="text-emerald-600" />
        ) : (
          <ArrowDownRight size={16} className="text-rose-600" />
        )}
        <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
          {isPositive ? '4.8 Target' : 'Below Target'}
        </span>
      </div>
    )}
  </div>
);

const ActionButton = ({ icon, title, description, onClick, color }) => {
  const colorMap = {
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600'
  };

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 border border-slate-200 rounded-lg hover:shadow-sm transition"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
        {icon}
      </div>
      <div className="text-left">
        <div className="font-semibold text-sm">{title}</div>
        <div className="text-xs text-slate-500">{description}</div>
      </div>
    </button>
  );
};
