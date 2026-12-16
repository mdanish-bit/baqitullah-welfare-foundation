import React, { useCallback, useEffect, useState } from 'react';
import { Lock, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';

const RoleGate: React.FC<{
  title: string;
  requiredRoles: string[];
  children: React.ReactNode;
}> = ({ title, requiredRoles, children }) => {
  const { profile, loading, signIn } = useAuth();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-sm text-[#5B6B62]">
        Verifying session permissions...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E2E7E1] p-8 text-center">
          <Lock className="w-8 h-8 text-[#0F3D2E] mx-auto mb-3" />
          <h1 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-2">{title}</h1>
          <p className="text-sm text-[#4A5A51] mb-6">
            This operational module is restricted to authorized Baqitullah Welfare Foundation staff (
            {requiredRoles.join(', ')}).
          </p>
          <button
            type="button"
            onClick={() => signIn()}
            className="px-5 py-2.5 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer"
          >
            Sign In with Authorized Account
          </button>
        </div>
      </div>
    );
  }

  const allowed = profile.role === 'SUPER_ADMIN' || requiredRoles.includes(profile.role);
  if (!allowed) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E2E7E1] p-8">
          <Lock className="w-7 h-7 text-[#8C6A16] mb-3" />
          <h1 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-2">
            Restricted Access: {title}
          </h1>
          <p className="text-sm text-[#3A4A41]">
            Signed in as <strong>{profile.email}</strong> (Role:{' '}
            <span className="font-mono-tabular">{profile.role}</span>). Required role:{' '}
            <span className="font-mono-tabular">{requiredRoles.join(' / ')}</span>.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

