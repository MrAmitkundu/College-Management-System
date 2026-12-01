import React, { useState } from 'react';

<<<<<<< HEAD
=======
const parseSemNumber = (semValue, fallback = 1) => {
  const match = String(semValue || '').match(/(\d+)/);
  return match ? parseInt(match[1], 10) : fallback;
};

const formatOrdinal = (num) => {
  const n = Math.max(1, Math.min(8, Number(num) || 1));
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
};

>>>>>>> origin/amit
export default function ApproveFeeModal({
  student,
  onClose,
  onApprove,
  onRevertSemester,
}) {
  const [transactionId, setTransactionId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
<<<<<<< HEAD
  const [canRevert, setCanRevert] = useState(false);
  const [loading, setLoading] = useState(false);

  const isPromotedStudent = Boolean(student?.can_revert);
=======
  const [showRevertOption, setShowRevertOption] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentSemNum = parseSemNumber(student?.semester, 1);
  const admissionSemNum = parseSemNumber(student?.admision_sem, 1);

  // Student can go back only if their current semester is strictly higher than admision_sem
  const canGoBackToPrevSem =
    Boolean(student?.can_revert) || currentSemNum > admissionSemNum;
  const previousSemLabel = formatOrdinal(currentSemNum - 1);
>>>>>>> origin/amit

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!transactionId.trim()) return;

    setLoading(true);
    setErrorMsg('');
<<<<<<< HEAD
    setCanRevert(false);
=======
    setShowRevertOption(false);
>>>>>>> origin/amit

    try {
      const result = await onApprove?.(student, transactionId.trim());
      if (result?.ok) {
        onClose();
      } else {
        setErrorMsg(
          result?.reason ||
            'Unable to approve payment. Transaction verification failed.'
        );
<<<<<<< HEAD
        setCanRevert(isPromotedStudent);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Verification failed.');
      setCanRevert(isPromotedStudent);
=======
        setShowRevertOption(canGoBackToPrevSem);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Verification failed.');
      setShowRevertOption(canGoBackToPrevSem);
>>>>>>> origin/amit
    } finally {
      setLoading(false);
    }
  };

  const handleRevert = async () => {
<<<<<<< HEAD
    if (!isPromotedStudent) return;
=======
    if (!canGoBackToPrevSem) return;
>>>>>>> origin/amit
    setLoading(true);
    setErrorMsg('');
    try {
      await onRevertSemester?.(student);
      onClose();
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to revert semester.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">
          Approve Pending Fee
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Student: <span className="font-semibold">{student.student_name}</span>{' '}
<<<<<<< HEAD
          (Semester {student.semester})
=======
          (Current: {student.semester} | Admitted: {student.admision_sem || '1st'})
>>>>>>> origin/amit
        </p>

        <form onSubmit={handleApprove} className="mt-4 space-y-3 text-sm">
          <div>
            <label className="block font-medium text-slate-700">
              Transaction ID
            </label>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="Enter transaction ID"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1464F6]"
              required
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <p className="font-semibold">{errorMsg}</p>
<<<<<<< HEAD
              {canRevert ? (
=======
              {showRevertOption ? (
>>>>>>> origin/amit
                <button
                  type="button"
                  onClick={handleRevert}
                  disabled={loading}
                  className="mt-2.5 rounded-md bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                >
<<<<<<< HEAD
                  Revert to Previous Semester &amp; Set Active
                </button>
              ) : (
                <p className="mt-1.5 text-[11px] text-red-600">
                  This is a newly admitted student record, so semester revert is not available. Please enter a valid transaction ID to activate.
=======
                  Revert to {previousSemLabel} Semester &amp; Set Active
                </button>
              ) : (
                <p className="mt-1.5 text-[11px] text-red-600">
                  You are a newly admitted student ({student.admision_sem || student.semester} semester), so going back to a previous semester is not allowed. Please enter a valid transaction ID to activate.
>>>>>>> origin/amit
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={loading || !transactionId.trim()}
              className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Verifying...' : 'Approve'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}