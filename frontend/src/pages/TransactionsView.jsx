<<<<<<< HEAD
import React, { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { transactionsList as initialTransactions } from '../data/mockData';
=======
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
>>>>>>> origin/amit
import TransactionSummaryCards from '../components/transactions/TransactionSummaryCards';
import TransactionTable from '../components/transactions/TransactionTable';
import AddTransactionModal from '../components/transactions/AddTransactionModal';

<<<<<<< HEAD
export default function TransactionsView() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredTxns = transactions.filter((txn) => {
    const matchesSearch =
      txn.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || txn.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddTransaction = (newTxnData) => {
    const newTxn = {
      id: `TXN-${501 + transactions.length}`,
      ...newTxnData,
      date: 'Nov 17, 2026',
    };
    setTransactions([newTxn, ...transactions]);
=======
const API_BASE_URL = 'http://127.0.0.1:8000/api';

function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function mapApiTransaction(item) {
  const studentId = item.student_id || item.student;
  const displayName = item.student_name || 'Unknown Student';
  return {
    id: item.txn_id,
    student: studentId ? `${displayName} (${studentId})` : displayName,
    studentName: displayName,
    studentId: studentId || null,
    type: item.payment_type || 'General Fee',
    semester: item.semester,
    department: item.department || '',
    rawAmount: Number(item.amount) || 0,
    amount: formatCurrency(item.amount),
    date: formatDate(item.date),
    status: item.payment_status || 'Pending',
  };
}

export default function TransactionsView() {
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      setErrorMsg('');
      const res = await fetch(`${API_BASE_URL}/transaction/`);
      if (!res.ok) throw new Error('Failed to load transactions.');
      const data = await res.json();
      setTransactions(Array.isArray(data) ? data.map(mapApiTransaction) : []);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to fetch transactions from server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTxns = useMemo(() => {
    return transactions.filter((txn) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        txn.student.toLowerCase().includes(q) ||
        txn.id.toLowerCase().includes(q) ||
        txn.type.toLowerCase().includes(q) ||
        txn.department.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || txn.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [transactions, searchQuery, statusFilter]);

  const summaryStats = useMemo(() => {
    let totalCollected = 0;
    let pendingDues = 0;
    let completedCount = 0;

    transactions.forEach((txn) => {
      const statusLower = (txn.status || '').toLowerCase();
      if (statusLower === 'paid') {
        totalCollected += txn.rawAmount;
        completedCount += 1;
      } else if (statusLower === 'pending') {
        pendingDues += txn.rawAmount;
      }
    });

    return {
      totalCollected: formatCurrency(totalCollected),
      pendingDues: formatCurrency(pendingDues),
      completedCount,
    };
  }, [transactions]);

  const handleAddTransaction = async (newTxnPayload) => {
    const res = await fetch(`${API_BASE_URL}/transaction/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTxnPayload),
    });

    const data = await res.json();
    if (!res.ok) {
      const firstError =
        typeof data === 'object' && data !== null
          ? Object.values(data).flat()[0]
          : 'Failed to save transaction.';
      throw new Error(firstError || 'Failed to save transaction.');
    }

    const mapped = mapApiTransaction(data);
    setTransactions((prev) => [mapped, ...prev]);
  };

  const handleApproveTransaction = async (txnId) => {
    setErrorMsg('');
    const res = await fetch(
      `${API_BASE_URL}/transaction/${encodeURIComponent(txnId)}/approve/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const firstError =
        data?.detail ||
        (typeof data === 'object' && data !== null
          ? Object.values(data).flat()[0]
          : null) ||
        'Failed to approve transaction.';
      setErrorMsg(firstError);
      return;
    }

    const updated = mapApiTransaction(data);
    setTransactions((prev) =>
      prev.map((txn) => (txn.id === txnId ? updated : txn))
    );
  };

  const handleDeleteTransaction = async (txnId) => {
    setErrorMsg('');
    const res = await fetch(
      `${API_BASE_URL}/transaction/${encodeURIComponent(txnId)}/`,
      {
        method: 'DELETE',
      }
    );

    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      const firstError =
        data?.detail ||
        (typeof data === 'object' && data !== null
          ? Object.values(data).flat()[0]
          : null) ||
        'Failed to delete transaction.';
      setErrorMsg(firstError);
      return;
    }

    setTransactions((prev) => prev.filter((txn) => txn.id !== txnId));
>>>>>>> origin/amit
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6">
<<<<<<< HEAD
      <TransactionSummaryCards totalCount={transactions.length} />
=======
      <TransactionSummaryCards
        totalCollected={summaryStats.totalCollected}
        pendingDues={summaryStats.pendingDues}
        totalCount={summaryStats.completedCount}
      />
>>>>>>> origin/amit

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Fee & Library Transactions</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track student fee receipts, exam fees, and library fines
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
<<<<<<< HEAD
                placeholder="Search ID or student..."
=======
                placeholder="Search ID, student, dept..."
>>>>>>> origin/amit
                className="pl-8 pr-3 py-2 bg-[#F4F7FE] border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <Filter className="w-3.5 h-3.5 text-slate-500 ml-2" />
              {['All', 'Paid', 'Pending'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#F58A07] hover:bg-amber-600 rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Record Transaction
            </button>
          </div>
        </div>

<<<<<<< HEAD
        <TransactionTable transactions={filteredTxns} onResetFilters={resetFilters} />
=======
        {errorMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {isLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading transactions...</div>
        ) : (
          <TransactionTable
            transactions={filteredTxns}
            onResetFilters={resetFilters}
            onDeleteTransaction={handleDeleteTransaction}
            onApproveTransaction={handleApproveTransaction}
          />
        )}
>>>>>>> origin/amit
      </div>

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}