/* ---------------- 6. STUDENT MANAGEMENT SYSTEM ---------------- */
interface StudentRow {
  id: number;
  studentCode: string;
  fullName: string;
  className: string;
  section: string;
  guardianName: string;
  boardingStatus: string;
  enrollmentStatus: string;
  academicScore: string;
  examSummary: string;
  supportHistory: string;
  monthlyExpensePkr: number;
  dischargeNote: string;
  isDemo: boolean;
}

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    className: 'Grade 5',
    section: 'A',
    guardianName: '',
    boardingStatus: 'Boarder',
    academicScore: '85%',
    examSummary: 'Admitted for Current Session',
    supportHistory: 'Tuition & Books Grant',
    monthlyExpensePkr: '14000',
  });
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await authFetch('/api/students');
      const json = await res.json();
      if (res.ok) setStudents(json.students ?? []);
      else setError(json.error);
    } catch {
      // handled by gate
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await authFetch('/api/students', {
      method: 'POST',
      body: JSON.stringify({ ...form, monthlyExpensePkr: Number(form.monthlyExpensePkr) }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Could not add student.');
      return;
    }
    setShowAdd(false);
    setForm({ ...form, fullName: '', guardianName: '' });
    load();
  };

  const handleStatusChange = async (id: number, enrollmentStatus: string) => {
    const res = await authFetch(`/api/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ enrollmentStatus }),
    });
    if (res.ok) load();
  };

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentCode.toLowerCase().includes(search.toLowerCase()) ||
      s.className.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <RoleGate
      title="Student Management System"
      requiredRoles={['ADMINISTRATOR', 'TEACHER', 'ADMISSION_OFFICER', 'HOSTEL_MANAGER']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
              Academic Registry
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#0F3D2E]">
              Student Management System
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, or class..."
              className="border border-[#D7DDD6] px-3 py-2 text-xs bg-white w-56"
            />
            <button
              type="button"
              onClick={() => setShowAdd((p) => !p)}
              className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Enroll Student</span>
            </button>
          </div>
        </div>

        {error && <p className="mb-4 text-xs text-red-700">{error}</p>}

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="bg-white border border-[#E2E7E1] p-6 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <input
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Class (e.g. Grade 5)"
              value={form.className}
              onChange={(e) => setForm({ ...form, className: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Section (e.g. A)"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Guardian Name"
              value={form.guardianName}
              onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <select
              value={form.boardingStatus}
              onChange={(e) => setForm({ ...form, boardingStatus: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs bg-white"
            >
              <option value="Boarder">Boarder</option>
              <option value="Day Scholar">Day Scholar</option>
            </select>
            <input
              type="number"
              placeholder="Monthly Expense (PKR)"
              value={form.monthlyExpensePkr}
              onChange={(e) => setForm({ ...form, monthlyExpensePkr: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-xs border border-[#D7DDD6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
              >
                Save Student Record
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4 font-semibold">Student ID</th>
                <th className="py-3 px-4 font-semibold">Student & Guardian</th>
                <th className="py-3 px-4 font-semibold">Class / Boarding</th>
                <th className="py-3 px-4 font-semibold">Academics & Exams</th>
                <th className="py-3 px-4 font-semibold">Support & Monthly Cost</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAFBF9]">
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F3D2E] whitespace-nowrap">
                    {s.studentCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#111C16]">{s.fullName}</div>
                    <div className="text-[#5B6B62]">Guardian: {s.guardianName}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div>
                      {s.className} · Sec {s.section}
                    </div>
                    <div className="text-[#5B6B62]">{s.boardingStatus}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-mono-tabular font-semibold text-[#0F3D2E]">
                      Score: {s.academicScore}
                    </div>
                    <div className="text-[#4A5A51]">{s.examSummary}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <div>{s.supportHistory}</div>
                    <div className="font-mono-tabular text-[#8C6A16]">
                      PKR {s.monthlyExpensePkr.toLocaleString()} / mo
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <select
                      value={s.enrollmentStatus}
                      onChange={(e) => handleStatusChange(s.id, e.target.value)}
                      className="border border-[#D7DDD6] px-2 py-1 text-xs bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Graduated">Graduated</option>
                      <option value="Transferred">Transferred</option>
                      <option value="Discharged">Discharged</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </RoleGate>
  );
};

/* ---------------- 7. BOARDING & HOSTEL MANAGEMENT ---------------- */
interface HostelRoom {
  id: number;
  roomCode: string;
  wing: string;
  capacity: number;
  occupiedBeds: number;
  facilities: string;
  mealPlan: string;
  maintenanceStatus: string;
  monthlyExpensePkr: number;
  residentList: string;
}

interface HostelLog {
  id: number;
  studentCode: string;
  studentName: string;
  roomCode: string;
  logType: string;
  status: string;
  details: string;
  logDate: string;
}

export const HostelPage: React.FC = () => {
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [logs, setLogs] = useState<HostelLog[]>([]);
  const [logForm, setLogForm] = useState({
    studentCode: 'BWF-STU-101',
    studentName: '',
    roomCode: 'HOSTEL-A102',
    logType: 'Attendance',
    status: 'Present',
    details: '',
    logDate: new Date().toISOString().slice(0, 10),
  });

  const load = useCallback(async () => {
    try {
      const res = await authFetch('/api/hostel');
      const json = await res.json();
      if (res.ok) {
        setRooms(json.rooms ?? []);
        setLogs(json.logs ?? []);
      }
    } catch {
      // gated
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/hostel/logs', {
      method: 'POST',
      body: JSON.stringify(logForm),
    });
    if (res.ok) {
      setLogForm({ ...logForm, studentName: '', details: '' });
      load();
    }
  };

  return (
    <RoleGate
      title="Boarding & Hostel Management"
      requiredRoles={['ADMINISTRATOR', 'HOSTEL_MANAGER']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
          Residential Care Operations
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-6">
          Boarding & Hostel Management
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {rooms.map((r) => (
            <div key={r.id} className="bg-white border border-[#E2E7E1] p-6">
              <div className="flex items-center justify-between text-xs text-[#5B6B62] mb-1">
                <span className="font-mono-tabular font-semibold text-[#0F3D2E]">{r.roomCode}</span>
                <span>{r.maintenanceStatus}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">{r.wing}</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs border-y border-[#EDF0EC] py-3">
                <div>
                  <span className="text-[#697870] block">Bed Occupancy</span>
                  <span className="font-mono-tabular font-semibold text-[#0F3D2E]">
                    {r.occupiedBeds} / {r.capacity} Beds
                  </span>
                </div>
                <div>
                  <span className="text-[#697870] block">Monthly Boarding Cost</span>
                  <span className="font-mono-tabular font-semibold text-[#8C6A16]">
                    PKR {r.monthlyExpensePkr.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="mt-3 text-xs text-[#3A4A41] space-y-1.5">
                <p>
                  <strong>Residents:</strong> {r.residentList}
                </p>
                <p>
                  <strong>Meal Plan:</strong> {r.mealPlan}
                </p>
                <p>
                  <strong>Facilities:</strong> {r.facilities}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Attendance, Leave & Maintenance Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleLogSubmit}
            className="lg:col-span-4 bg-white border border-[#E2E7E1] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">
              Record Attendance / Leave / Maintenance
            </h2>
            <select
              value={logForm.logType}
              onChange={(e) => setLogForm({ ...logForm, logType: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs bg-white"
            >
              <option value="Attendance">Attendance</option>
              <option value="Leave Request">Leave Request</option>
              <option value="Maintenance">Maintenance</option>
            </select>
            <input
              required
              placeholder="Room Code (e.g. HOSTEL-A101)"
              value={logForm.roomCode}
              onChange={(e) => setLogForm({ ...logForm, roomCode: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <input
              required
              placeholder="Student ID / SYSTEM"
              value={logForm.studentCode}
              onChange={(e) => setLogForm({ ...logForm, studentCode: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <input
              required
              placeholder="Student or Task Name"
              value={logForm.studentName}
              onChange={(e) => setLogForm({ ...logForm, studentName: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Status (Present / Approved / Completed)"
              value={logForm.status}
              onChange={(e) => setLogForm({ ...logForm, status: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Details"
              value={logForm.details}
              onChange={(e) => setLogForm({ ...logForm, details: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Save Hostel Log
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E2E7E1] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Type / Room</th>
                  <th className="py-3 px-4 font-semibold">Resident / Subject</th>
                  <th className="py-3 px-4 font-semibold">Details</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0EC]">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 px-4 font-mono-tabular whitespace-nowrap">{l.logDate}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-[#0F3D2E]">{l.logType}</div>
                      <div className="font-mono-tabular text-[#5B6B62]">{l.roomCode}</div>
                    </td>
                    <td className="py-3 px-4">{l.studentName}</td>
                    <td className="py-3 px-4">{l.details}</td>
                    <td className="py-3 px-4 font-medium text-[#8C6A16]">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RoleGate>
  );
};

/* ---------------- 8. MEDICAL MANAGEMENT (RESTRICTED) ---------------- */
interface MedicalRow {
  id: number;
  studentCode: string;
  studentName: string;
  bloodGroup: string;
  allergies: string;
  emergencyContact: string;
  doctorClinic: string;
  lastExamDate: string;
  diagnosisTreatment: string;
  medications: string;
  expensePkr: number;
}

export const MedicalPage: React.FC = () => {
  const [records, setRecords] = useState<MedicalRow[]>([]);
  const [form, setForm] = useState({
    studentCode: '',
    studentName: '',
    bloodGroup: 'O+',
    allergies: 'None reported',
    emergencyContact: '',
    doctorClinic: 'Campus Welfare Dispensary',
    lastExamDate: new Date().toISOString().slice(0, 10),
    diagnosisTreatment: '',
    medications: '',
    expensePkr: '0',
  });

  const load = useCallback(async () => {
    try {
      const res = await authFetch('/api/medical');
      const json = await res.json();
      if (res.ok) setRecords(json.records ?? []);
    } catch {
      // gated
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/medical', {
      method: 'POST',
      body: JSON.stringify({ ...form, expensePkr: Number(form.expensePkr) }),
    });
    if (res.ok) {
      setForm({
        ...form,
        studentCode: '',
        studentName: '',
        emergencyContact: '',
        diagnosisTreatment: '',
        medications: '',
        expensePkr: '0',
      });
      load();
    }
  };

  return (
    <RoleGate
      title="Confidential Medical Management"
      requiredRoles={['ADMINISTRATOR', 'MEDICAL_STAFF']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
          Authorized Clinical Access Only
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0F3D2E] mb-6">
          Student Medical & Clinic Records
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 bg-white border border-[#E2E7E1] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">
              Log Clinical Examination
            </h2>
            <input
              required
              placeholder="Student Code (e.g. BWF-STU-101)"
              value={form.studentCode}
              onChange={(e) => setForm({ ...form, studentCode: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <input
              required
              placeholder="Student Full Name"
              value={form.studentName}
              onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Blood Group"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2 text-xs"
              />
              <input
                type="date"
                required
                value={form.lastExamDate}
                onChange={(e) => setForm({ ...form, lastExamDate: e.target.value })}
                className="border border-[#D7DDD6] px-3 py-2 text-xs"
              />
            </div>
            <input
              placeholder="Allergies"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Emergency Contact"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Attending Doctor / Clinic"
              value={form.doctorClinic}
              onChange={(e) => setForm({ ...form, doctorClinic: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Examination & Treatment Notes"
              value={form.diagnosisTreatment}
              onChange={(e) => setForm({ ...form, diagnosisTreatment: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              placeholder="Medications Prescribed"
              value={form.medications}
              onChange={(e) => setForm({ ...form, medications: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Medical Expense (PKR)"
              value={form.expensePkr}
              onChange={(e) => setForm({ ...form, expensePkr: e.target.value })}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Save Confidential Record
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {records.map((rec) => (
              <div key={rec.id} className="bg-white border border-[#E2E7E1] p-5 text-xs">
                <div className="flex flex-wrap justify-between gap-2 pb-2 mb-3 border-b border-[#EDF0EC]">
                  <div>
                    <span className="font-mono-tabular font-semibold text-[#0F3D2E] mr-2">
                      {rec.studentCode}
                    </span>
                    <strong className="text-sm text-[#111C16]">{rec.studentName}</strong>
                  </div>
                  <div className="text-[#5B6B62]">
                    Blood: <strong>{rec.bloodGroup}</strong> · Exam:{' '}
                    <span className="font-mono-tabular">{rec.lastExamDate}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#3A4A41]">
                  <p>
                    <strong>Doctor / Clinic:</strong> {rec.doctorClinic}
                  </p>
                  <p>
                    <strong>Emergency Contact:</strong> {rec.emergencyContact}
                  </p>
                  <p>
                    <strong>Treatment:</strong> {rec.diagnosisTreatment}
                  </p>
                  <p>
                    <strong>Medications:</strong> {rec.medications} ·{' '}
                    <span className="font-mono-tabular text-[#8C6A16]">
                      PKR {rec.expensePkr.toLocaleString()}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </RoleGate>
  );
};

/* ---------------- 9. STAFF & FACULTY MANAGEMENT ---------------- */
interface StaffRow {
  id: number;
  employeeCode: string;
  fullName: string;
  designation: string;
  department: string;
  qualification: string;
  contactEmail: string;
  contactPhone: string;
  joiningDate: string;
  employmentStatus: string;
  attendanceNote: string;
  monthlySalaryPkr: number;
}

export const StaffPage: React.FC = () => {
  const [members, setMembers] = useState<StaffRow[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    designation: '',
    department: 'Academic Faculty',
    qualification: '',
    contactEmail: '',
    contactPhone: '',
    joiningDate: new Date().toISOString().slice(0, 10),
    monthlySalaryPkr: '60000',
  });

  const load = useCallback(async () => {
    try {
      const res = await authFetch('/api/staff');
      const json = await res.json();
      if (res.ok) setMembers(json.staff ?? []);
    } catch {
      // gated
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/staff', {
      method: 'POST',
      body: JSON.stringify({ ...form, monthlySalaryPkr: Number(form.monthlySalaryPkr) }),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ ...form, fullName: '', designation: '', qualification: '', contactEmail: '', contactPhone: '' });
      load();
    }
  };

  const handleStatusChange = async (id: number, employmentStatus: string) => {
    const res = await authFetch(`/api/staff/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ employmentStatus }),
    });
    if (res.ok) load();
  };

  return (
    <RoleGate title="Staff & Faculty Management" requiredRoles={['ADMINISTRATOR', 'ACCOUNTANT']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-1">
              Human Resources & Payroll
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#0F3D2E]">
              Staff & Faculty Management
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white inline-flex items-center gap-1.5 cursor-pointer self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Staff Member</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="bg-white border border-[#E2E7E1] p-6 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <input
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Designation"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Qualification"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Phone"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              type="date"
              required
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Monthly Salary (PKR)"
              value={form.monthlySalaryPkr}
              onChange={(e) => setForm({ ...form, monthlySalaryPkr: e.target.value })}
              className="border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#0F3D2E] text-white cursor-pointer"
            >
              Save Employee
            </button>
          </form>
        )}

        <div className="bg-white border border-[#E2E7E1] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E1] bg-[#F9FAF8] text-[#5B6B62]">
                <th className="py-3 px-4 font-semibold">Employee ID</th>
                <th className="py-3 px-4 font-semibold">Name & Qualification</th>
                <th className="py-3 px-4 font-semibold">Role / Department</th>
                <th className="py-3 px-4 font-semibold">Contact & Joined</th>
                <th className="py-3 px-4 font-semibold">Attendance & Salary</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0EC]">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F3D2E] whitespace-nowrap">
                    {m.employeeCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#111C16]">{m.fullName}</div>
                    <div className="text-[#5B6B62]">{m.qualification}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{m.designation}</div>
                    <div className="text-[#5B6B62]">{m.department}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{m.contactEmail}</div>
                    <div className="font-mono-tabular text-[#5B6B62]">
                      {m.contactPhone} · Joined {m.joiningDate}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div>{m.attendanceNote}</div>
                    <div className="font-mono-tabular text-[#8C6A16]">
                      PKR {m.monthlySalaryPkr.toLocaleString()}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={m.employmentStatus}
                      onChange={(e) => handleStatusChange(m.id, e.target.value)}
                      className="border border-[#D7DDD6] px-2 py-1 text-xs bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Resigned">Resigned</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </RoleGate>
  );
};
