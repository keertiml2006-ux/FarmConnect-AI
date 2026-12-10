import React, { useState, useEffect, useCallback } from 'react';
import { 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Receipt, 
  RefreshCw, 
  Calendar, 
  User, 
  MapPin, 
  Briefcase, 
  ShieldCheck, 
  FileText, 
  X, 
  Check, 
  Filter,
  TrendingUp,
  Eye
} from 'lucide-react';
import api from '../../services/api';

export const WorkerEarningsSection = () => {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Transactions modal state
  const [viewingReceiptsFor, setViewingReceiptsFor] = useState(null);

  const loadEarningsData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [paymentsData, summaryData] = await Promise.all([
        api.getWorkerPayments({ status: statusFilter !== 'ALL' ? statusFilter : undefined }),
        api.getWorkerPaymentSummary()
      ]);

      setPayments(paymentsData || []);
      setSummary(summaryData);
    } catch (err) {
      console.error('Failed to load worker earnings data:', err);
      setError(err.message || 'Unable to retrieve your earnings records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadEarningsData();
  }, [loadEarningsData]);

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Paid':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Partially Paid':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Pending':
      default:
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Heading */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest-50 border border-forest-200 text-forest-800 rounded-full text-xs font-bold mb-2">
            <DollarSign className="w-3.5 h-3.5 text-fresh-600" />
            <span>Phase 8: Verified Agricultural Earnings</span>
          </div>
          <h2 className="text-2xl font-black text-forest-900 tracking-tight">
            My Earnings & Settlement Records
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Track your verified earnings calculated from daily attendance, disbursed payments, and pending balances.
          </p>
        </div>

        <button
          onClick={() => loadEarningsData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-xl text-xs font-bold transition-colors self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Disclaimers & Integrity Notice */}
      <div className="bg-forest-900/5 border border-forest-800/10 rounded-2xl p-4 flex items-start gap-3 text-xs text-forest-900">
        <ShieldCheck className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Transparent Attendance-Based Settlement</p>
          <p className="text-stone-600 mt-0.5 leading-relaxed">
            Wages are automatically calculated using your verified attendance records. Payments are disbursed by your employing farmer (via Cash, UPI, or Bank Transfer) and recorded with complete receipt history.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Earnings */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Earnings</span>
            <DollarSign className="w-4 h-4 text-forest-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-forest-900 my-1">
            ₹{(summary?.total_earnings || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-stone-600">Earned from verified work</p>
        </div>

        {/* Total Paid Out */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Amount Received</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 my-1">
            ₹{(summary?.total_paid || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">
            {summary?.completed_payments_count || 0} Fully Settled
          </p>
        </div>

        {/* Total Pending */}
        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Amount</span>
            <Clock className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-700 my-1">
            ₹{(summary?.total_pending || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-red-700 font-semibold">
            {summary?.pending_payments_count || 0} Awaiting disbursement
          </p>
        </div>

        {/* Settlement rate */}
        <div className="bg-gradient-to-br from-forest-800 to-forest-900 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-fresh-300 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Payout Ratio</span>
            <TrendingUp className="w-4 h-4 text-fresh-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-fresh-400 my-1">
            {summary?.total_earnings > 0
              ? `${Math.round(((summary.total_paid || 0) / summary.total_earnings) * 100)}%`
              : '100%'}
          </div>
          <p className="text-[10px] text-stone-300">Received ÷ Gross Earned</p>
        </div>
      </div>

      {/* Filter and Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <h3 className="text-base font-black text-forest-900 flex items-center gap-2">
          <Receipt className="w-4 h-4 text-forest-700" />
          <span>Earnings & Payout Records ({payments.length})</span>
        </h3>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl self-start sm:self-auto">
          {['ALL', 'PENDING', 'PARTIALLY PAID', 'PAID'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === st
                  ? 'bg-white text-forest-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Earnings Records List */}
      {loading ? (
        <div className="py-16 text-center text-stone-500 text-xs sm:text-sm flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-forest-600" />
          <span>Loading verified earnings and payment records...</span>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-stone-300">
          <DollarSign className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800">No Earnings Recorded Yet</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            {statusFilter !== 'ALL'
              ? `No earnings records found with status '${statusFilter}'.`
              : 'As you complete farm shifts and your attendance is marked present, your verified wage calculations will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => {
            const isPaid = p.payment_status === 'Paid';
            const isPartial = p.payment_status === 'Partially Paid';
            const isPending = p.payment_status === 'Pending';

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl p-5 border border-stone-200/90 hover:border-forest-300 transition-all shadow-xs space-y-4"
              >
                {/* Header: Job and Farmer */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm sm:text-base font-bold text-stone-900">
                        {p.job_title}
                      </h4>
                      <span className="px-2 py-0.5 rounded-md bg-fresh-100 text-forest-800 font-bold text-[10px]">
                        {p.crop_type}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${getStatusBadge(
                          p.payment_status
                        )}`}
                      >
                        {isPaid && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {isPartial && <Clock className="w-3 h-3 text-amber-600" />}
                        {isPending && <AlertCircle className="w-3 h-3 text-red-600" />}
                        <span>{p.payment_status}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 mt-1">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-stone-400" />
                        Employer: <strong className="text-stone-700">{p.farmer_name}</strong>
                      </span>
                      <span className="font-semibold text-stone-700">
                        Rate: ₹{Number(p.agreed_rate || 0).toFixed(2)}/{p.wage_type}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-stone-500 block">Status Note</span>
                    <span className="text-xs font-semibold text-stone-700">
                      {isPaid ? 'Fully Disbursed' : isPartial ? 'Partially Paid' : 'Awaiting Payment'}
                    </span>
                  </div>
                </div>

                {/* Calculation breakdown banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-cream-50/70 p-3.5 rounded-xl border border-stone-200/60 text-xs">
                  <div>
                    <span className="text-stone-500 font-semibold block mb-1">
                      Verified Attendance
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                        <Check className="w-3 h-3" />
                        {p.days_present} Day(s) Present
                      </span>
                      {p.days_absent > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-100 text-red-800 font-bold">
                          <X className="w-3 h-3" />
                          {p.days_absent} Absent
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <span className="text-stone-500 font-semibold block mb-1">
                      Attendance-Based Wage Calculation
                    </span>
                    <span className="font-mono text-xs font-bold text-forest-800 block">
                      {p.calculation_formula || 'Calculated from present days'}
                    </span>
                  </div>
                </div>

                {/* Financial Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="text-[11px] text-stone-500 font-semibold block">
                        Total Earned
                      </span>
                      <span className="text-base font-black text-forest-900">
                        ₹{p.payable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-stone-500 font-semibold block">
                        Received
                      </span>
                      <span className="text-base font-black text-emerald-700">
                        ₹{p.paid_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-stone-500 font-semibold block">
                        Pending
                      </span>
                      <span
                        className={`text-base font-black ${
                          p.pending_amount > 0 ? 'text-red-700' : 'text-stone-400'
                        }`}
                      >
                        ₹{p.pending_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {p.transactions && p.transactions.length > 0 && (
                    <button
                      onClick={() => setViewingReceiptsFor(p)}
                      className="px-3.5 py-2 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 rounded-xl border border-forest-200 transition-colors flex items-center gap-1.5 self-end sm:self-auto"
                    >
                      <Receipt className="w-3.5 h-3.5 text-forest-700" />
                      <span>View Settlement Receipts ({p.transactions.length})</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipts History Modal */}
      {viewingReceiptsFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-base text-stone-900">Payment Receipts</h3>
              </div>
              <button
                onClick={() => setViewingReceiptsFor(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-stone-600 space-y-0.5">
              <p>
                Farm Job: <span className="font-bold text-forest-900">{viewingReceiptsFor.job_title}</span>
              </p>
              <p>
                Farmer: <span className="font-semibold text-stone-800">{viewingReceiptsFor.farmer_name}</span>
              </p>
              <p>
                Total Paid: <span className="font-bold text-emerald-700">₹{viewingReceiptsFor.paid_amount.toFixed(2)}</span>
              </p>
            </div>

            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
              {viewingReceiptsFor.transactions.map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-forest-900">₹{tx.amount.toFixed(2)}</span>
                      <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 font-semibold text-[10px]">
                        {tx.payment_method}
                      </span>
                    </div>
                    <span className="text-[11px] text-stone-500">Date: {tx.payment_date}</span>
                    {tx.transaction_reference && (
                      <span className="text-[11px] text-stone-500 block">Ref: {tx.transaction_reference}</span>
                    )}
                    {tx.notes && <span className="text-[11px] text-stone-600 italic block">"{tx.notes}"</span>}
                  </div>
                  <span className="text-[10px] text-stone-400">
                    {new Date(tx.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingReceiptsFor(null)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerEarningsSection;
