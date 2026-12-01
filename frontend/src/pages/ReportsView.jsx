<<<<<<< HEAD
import React from 'react';
import { departmentStats } from '../data/mockData';
import DepartmentAnalyticsChart from '../components/reports/DepartmentAnalyticsChart';
import GeneratedReportsGrid from '../components/reports/GeneratedReportsGrid';

const downloadableReports = [
  {
    title: 'Student Enrollment Report',
    desc: 'Complete department & year-wise student breakdown',
    updated: 'Nov 17, 2026',
  },
  {
    title: 'Annual Fee Collection Statement',
    desc: 'Paid receipts, pending dues, and fine summaries',
    updated: 'Nov 16, 2026',
  },
  {
    title: 'Library Circulation Audit',
    desc: 'Issued, returned, and overdue books inventory',
    updated: 'Nov 15, 2026',
  },
];

export default function ReportsView() {
  const handleDownloadCSV = (reportName) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Department,Enrolled Students,Pass Rate (%)',
        ...departmentStats.map((d) => `${d.dept},${d.students},${d.passRate}%`),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportName.toLowerCase().replace(/\s+/g, '_')}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <DepartmentAnalyticsChart
        data={departmentStats}
        onExportCSV={handleDownloadCSV}
=======
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import DepartmentAnalyticsChart from '../components/reports/DepartmentAnalyticsChart';
import GeneratedReportsGrid from '../components/reports/GeneratedReportsGrid';

const API_BASE_URL = 'http://127.0.0.1:8000/api';
const AUTH_STORAGE_KEY = 'bb_college_auth_user';

function getActorHeaders() {
  const headers = new Headers();
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    const user = saved ? JSON.parse(saved) : null;
    if (user?.role) headers.set('X-Actor-Role', user.role);
    if (user?.id) headers.set('X-Actor-Id', String(user.id));
    if (user?.name) headers.set('X-Actor-Name', user.name);
  } catch {
    // Fallback if storage is unavailable
  }
  return headers;
}

