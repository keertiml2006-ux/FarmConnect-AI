import React, { useState, useEffect, useCallback } from 'react';
import { 
  DollarSign, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  Filter, 
  RefreshCw, 
  Receipt, 
  CreditCard, 
  FileText, 
  Plus, 
  ChevronRight, 
  Briefcase, 
  X, 
  Check, 
  Eye, 
  TrendingUp, 
  ArrowUpRight,
  ShieldCheck,
  User,
  MapPin,
  Phone
} from 'lucide-react';
import api from '../../services/api';
import Button from '../common/Button';

export const FarmerPaymentManager = ({ initialJobId = null, onBack = null }) => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || '');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Record Payment Modal State
  const [recordingPaymentFor, setRecordingPaymentFor] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [payMethod, setPayMethod] = useState('Cash');
  const [transRef, setTransRef] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [modalError, setModalError] = useState('');

  // View Transactions Modal State
  const [viewingTransactionsFor, setViewingTransactionsFor] = useState(null);

  // Load farmer jobs & overall payments data
  const loadPaymentData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [jobsData, paymentsData, summaryData] = await Promise.all([
        api.getFarmerJobs().catch(() => []),
        api.getFarmerPayments({ 
          job_id: selectedJobId || undefined, 
          status: statusFilter !== 'ALL' ? statusFilter : undefined 
        }),
        api.getFarmerPaymentSummary({ 
          job_id: selectedJobId || undefined 
        })
      ]);

      setJobs(jobsData || []);
      setPayments(paymentsData || []);
      setSummary(summaryData);
    } catch (err) {
      console.error('Failed to load wage & payment records:', err);
      setError(err.message || 'Unable to retrieve wage records from database.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedJobId, statusFilter]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  // Open Record Payment Modal
  const handleOpenRecordPayment = (paymentRecord) => {
    setRecordingPaymentFor(paymentRecord);
    setPayAmount(paymentRecord.pending_amount > 0 ? paymentRecord.pending_amount : '');
    setPayDate(new Date().toISOString().split('T')[0]);
    setPayMethod('Cash');
    setTransRef('');
    setPayNotes('');
    setModalError('');
  };

  // Submit Payment Record
  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!recordingPaymentFor) return;

    const amountNum = parseFloat(payAmount);
    if (!amountNum || amountNum <= 0) {
      setModalError('Please enter a valid payment amount greater than zero.');
      return;
    }

    if (amountNum > recordingPaymentFor.pending_amount + 1.0) {
      setModalError(`Payment amount (₹${amountNum.toFixed(2)}) cannot exceed pending balance (₹${recordingPaymentFor.pending_amount.toFixed(2)}).`);
      return;
    }

    try {
      setSubmittingPayment(true);
      setModalError('');

      await api.recordPayment({
        wage_payment_id: recordingPaymentFor.id,
        amount: amountNum,
        payment_date: payDate,
        payment_method: payMethod,
        transaction_reference: transRef.trim() || undefined,
        notes: payNotes.trim() || undefined
      });

      setSuccessMsg(`Successfully recorded settlement payment of ₹${amountNum.toLocaleString('en-IN')} for ${recordingPaymentFor.worker_name}.`);
      setRecordingPaymentFor(null);
      await loadPaymentData(true);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Failed to record payment:', err);
      setModalError(err.message || 'Failed to record payment.');
    } finally {
      setSubmittingPayment(false);
    }
  };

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest-50 border border-forest-200 text-forest-800 rounded-full text-xs font-bold mb-2">
            <DollarSign className="w-3.5 h-3.5 text-forest-700" />
            <span>Phase 8: Wage & Payment Management</span>
          </div>
          <h2 className="text-2xl font-black text-forest-900 tracking-tight">
            Workforce Wage & Payment Hub
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Calculate accurate wages based on verified attendance, record cash & UPI settlements, and track disbursement audit trails.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
            >
              Back
            </button>
          )}

          <button
            onClick={() => loadPaymentData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-xl text-xs font-bold transition-colors"
            title="Refresh Wage Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Messages */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-fresh-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Gross Payable */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Payable Wages</span>
            <DollarSign className="w-4 h-4 text-forest-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-forest-900">
            ₹{(summary?.total_payable_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-stone-600 mt-1">Calculated from verified shifts</p>
        </div>

        {/* Total Paid */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Paid Out</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">
            ₹{(summary?.total_paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
            {summary?.paid_count || 0} Fully Paid • {summary?.partially_paid_count || 0} Partial
          </p>
        </div>

        {/* Total Pending Balance */}
        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Balance</span>
            <Clock className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-700">
            ₹{(summary?.total_pending_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <p className="text-[11px] text-red-700 font-semibold mt-1">
            {summary?.pending_count || 0} Worker(s) awaiting full payment
          </p>
        </div>

        {/* Disbursed Percentage */}
        <div className="bg-gradient-to-br from-forest-800 to-forest-900 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-fresh-300 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Settlement Rate</span>
            <TrendingUp className="w-4 h-4 text-fresh-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-fresh-400">
            {summary?.total_payable_amount > 0
              ? `${Math.round(((summary.total_paid_amount || 0) / summary.total_payable_amount) * 100)}%`
              : '100%'}
          </div>
          <p className="text-[10px] text-stone-300 mt-1">Total Paid ÷ Total Payable</p>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Job Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-forest-700" />
              <span>Filter by Agricultural Job</span>
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
            >
              <option value="">All Agricultural Jobs ({jobs.length})</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.crop_type} • ₹{j.wage_per_worker}/{j.wage_type})
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-forest-700" />
              <span>Payment Status</span>
            </label>
            <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl">
              {['ALL', 'PENDING', 'PARTIALLY PAID', 'PAID'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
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
        </div>
      </div>

      {/* Wage Records List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-forest-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-forest-700" />
            <span>Worker Wage & Payment Records ({payments.length})</span>
          </h3>
        </div>

        {loading ? (
          <div className="py-16 text-center text-stone-500 text-xs sm:text-sm flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-forest-600" />
            <span>Calculating wages based on verified attendance...</span>
          </div>
        ) : payments.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-stone-300">
            <DollarSign className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-stone-800">No Wage Records Found</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Book workers and mark their field attendance to generate verified wage calculation records.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {payments.map((p) => {
              const isPaid = p.payment_status === 'Paid';
              const isPartial = p.payment_status === 'Partially Paid';
              const isPending = p.payment_status === 'Pending';

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl p-5 border border-stone-200/90 hover:border-forest-300 transition-all shadow-xs space-y-4"
                >
                  {/* Top Row: Worker info & Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm shrink-0 border border-forest-200">
                        {p.worker_name.charAt(0)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-stone-900">
                            {p.worker_name}
                          </h4>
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

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 mt-0.5">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-stone-400" />
                            {p.worker_village || 'Mandya'}, {p.worker_district || 'Mandya'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-stone-400" />
                            {p.worker_mobile}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[11px] text-stone-600 font-semibold uppercase block">
                        Job Posting
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-forest-900 block">
                        {p.job_title}
                      </span>
                    </div>
                  </div>

                  {/* Middle Row: Attendance & Transparent Calculation Formula */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-cream-50/70 p-3.5 rounded-xl border border-stone-200/60 text-xs">
                    {/* Attendance summary */}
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

                    {/* Agreed Rate */}
                    <div>
                      <span className="text-stone-500 font-semibold block mb-1">Agreed Rate</span>
                      <span className="font-bold text-stone-800 text-sm">
                        ₹{Number(p.agreed_rate || 0).toFixed(2)} / {p.wage_type}
                      </span>
                    </div>

                    {/* Transparent Calculation Breakdown */}
                    <div>
                      <span className="text-stone-500 font-semibold block mb-1">
                        Calculation Formula
                      </span>
                      <span className="font-mono text-[11px] font-bold text-forest-800 block">
                        {p.calculation_formula || 'Attendance pending verification'}
                      </span>
                    </div>
                  </div>

                  {/* Financial Figures & Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-[11px] text-stone-600 font-semibold block">
                          Gross Payable
                        </span>
                        <span className="text-base font-black text-forest-900">
                          ₹{p.payable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-stone-600 font-semibold block">
                          Amount Paid
                        </span>
                        <span className="text-base font-black text-emerald-700">
                          ₹{p.paid_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-stone-600 font-semibold block">
                          Pending Balance
                        </span>
                        <span className={`text-base font-black ${p.pending_amount > 0 ? 'text-red-700' : 'text-stone-400'}`}>
                          ₹{p.pending_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {p.transactions && p.transactions.length > 0 && (
                        <button
                          onClick={() => setViewingTransactionsFor(p)}
                          className="px-3 py-2 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 rounded-xl border border-forest-200 transition-colors flex items-center gap-1.5"
                        >
                          <Receipt className="w-3.5 h-3.5 text-forest-700" />
                          <span>Receipts ({p.transactions.length})</span>
                        </button>
                      )}

                      {p.pending_amount > 0 && p.payable_amount > 0 && (
                        <button
                          onClick={() => handleOpenRecordPayment(p)}
                          className="px-4 py-2 text-xs font-black text-white bg-fresh-600 hover:bg-fresh-700 rounded-xl transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Record Payment</span>
                        </button>
                      )}

                      {isPaid && (
                        <span className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Settled</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {recordingPaymentFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-stone-200 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-base text-stone-900">Record Farm Payment</h3>
              </div>
              <button
                onClick={() => setRecordingPaymentFor(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Context callout */}
            <div className="bg-cream-50 p-3.5 rounded-2xl border border-stone-200/80 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-stone-500">Worker:</span>
                <span className="font-bold text-forest-900">{recordingPaymentFor.worker_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Job:</span>
                <span className="font-semibold text-stone-800">{recordingPaymentFor.job_title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Gross Payable:</span>
                <span className="font-bold text-forest-900">₹{recordingPaymentFor.payable_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-1 text-red-700 font-bold">
                <span>Remaining Pending:</span>
                <span>₹{recordingPaymentFor.pending_amount.toFixed(2)}</span>
              </div>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Payment Amount (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={recordingPaymentFor.pending_amount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Enter settlement amount"
                  required
                  className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
                <span className="text-[11px] text-stone-500 mt-1 block">
                  You can pay full pending balance or record partial installments.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    required
                    className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    <option value="Cash">Cash Settlement</option>
                    <option value="UPI">UPI (PhonePe / GPay / Paytm)</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT / IMPS)</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Transaction Reference / Voucher ID (Optional)
                </label>
                <input
                  type="text"
                  value={transRef}
                  onChange={(e) => setTransRef(e.target.value)}
                  placeholder="e.g. UPI Ref 32890123 / Cash Voucher #12"
                  className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Notes / Remarks
                </label>
                <textarea
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="e.g. Paid in full after harvest completion..."
                  rows={2}
                  className="w-full bg-cream-50 border border-stone-300 rounded-xl p-2.5 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600 resize-none"
                />
              </div>

              <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3 text-[11px] text-stone-500 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Academic Project Simulation:</strong> This records an offline settlement disbursed to the worker. It is clearly distinguished from automated banking gateways.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecordingPaymentFor(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submittingPayment}
                  className="text-xs font-bold"
                >
                  {submittingPayment ? 'Recording...' : 'Confirm Payment Record'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Transactions Modal */}
      {viewingTransactionsFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-base text-stone-900">Payment Receipts History</h3>
              </div>
              <button
                onClick={() => setViewingTransactionsFor(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-stone-600 space-y-0.5">
              <p>
                Worker: <span className="font-bold text-forest-900">{viewingTransactionsFor.worker_name}</span>
              </p>
              <p>
                Job: <span className="font-semibold text-stone-800">{viewingTransactionsFor.job_title}</span>
              </p>
              <p>
                Total Paid: <span className="font-bold text-emerald-700">₹{viewingTransactionsFor.paid_amount.toFixed(2)}</span> of ₹{viewingTransactionsFor.payable_amount.toFixed(2)}
              </p>
            </div>

            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
              {viewingTransactionsFor.transactions.map((tx) => (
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
                onClick={() => setViewingTransactionsFor(null)}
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

export default FarmerPaymentManager;
