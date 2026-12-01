<<<<<<< HEAD
import React from 'react';

export default function TransactionTable({ transactions, onResetFilters }) {
=======
import React, { useState } from 'react';
import { Trash2, CheckCircle2 } from 'lucide-react';

export default function TransactionTable({
  transactions,
  onResetFilters,
  onDeleteTransaction,
  onApproveTransaction,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [approvingId, setApprovingId] = useState(null);

  const handleConfirmDelete = async (txnId) => {
    if (!onDeleteTransaction) return;
    setDeletingId(txnId);
    try {
      await onDeleteTransaction(txnId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleApprove = async (txnId) => {
    if (!onApproveTransaction) return;
    setApprovingId(txnId);
    try {
      await onApproveTransaction(txnId);
      if (confirmDeleteId === txnId) {
        setConfirmDeleteId(null);
      }
    } finally {
      setApprovingId(null);
    }
  };

>>>>>>> origin/amit
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
            <th className="py-3 px-4">Txn ID</th>
            <th className="py-3 px-4">Student</th>
<<<<<<< HEAD
            <th className="py-3 px-4">Payment Type</th>
            <th className="py-3 px-4">Amount</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4">Status</th>
=======
            <th className="py-3 px-4">Dept / Sem</th>
            <th className="py-3 px-4">Payment Type</th>
            <th className="py-3 px-4">Amount</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4 w-28">Status</th>
            <th className="py-3 px-4 w-44">Action</th>
>>>>>>> origin/amit
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {transactions.length > 0 ? (
<<<<<<< HEAD
            transactions.map((txn) => (
              <tr key={txn.id} className="hover:bg-slate-50/80 transition">
                <td className="py-3.5 px-4 font-semibold text-[#F58A07]">{txn.id}</td>
                <td className="py-3.5 px-4 font-medium text-slate-800">{txn.student}</td>
                <td className="py-3.5 px-4 text-slate-600">{txn.type}</td>
                <td className="py-3.5 px-4 font-semibold text-slate-800">{txn.amount}</td>
                <td className="py-3.5 px-4 text-slate-500 text-xs">{txn.date}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      txn.status === 'Paid'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {txn.status}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
=======
            transactions.map((txn) => {
              const isPending = (txn.status || '').trim().toLowerCase() === 'pending';
              const isConfirming = confirmDeleteId === txn.id;
              const isDeleting = deletingId === txn.id;
              const isApproving = approvingId === txn.id;

              return (
                <tr key={txn.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 font-semibold text-[#F58A07]">{txn.id}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{txn.student}</td>
                  <td className="py-3.5 px-4 text-slate-500 text-xs">
                    {txn.department || '—'}
                    {txn.semester ? ` • Sem ${txn.semester}` : ''}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{txn.type}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{txn.amount}</td>
                  <td className="py-3.5 px-4 text-slate-500 text-xs">{txn.date}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        txn.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleConfirmDelete(txn.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 transition cursor-pointer"
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        {isPending && onApproveTransaction && (
                          <button
                            type="button"
                            disabled={isApproving}
                            onClick={() => handleApprove(txn.id)}
                            title={`Approve ${txn.id}`}
                            aria-label={`Approve ${txn.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 disabled:opacity-60 transition cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isApproving ? 'Approving...' : 'Approve'}
                          </button>
                        )}

                        {onDeleteTransaction && (
                          <button
                            type="button"
                            disabled={isApproving}
                            onClick={() => setConfirmDeleteId(txn.id)}
                            title={`Delete ${txn.id}`}
                            aria-label={`Delete ${txn.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-500 bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50/70 disabled:opacity-60 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
>>>>>>> origin/amit
                No transactions match your search or status filter.{' '}
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-[#F58A07] font-semibold hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}