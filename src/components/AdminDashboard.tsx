import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Calendar, 
  DollarSign, 
  MessageSquare, 
  Clock, 
  ArrowUpRight, 
  CheckCircle, 
  AlertCircle,
  Package,
  ArrowRight,
  TrendingUp,
  BarChart as BarChartIcon,
  PackagePlus,
  Megaphone,
  CalendarPlus,
  Zap,
  ShieldCheck,
  RefreshCw,
  Download,
  Sun,
  Moon,
  FileText,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Rocket
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Booking, Transaction, Feedback, ProductService } from '../types';
import { formatETB } from '../utils';
import RecentActivityFeed from './RecentActivityFeed';
import AdminFailedLoginAlerts from './AdminFailedLoginAlerts';
import InventoryLowWidget from './InventoryLowWidget';
import RevenueAlertWidget from './RevenueAlertWidget';
import DataSyncBackupWidget from './DataSyncBackupWidget';

interface AdminDashboardProps {
  bookings: Booking[];
  transactions: Transaction[];
  feedback: Feedback[];
  products?: ProductService[];
  onSetTab: (tab: any) => void;
  onUpdateProduct?: (id: string, payload: Partial<ProductService>) => Promise<boolean>;
  onRefresh?: () => Promise<void> | void;
  onRestoreTransactions?: (restored: Transaction[]) => void;
  lastUpdated?: string;
  isLoading?: boolean;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

const CHART_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function AdminDashboard({ 
  bookings, 
  transactions, 
  feedback, 
  products = [], 
  onSetTab, 
  onUpdateProduct,
  onRefresh,
  onRestoreTransactions,
  lastUpdated,
  isLoading,
  theme = 'light',
  toggleTheme
}: AdminDashboardProps) {
  
  const today = new Date().toISOString().split('T')[0];
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGeneratingCSV, setIsGeneratingCSV] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [localLastUpdated, setLocalLastUpdated] = useState<string>(
    lastUpdated || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [showDeployGuide, setShowDeployGuide] = useState(false);
  const [copiedDeployGuide, setCopiedDeployGuide] = useState(false);

  const handleCopyDeployGuide = () => {
    const text = `================================================================================
             IRESO-J DIGITAL CSC - VERCEL DEPLOYMENT GUIDE (2026)
                   Platform: Vercel (Fast, Global, Mobile-Friendly)
================================================================================

[STEP 1: PREPARATION & GITHUB EXPORT]
1. In Google AI Studio Build, open the workspace action or settings and choose 
   "Export to GitHub" (or "Push to GitHub").
2. This creates a clean repository for your project automatically.

[STEP 2: DEPLOYING ON VERCEL (RECOMMENDED)]
1. Open https://vercel.com and sign in with your GitHub account.
2. Click "Add New..." -> "Project".
3. Select your IresoJ Digital repository and click "Import".
4. Project Configuration:
   - Framework Preset: Vite
   - Root Directory: ./
   - Build Command: npm run build
   - Output Directory: dist
   - Install Command: npm install

[STEP 3: ENVIRONMENT VARIABLES]
In Project Settings -> Environment Variables, add:
- VITE_ADMIN_TOKEN = es-digital-csc-admin-secret-session-token

[STEP 4: LAUNCH & VERIFY]
1. Click "Deploy". Your website is live worldwide with free SSL in under 2 minutes!
`;
    navigator.clipboard.writeText(text);
    setCopiedDeployGuide(true);
    setTimeout(() => setCopiedDeployGuide(false), 3000);
  };

  const stats = useMemo(() => {
    const todayBookings = bookings.filter(b => b.date === today);
    const todayTransactions = transactions.filter(tx => tx.date.split('T')[0] === today && tx.status === 'approved');
    const todayFeedback = feedback.filter(f => f.date.split('T')[0] === today);

    const totalRevenueToday = todayTransactions.reduce((sum, tx) => sum + tx.amount, 0);

    // Prepare Daily Trend Data (Last 7 Days)
    const dailyTrend: Record<string, number> = {};
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    last7Days.forEach(date => dailyTrend[date] = 0);
    
    transactions.filter(tx => tx.status === 'approved').forEach(tx => {
      const date = tx.date.split('T')[0];
      if (dailyTrend[date] !== undefined) {
        dailyTrend[date] += tx.amount;
      }
    });

    const trendData = last7Days.map(date => ({
      name: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      revenue: dailyTrend[date]
    }));

    // Gateway Summary Data
    const gatewayStats: Record<string, number> = {};
    transactions.filter(tx => tx.status === 'approved' && tx.date.split('T')[0] === today).forEach(tx => {
      gatewayStats[tx.paymentGateway] = (gatewayStats[tx.paymentGateway] || 0) + tx.amount;
    });

    const gatewayData = Object.entries(gatewayStats).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      amount: value
    }));