async function fetchEndpoint(path, signal) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: getActorHeaders(),
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path} (${response.status})`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(filename, headers, rows) {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsView() {
  const [students, setStudents] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    []
  );

  const downloadableReports = useMemo(
    () => [
      {
        title: 'Student Enrollment Report',
        desc: `Complete department, semester & admission breakdown (${students.length} records)`,
        updated: todayLabel,
      },
      {
        title: 'Annual Fee Collection Statement',
        desc: 'Department-wise paid receipts, pending dues & fee category summary',
        updated: todayLabel,
      },
      {
        title: 'Complete Transaction Ledger',
        desc: `Full itemized audit log of all ${transactions.length} student fee transactions`,
        updated: todayLabel,
      },
    ],
    [students.length, transactions.length, todayLabel]
  );

  const loadReportData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [studentData, transactionData, marksData] = await Promise.all([
        fetchEndpoint('/student/', signal),
        fetchEndpoint('/transaction/', signal),
        fetchEndpoint('/academics/marks/?role=admin', signal).catch(() => []),
      ]);
      setStudents(studentData);
      setTransactions(transactionData);
      setMarks(marksData);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to load live report data from server.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadReportData(controller.signal);
    return () => controller.abort();
  }, [loadReportData]);

  // Compute live department enrollment & pass rate for the chart
  const departmentStats = useMemo(() => {
    const deptMap = {};

    students.forEach((stu) => {
      const dept = (stu.department || 'Unassigned').trim();
      if (!deptMap[dept]) {
        deptMap[dept] = {
          dept,
          students: 0,
          activeCount: 0,
          pendingFeeCount: 0,
          passedExams: 0,
          totalExams: 0,
        };
      }
      deptMap[dept].students += 1;
      const status = (stu.status || '').trim().toLowerCase();
      if (status === 'active') deptMap[dept].activeCount += 1;
      if (status === 'pending fee') deptMap[dept].pendingFeeCount += 1;
    });

    marks.forEach((m) => {
      const dept = (m.student_department || 'Unassigned').trim();
      if (!deptMap[dept]) {
        deptMap[dept] = {
          dept,
          students: 0,
          activeCount: 0,
          pendingFeeCount: 0,
          passedExams: 0,
          totalExams: 0,
        };
      }
      deptMap[dept].totalExams += 1;
      if ((m.result_status || '').trim().toLowerCase() === 'pass') {
        deptMap[dept].passedExams += 1;
      }
    });

    return Object.values(deptMap)
      .sort((a, b) => a.dept.localeCompare(b.dept))
      .map((item) => ({
        dept: item.dept,
        students: item.students,
        activeCount: item.activeCount,
        pendingFeeCount: item.pendingFeeCount,
        passRate:
          item.totalExams > 0
            ? Math.round((item.passedExams / item.totalExams) * 100)
            : item.students > 0
            ? Math.round((item.activeCount / item.students) * 100)
            : 0,
      }));
  }, [students, marks]);

  const handleDownloadCSV = (reportName = 'Department Analytics Report') => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const normalized = reportName.toLowerCase();

    if (normalized.includes('enrollment')) {
      const headers = [
        'Student ID',
        'Student Name',
        'Department',
        'Current Semester',
        'Admission Semester',
        'Status',
        'Admission Date',
        'Gender',
        'Email',
        'Phone Number',
        'Guardian Name',
        'Hostel Resident',
        'SSC Marks (%)',
        'HSC Marks (%)',
      ];
      const rows = students.map((s) => [
        s.student_id,
        s.student_name,
        s.department || 'Unassigned',
        s.semester || '',
        s.admision_sem || '',
        s.status || '',
        s.admission_date || '',
        s.gender || '',
        s.email || '',
        s.phone_number || '',
        s.guardian_name || '',
        s.hostel_resident === 1 ? 'Yes' : s.hostel_resident === 0 ? 'No' : '',
        s.ssc_marks ?? '',
        s.hsc_marks ?? '',
      ]);
      triggerCsvDownload(`student_enrollment_report_${dateStamp}.csv`, headers, rows);
      return;
    }

    if (normalized.includes('fee collection')) {
      const summaryByDept = {};
      transactions.forEach((t) => {
        const dept = (t.department || 'Unassigned').trim();
        if (!summaryByDept[dept]) {
          summaryByDept[dept] = {
            dept,
            totalReceipts: 0,
            paidCount: 0,
            pendingCount: 0,
            paidAmount: 0,
            pendingAmount: 0,
            semesterFeeAmount: 0,
            otherFeeAmount: 0,
          };
        }
        const amt = Number(t.amount || 0);
        const isPaid = (t.payment_status || '').trim().toLowerCase() === 'paid';
        const isSemFee = (t.payment_type || '').trim().toLowerCase() === 'semester fee';

        summaryByDept[dept].totalReceipts += 1;
        if (isPaid) {
          summaryByDept[dept].paidCount += 1;
          summaryByDept[dept].paidAmount += amt;
        } else {
          summaryByDept[dept].pendingCount += 1;
          summaryByDept[dept].pendingAmount += amt;
        }
        if (isSemFee) {
          summaryByDept[dept].semesterFeeAmount += amt;
        } else {
          summaryByDept[dept].otherFeeAmount += amt;
        }
      });

      const headers = [
        'Department',
        'Total Receipts',
        'Paid Receipts',
        'Pending Receipts',
        'Total Paid Amount (INR)',
        'Total Pending Dues (INR)',
        'Semester Fee Collection (INR)',
        'Other Fees Collection (INR)',
      ];
      const rows = Object.values(summaryByDept)
        .sort((a, b) => a.dept.localeCompare(b.dept))
        .map((d) => [
          d.dept,
          d.totalReceipts,
          d.paidCount,
          d.pendingCount,
          d.paidAmount.toFixed(2),
          d.pendingAmount.toFixed(2),
          d.semesterFeeAmount.toFixed(2),
          d.otherFeeAmount.toFixed(2),
        ]);
      triggerCsvDownload(`annual_fee_collection_statement_${dateStamp}.csv`, headers, rows);
      return;
    }

    if (normalized.includes('transaction')) {
      const headers = [
        'Transaction ID',
        'Date',
        'Student ID',
        'Student Name',
        'Department',
        'Semester',
        'Payment Type',
        'Amount (INR)',
        'Payment Status',
      ];
      const rows = transactions.map((t) => [
        t.txn_id,
        t.date || '',
        t.student_id || t.student || '',
        t.student_name || '',
        t.department || 'Unassigned',
        t.semester ?? '',
        t.payment_type || '',
        Number(t.amount || 0).toFixed(2),
        t.payment_status || '',
      ]);
      triggerCsvDownload(`transaction_report_${dateStamp}.csv`, headers, rows);
      return;
    }

    // Default: Department Analytics Chart Export
    const headers = [
      'Department',
      'Enrolled Students',
      'Active Students',
      'Pending Fee Students',
      'Pass Rate (%)',
    ];
    const rows = departmentStats.map((d) => [
      d.dept,
      d.students,
      d.activeCount,
      d.pendingFeeCount,
      `${d.passRate}%`,
    ]);
    triggerCsvDownload(`department_analytics_report_${dateStamp}.csv`, headers, rows);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#1464F6]" />
        <p className="text-xs font-medium text-slate-500 mt-3">
          Loading live college reports from database...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p className="text-xs">{error}</p>
          <button
            type="button"
            onClick={() => loadReportData()}
            className="ml-auto text-xs font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <DepartmentAnalyticsChart
        data={departmentStats}
        onExportCSV={() => handleDownloadCSV('Department Analytics Report')}
>>>>>>> origin/amit
      />

      <GeneratedReportsGrid
        reports={downloadableReports}
        onDownloadReport={handleDownloadCSV}
      />
    </div>
  );
}