    return {
      todayBookingsCount: todayBookings.length,
      todayRevenue: totalRevenueToday,
      todayFeedbackCount: todayFeedback.length,
      pendingBookings: bookings.filter(b => b.status === 'pending').length,
      pendingTransactions: transactions.filter(tx => tx.status === 'pending').length,
      unreadFeedback: feedback.filter(f => f.status === 'unread').length,
      trendData,
      gatewayData
    };
  }, [bookings, transactions, feedback, today]);

  const recentActivity = useMemo(() => {
    const activities: any[] = [];

    bookings.forEach(b => {
      activities.push({
        id: `booking-${b.id}`,
        type: 'booking',
        title: 'New Service Booking',
        description: `${b.customerName} booked ${b.serviceTitle}`,
        time: b.date,
        status: b.status,
        icon: <Calendar className="w-4 h-4 text-sky-500" />
      });
    });

    transactions.forEach(tx => {
      activities.push({
        id: `tx-${tx.id}`,
        type: 'transaction',
        title: 'Payment Received',
        description: `${tx.customerName} submitted ${formatETB(tx.amount)} via ${tx.paymentGateway}`,
        time: tx.date,
        status: tx.status,
        icon: <DollarSign className="w-4 h-4 text-emerald-500" />
      });
    });

    feedback.forEach(f => {
      activities.push({
        id: `fb-${f.id}`,
        type: 'feedback',
        title: 'New Customer Feedback',
        description: `${f.name}: "${f.message.substring(0, 50)}${f.message.length > 50 ? '...' : ''}"`,
        time: f.date,
        status: f.status,
        icon: <MessageSquare className="w-4 h-4 text-amber-500" />
      });
    });

    return activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8);
  }, [bookings, transactions, feedback]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        {/* Header Shimmer */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 shimmer-bg rounded-lg w-48" />
            <div className="h-4 shimmer-bg rounded w-80" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 shimmer-bg rounded-xl w-32" />
            <div className="h-9 shimmer-bg rounded-xl w-32" />
          </div>
        </div>

        {/* Stats Grid Shimmer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="h-3 shimmer-bg rounded w-20" />
                <div className="w-8 h-8 rounded-xl shimmer-bg" />
              </div>
              <div className="h-8 shimmer-bg rounded-lg w-24" />
              <div className="h-3 shimmer-bg rounded w-2/3" />
            </div>
          ))}
        </div>

        {/* Charts and Feeds Split Shimmer */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="h-5 shimmer-bg rounded w-1/4" />
            <div className="h-64 shimmer-bg rounded-2xl w-full" />
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="h-5 shimmer-bg rounded w-1/3" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(j => (
                <div key={j} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full shimmer-bg shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 shimmer-bg rounded w-2/3" />
                    <div className="h-2.5 shimmer-bg rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
      const updatedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLocalLastUpdated(updatedTime);
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  // Export Current Booking and Transaction Data as CSV
  const handleExportCSV = () => {
    if (isGeneratingCSV) return;
    setIsGeneratingCSV(true);

    setTimeout(() => {
      const todayStr = new Date().toISOString().split('T')[0];
      
      // Header line
      const csvRows: string[] = [
        'RECORD TYPE,REFERENCE ID,CUSTOMER NAME,CONTACT PHONE,ITEM / SERVICE / PURPOSE,AMOUNT (ETB),PAYMENT METHOD/GATEWAY,STATUS,DATE,TIME'
      ];

      // Bookings
      (bookings || []).forEach(b => {
        const row = [
          'Booking',
          `"${(b.id || '').replace(/"/g, '""')}"`,
          `"${(b.customerName || '').replace(/"/g, '""')}"`,
          `"${(b.customerPhone || '').replace(/"/g, '""')}"`,
          `"${(b.serviceTitle || '').replace(/"/g, '""')}"`,
          0,
          `"${(b.paymentStatus || 'unpaid').replace(/"/g, '""')}"`,
          `"${(b.status || 'pending').replace(/"/g, '""')}"`,
          `"${(b.bookingDate || b.date || '').replace(/"/g, '""')}"`,
          `"${(b.bookingTime || '').replace(/"/g, '""')}"`
        ].join(',');
        csvRows.push(row);
      });

      // Transactions
      (transactions || []).forEach(t => {
        const row = [
          'Transaction',
          `"${(t.referenceNumber || t.id || '').replace(/"/g, '""')}"`,
          `"${(t.customerName || '').replace(/"/g, '""')}"`,
          `"${(t.customerPhone || '').replace(/"/g, '""')}"`,
          `"${(t.purpose || '').replace(/"/g, '""')}"`,
          t.amount || 0,
          `"${(t.paymentGateway || 'telebirr').replace(/"/g, '""')}"`,
          `"${(t.status || 'pending').replace(/"/g, '""')}"`,
          `"${(t.date || '').replace(/"/g, '""')}"`,
          'N/A'
        ].join(',');
        csvRows.push(row);
      });

      const csvContent = '\uFEFF' + csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Command_Center_Audit_Records_${todayStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Set toast notice
      setToast({
        message: `Command Center CSV Audit records compiled! ${csvRows.length - 1} records successfully exported and downloaded.`,
        type: 'success'
      });
      setIsGeneratingCSV(false);
      setTimeout(() => {
        setToast(null);
      }, 4000);
    }, 1200); // Realistic compilations and UI response simulator
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-gradient-to-br from-white via-indigo-50/30 to-slate-50 dark:from-slate-950 dark:via-indigo-950/10 dark:to-slate-950 p-4 sm:p-6 rounded-3xl border border-indigo-100/80 dark:border-indigo-900/30 shadow-sm">
      
      {/* Daily Summary Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-black text-indigo-950 dark:text-indigo-100 font-display">Command Center</h2>
            <span className="text-[10px] font-mono font-bold uppercase bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              Live Sync
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">Real-time business intelligence dashboard &amp; store telemetry</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Dedicated Theme Toggle Button */}
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-950 text-white dark:bg-amber-400 dark:text-slate-950 font-black text-xs transition-all shadow-md hover:scale-105 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-slate-950 animate-spin-slow" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-amber-300" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          )}

          {/* Last Updated Timestamp Visual Indicator */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 font-semibold">Last Updated:</span>
            <span className="font-bold text-slate-800 dark:text-indigo-200">{lastUpdated || localLastUpdated}</span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md shadow-indigo-200/40 transition-all cursor-pointer disabled:opacity-60"
            title="Manually trigger re-fetch of all administrative data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Fetching Data...' : 'Refresh Data'}</span>
          </button>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            disabled={isGeneratingCSV}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md shadow-slate-200/40 transition-all cursor-pointer disabled:opacity-60"
            title="Download current bookings and transaction audit records as CSV"
          >
            {isGeneratingCSV ? (
              <RefreshCw className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>{isGeneratingCSV ? 'Compiling CSV...' : 'Download CSV'}</span>
          </button>

          {/* Date Badge */}
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700">
            <span>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Periodic Data Sync & Redundancy Engine Widget */}
      <DataSyncBackupWidget transactions={transactions} bookings={bookings} onRestoreTransactions={onRestoreTransactions} />

      {/* Quick Actions Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg space-y-4 border border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-400/10 text-amber-400 rounded-xl border border-amber-400/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black font-display text-white flex items-center gap-2">
                Quick Actions
                <span className="text-[10px] font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded-full uppercase">
                  1-Click Workflow
                </span>
              </h3>
              <p className="text-xs text-slate-400">Fast shortcuts for high-frequency store management tasks</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60 text-[11px] text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-bold">IresoJ Digital Staff Authenticated</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onSetTab('products')}
            className="flex items-center gap-3.5 p-4 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-sky-500/50 rounded-2xl transition-all cursor-pointer group text-left shadow-xs"
          >
            <div className="p-3 bg-sky-500/10 text-sky-400 group-hover:bg-sky-500 group-hover:text-slate-950 rounded-xl transition-colors">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-white group-hover:text-sky-300 transition-colors block">
                Add New Product
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Digital store & hardware inventory
              </span>
            </div>
          </button>

          <button
            onClick={() => onSetTab('share')}
            className="flex items-center gap-3.5 p-4 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-500/50 rounded-2xl transition-all cursor-pointer group text-left shadow-xs"
          >
            <div className="p-3 bg-amber-500/10 text-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950 rounded-xl transition-colors">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-white group-hover:text-amber-300 transition-colors block">
                Create Announcement
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Broadcast message to customer inbox
              </span>
            </div>
          </button>

          <button
            onClick={() => onSetTab('bookings')}
            className="flex items-center gap-3.5 p-4 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-emerald-500/50 rounded-2xl transition-all cursor-pointer group text-left shadow-xs"
          >
            <div className="p-3 bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-400 group-hover:text-slate-950 rounded-xl transition-colors">
              <CalendarPlus className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-white group-hover:text-emerald-300 transition-colors block">
                Register Booking
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Log repair or IT service ticket
              </span>
            </div>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={isGeneratingCSV}
            className="flex items-center gap-3.5 p-4 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/50 rounded-2xl transition-all cursor-pointer group text-left shadow-xs disabled:opacity-60"
          >
            <div className="p-3 bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-slate-950 rounded-xl transition-colors">
              {isGeneratingCSV ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
            </div>
            <div>
              <span className="text-xs font-black text-white group-hover:text-indigo-300 transition-colors block">
                {isGeneratingCSV ? 'Generating CSV...' : 'Download CSV'}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {isGeneratingCSV ? 'Compiling system audit logs...' : 'Export current bookings & transactions'}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Private Admin Vercel Deployment Guide Card */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 sm:p-6 border border-indigo-800/80 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-indigo-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-2xl border border-sky-500/30">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-display text-white">
                  Vercel Cloud Deployment Guide
                </h3>
                <span className="text-[9px] font-mono font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase">
                  Admin Document
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official step-by-step instructions for exporting from AI Studio and deploying live on Vercel
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowDeployGuide(!showDeployGuide)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {showDeployGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showDeployGuide ? 'Hide Guide' : 'View Guide'}</span>
            </button>

            <button
              onClick={handleCopyDeployGuide}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copiedDeployGuide ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedDeployGuide ? 'Copied!' : 'Copy'}</span>
            </button>

            <a
              href="/deployment-guide.txt"
              download="deployment-guide.txt"
              className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .txt</span>
            </a>

            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
            >
              <span>Vercel.com</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Expandable Deployment Steps */}
        {showDeployGuide && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 animate-in fade-in duration-300">
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-indigo-900/60 space-y-2">
              <span className="text-[10px] font-mono font-bold text-sky-400 bg-sky-950/80 px-2 py-0.5 rounded-full border border-sky-800/60">
                STEP 1
              </span>
              <h4 className="font-black text-xs text-white">Export to GitHub</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                In Google AI Studio, choose <strong>Export / Push to GitHub</strong> to create or update your project repository.
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-2xl border border-indigo-900/60 space-y-2">
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800/60">
                STEP 2
              </span>
              <h4 className="font-black text-xs text-white">Import in Vercel</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Open <strong>vercel.com</strong>, sign in with GitHub, click <strong>"Add New Project"</strong>, and import your repository.
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-2xl border border-indigo-900/60 space-y-2">
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/60">
                STEP 3
              </span>
              <h4 className="font-black text-xs text-white">Build &amp; Variables</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Preset: <strong>Vite</strong> | Build: <code className="text-sky-300 font-mono text-[10px]">npm run build</code> | Output: <code className="text-sky-300 font-mono text-[10px]">dist</code>. Add <code className="text-amber-300 font-mono text-[10px]">VITE_ADMIN_TOKEN</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-2xl border border-indigo-900/60 space-y-2">
              <span className="text-[10px] font-mono font-bold text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded-full border border-purple-800/60">
                STEP 4
              </span>
              <h4 className="font-black text-xs text-white">1-Click Live Deploy</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Click <strong>Deploy</strong>. In under 2 minutes, Vercel gives you a global HTTPS live URL (e.g. <code className="text-emerald-300 font-mono text-[10px]">iresoj-digital.vercel.app</code>).
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Real-time Failed Login & Brute-Force Defense Monitor Widget */}
      <AdminFailedLoginAlerts />

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
          <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Settled Revenue Today</p>
            <h3 className="text-3xl font-black">{formatETB(stats.todayRevenue)}</h3>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 w-fit px-2 py-1 rounded-full">
              <CheckCircle className="w-3 h-3" />
              <span>Verified Settlements</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Bookings</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{stats.todayBookingsCount}</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">Requests requiring attention</p>
          <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-4">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{stats.pendingBookings} UNCONFIRMED</span>
            <button onClick={() => onSetTab('bookings')} className="text-[10px] font-bold text-sky-600 hover:underline flex items-center gap-1">
              VIEW DESK <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <MessageSquare className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Customer Voice</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{stats.todayFeedbackCount}</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">Messages in queue</p>
          <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-4">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{stats.unreadFeedback} UNREAD</span>
            <button onClick={() => onSetTab('share')} className="text-[10px] font-bold text-sky-600 hover:underline flex items-center gap-1">
              INBOX <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Low & Revenue Alert Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <InventoryLowWidget 
          products={products} 
          onSetTab={onSetTab} 
          onUpdateProduct={onUpdateProduct} 
        />
        <RevenueAlertWidget 
          todayRevenue={stats.todayRevenue} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area: Charts & Activity */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Revenue Trend Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="font-display font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sky-500" />
                  Revenue Velocity
                </h4>
                <p className="text-xs text-slate-500">7-day performance trend</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Daily</p>
                <p className="text-sm font-bold text-slate-900">
                  {formatETB(stats.trendData.reduce((s, d) => s + d.revenue, 0) / 7)}
                </p>
              </div>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.trendData}>
                  <defs>
                    <linearGradient id="dashboardTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                  />
                  <YAxis 
                    hide 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(val: number) => [formatETB(val), 'Revenue']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#0EA5E9" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#dashboardTrend)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <RecentActivityFeed
            bookings={bookings}
            transactions={transactions}
            feedback={feedback}
            onSetTab={onSetTab}
            maxItems={5}
          />
        </div>

        {/* Sidebar: Daily Sales Summary & System Status */}
        <div className="space-y-6">
          
          {/* Daily Sales Breakdown */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-display font-bold text-slate-900 mb-6 flex items-center gap-2">
              <BarChartIcon className="w-4 h-4 text-emerald-500" />
              Daily Sales Mix
            </h4>
            
            <div className="h-[180px] w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.gatewayData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                    {stats.gatewayData.map((entry, index) => (
                      <Cell key={`cell-\u0024{index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {stats.gatewayData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                    <span className="text-[11px] font-bold text-slate-600">{item.name}</span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-900">{formatETB(item.amount)}</span>
                </div>
              ))}
              {stats.gatewayData.length === 0 && (
                <p className="text-[10px] text-slate-400 text-center italic">Awaiting first sale of the day</p>
              )}
            </div>
          </div>

          {/* Quick Controls */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white">
            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Command Shortcuts</h5>
            <div className="space-y-2">
              <button 
                onClick={() => onSetTab('payments')}
                className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                    <CheckCircle className="w-3 h-3" />
                  </div>
                  <span className="text-xs font-bold">Verify Ledger</span>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-white" />
              </button>

              <button 
                onClick={() => onSetTab('reports')}
                className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-sky-500/20 text-sky-400 rounded-lg">
                    <TrendingUp className="w-3 h-3" />
                  </div>
                  <span className="text-xs font-bold">Deep Analytics</span>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-white" />
              </button>

              <button 
                onClick={() => onSetTab('commission')}
                className="w-full flex items-center justify-between p-3 bg-amber-500/10 hover:bg-amber-500/20 rounded-2xl transition-colors group border border-amber-500/20"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg">
                    <BarChartIcon className="w-3 h-3" />
                  </div>
                  <span className="text-xs font-bold text-amber-300">2% Commission Engine</span>
                </div>
                <ArrowRight className="w-3 h-3 text-amber-500 group-hover:text-amber-300" />
              </button>
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-500">SYSTEM STABLE</span>
              </div>
              <AlertCircle className="w-3 h-3 text-slate-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed top-24 right-6 z-[9999] max-w-sm bg-slate-900 border border-slate-700/60 rounded-2xl shadow-xl shadow-slate-950/40 p-4 flex gap-3.5"
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white mb-0.5">Success</p>
              <p className="text-[11px] text-slate-300 leading-normal">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast(null)}
              className="flex-shrink-0 text-slate-400 hover:text-white text-xs font-bold px-1 transition-colors self-start cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
