/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Shield, GraduationCap, RefreshCw, Award, Users, BookOpen, UserCheck, Clipboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Employee, Test, TestAttempt, DepartmentConfig } from './types';
import { INITIAL_EMPLOYEES, INITIAL_TESTS, INITIAL_ATTEMPTS } from './data/defaultData';
import ManagerDashboard from './components/ManagerDashboard';
import StudentTestForm from './components/StudentTestForm';
import HamsunLogo from './components/HamsunLogo';
import {
  isSupabaseConfigured,
  fetchAllEmployees,
  upsertEmployee,
  deleteEmployee,
  fetchAllTests,
  upsertTest,
  deleteTest,
  fetchAllAttempts,
  upsertAttempt,
  deleteAttempt,
  fetchAllDepartments,
  upsertDepartment,
  deleteDepartment
} from './lib/supabase';

const INITIAL_DEPARTMENTS: DepartmentConfig[] = [
  { id: 'dep_1', name: 'Engineering', passcode: 'teacher' },
  { id: 'dep_2', name: 'Housekeeping', passcode: 'housekeeping' }
];

export default function App() {
  const [role, setRole] = useState<'manager' | 'employee'>('manager');
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);

  // Persistence States
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [departments, setDepartments] = useState<DepartmentConfig[]>([]);

  // Supabase State Indicators
  const [supabaseActive, setSupabaseActive] = useState<boolean>(false);
  const [supabaseLoading, setSupabaseLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string>('');

  // On mount: load from Supabase if configured, otherwise fall back to LocalStorage
  useEffect(() => {
    async function loadData() {
      if (isSupabaseConfigured()) {
        setSupabaseLoading(true);
        try {
          // Attempt to pull from live tables
          let sEmployees = await fetchAllEmployees();
          let sTests = await fetchAllTests();
          let sAttempts = await fetchAllAttempts();
          let sDepts = await fetchAllDepartments();

          // Auto-seed Supabase database on first-ever load if completely empty
          if (sEmployees.length === 0 && sTests.length === 0 && sAttempts.length === 0 && sDepts.length === 0) {
            console.log('Seeding initial dataset templates into Supabase tables...');
            for (const emp of INITIAL_EMPLOYEES) await upsertEmployee(emp);
            for (const t of INITIAL_TESTS) await upsertTest(t);
            for (const att of INITIAL_ATTEMPTS) await upsertAttempt(att);
            for (const d of INITIAL_DEPARTMENTS) await upsertDepartment(d);

            // Fetch newly seeded records
            sEmployees = await fetchAllEmployees();
            sTests = await fetchAllTests();
            sAttempts = await fetchAllAttempts();
            sDepts = await fetchAllDepartments();
          }

          setEmployees(sEmployees);
          setTests(sTests);
          setAttempts(sAttempts);
          setDepartments(sDepts);
          setSupabaseActive(true);
          setSupabaseError('');
        } catch (err: any) {
          console.warn('Supabase loading error. Tables might not exist. Falling back to local state...', err);
          setSupabaseError(err.message || 'Supabase tables not found or RLS policy block.');
          loadFromLocalStorage();
        } finally {
          setSupabaseLoading(false);
        }
      } else {
        loadFromLocalStorage();
      }
    }

    function loadFromLocalStorage() {
      const storedEmployees = localStorage.getItem('portal_employees');
      const storedTests = localStorage.getItem('portal_tests');
      const storedAttempts = localStorage.getItem('portal_attempts');
      const storedDepartments = localStorage.getItem('portal_departments');

      if (storedEmployees) {
        setEmployees(JSON.parse(storedEmployees));
      } else {
        setEmployees(INITIAL_EMPLOYEES);
        localStorage.setItem('portal_employees', JSON.stringify(INITIAL_EMPLOYEES));
      }

      if (storedTests) {
        setTests(JSON.parse(storedTests));
      } else {
        setTests(INITIAL_TESTS);
        localStorage.setItem('portal_tests', JSON.stringify(INITIAL_TESTS));
      }

      if (storedAttempts) {
        setAttempts(JSON.parse(storedAttempts));
      } else {
        setAttempts(INITIAL_ATTEMPTS);
        localStorage.setItem('portal_attempts', JSON.stringify(INITIAL_ATTEMPTS));
      }

      if (storedDepartments) {
        setDepartments(JSON.parse(storedDepartments));
      } else {
        setDepartments(INITIAL_DEPARTMENTS);
        localStorage.setItem('portal_departments', JSON.stringify(INITIAL_DEPARTMENTS));
      }
    }

    loadData();
  }, []);

  // Helpers to sync changes to LocalStorage
  const updateEmployees = (updated: Employee[]) => {
    setEmployees(updated);
    localStorage.setItem('portal_employees', JSON.stringify(updated));
  };

  const updateTests = (updated: Test[]) => {
    setTests(updated);
    localStorage.setItem('portal_tests', JSON.stringify(updated));
  };

  const updateAttempts = (updated: TestAttempt[]) => {
    setAttempts(updated);
    localStorage.setItem('portal_attempts', JSON.stringify(updated));
  };

  const handleAddDepartment = (name: string, passcode: string) => {
    const newDep: DepartmentConfig = {
      id: `dep_${Date.now()}`,
      name,
      passcode
    };
    const updated = [...departments, newDep];
    setDepartments(updated);
    localStorage.setItem('portal_departments', JSON.stringify(updated));
    if (isSupabaseConfigured() && supabaseActive) {
      upsertDepartment(newDep).catch(e => console.error('Supabase upsert department error:', e));
    }
  };

  const handleDeleteDepartment = (id: string) => {
    const updated = departments.filter(d => d.id !== id);
    setDepartments(updated);
    localStorage.setItem('portal_departments', JSON.stringify(updated));
    if (isSupabaseConfigured() && supabaseActive) {
      deleteDepartment(id).catch(e => console.error('Supabase delete department error:', e));
    }
  };

  // State Callbacks passed to components
  const handleAddTest = (newTest: Test) => {
    updateTests([...tests, newTest]);
    if (isSupabaseConfigured() && supabaseActive) {
      upsertTest(newTest).catch(e => console.error('Supabase upsert test error:', e));
    }
  };

  const handleDeleteTest = (testId: string) => {
    updateTests(tests.filter(t => t.id !== testId));
    if (isSupabaseConfigured() && supabaseActive) {
      deleteTest(testId).catch(e => console.error('Supabase delete test error:', e));
    }
  };

  const handleUpdateTestStatus = (testId: string, isActive: boolean) => {
    const updatedTest = tests.find(t => t.id === testId);
    if (updatedTest) {
      const copy = { ...updatedTest, isActive };
      updateTests(tests.map(t => t.id === testId ? copy : t));
      if (isSupabaseConfigured() && supabaseActive) {
        upsertTest(copy).catch(e => console.error('Supabase status upsert error:', e));
      }
    }
  };

  const handleAddFeedback = (attemptId: string, feedback: string) => {
    const updatedAttempts = attempts.map(att => 
      att.id === attemptId 
        ? { ...att, managerFeedback: feedback, status: 'graded' as const } 
        : att
    );
    updateAttempts(updatedAttempts);
    
    const targetAttempt = updatedAttempts.find(att => att.id === attemptId);
    if (targetAttempt && isSupabaseConfigured() && supabaseActive) {
      upsertAttempt(targetAttempt).catch(e => console.error('Supabase feedback upsert error:', e));
    }
  };

  const handleAddEmployee = (newEmp: Employee) => {
    updateEmployees([...employees, newEmp]);
    if (isSupabaseConfigured() && supabaseActive) {
      upsertEmployee(newEmp).catch(e => console.error('Supabase upsert employee error:', e));
    }
  };

  const handleDeleteEmployee = (id: string) => {
    updateEmployees(employees.filter(emp => emp.id !== id));
    updateAttempts(attempts.filter(att => att.employeeId !== id));
    if (isSupabaseConfigured() && supabaseActive) {
      deleteEmployee(id).catch(e => console.error('Supabase delete employee error:', e));
      const attsToDelete = attempts.filter(att => att.employeeId === id);
      for (const att of attsToDelete) {
        deleteAttempt(att.id).catch(e => console.error('Supabase delete attempt error:', e));
      }
    }
  };

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    updateEmployees(employees.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp));
    if (isSupabaseConfigured() && supabaseActive) {
      upsertEmployee(updatedEmp).catch(e => console.error('Supabase upsert employee error:', e));
    }
  };

  const handleCompleteTest = (newAttempt: Omit<TestAttempt, 'id'>) => {
    const completeObj: TestAttempt = {
      ...newAttempt,
      id: `attempt_${Date.now()}`
    };
    updateAttempts([completeObj, ...attempts]);
    if (isSupabaseConfigured() && supabaseActive) {
      upsertAttempt(completeObj).catch(e => console.error('Supabase complete test upsert error:', e));
    }
  };

  // Reset to original default data state helper
  const handleResetData = async () => {
    if (window.confirm("Are you sure you want to reset all test assessments, junior employees, and attempt logs to original high-fidelity presets?")) {
      setEmployees(INITIAL_EMPLOYEES);
      setTests(INITIAL_TESTS);
      setAttempts(INITIAL_ATTEMPTS);
      setDepartments(INITIAL_DEPARTMENTS);
      localStorage.setItem('portal_employees', JSON.stringify(INITIAL_EMPLOYEES));
      localStorage.setItem('portal_tests', JSON.stringify(INITIAL_TESTS));
      localStorage.setItem('portal_attempts', JSON.stringify(INITIAL_ATTEMPTS));
      localStorage.setItem('portal_departments', JSON.stringify(INITIAL_DEPARTMENTS));

      if (isSupabaseConfigured() && supabaseActive) {
        setSupabaseLoading(true);
        try {
          for (const emp of employees) await deleteEmployee(emp.id).catch(() => {});
          for (const t of tests) await deleteTest(t.id).catch(() => {});
          for (const att of attempts) await deleteAttempt(att.id).catch(() => {});
          for (const d of departments) await deleteDepartment(d.id).catch(() => {});

          for (const emp of INITIAL_EMPLOYEES) await upsertEmployee(emp);
          for (const t of INITIAL_TESTS) await upsertTest(t);
          for (const att of INITIAL_ATTEMPTS) await upsertAttempt(att);
          for (const d of INITIAL_DEPARTMENTS) await upsertDepartment(d);

          alert('Successfully reset and synchronized default templates to your live Supabase database!');
        } catch (err) {
          console.error('Error resetting Supabase database:', err);
        } finally {
          setSupabaseLoading(false);
        }
      }
    }
  };

  return (
    <div id="main-app-shell" className="min-h-screen bg-slate-50/70 text-slate-800 font-sans antialiased pb-12 flex flex-col">
      {/* Navigation Header */}
      <header id="top-nav-bar" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <HamsunLogo size="sm" showText={false} className="shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base font-display">Hamsun Assessment Portal</span>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold leading-none">Internal Competency Engine</div>
            </div>
          </div>

          {/* Interactive Mode Swapper */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              id="role-switch-manager"
              onClick={() => {
                setRole('manager');
                setSelectedTestId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                role === 'manager'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Teacher Dashboard</span>
            </button>
            <button
              id="role-switch-employee"
              onClick={() => setRole('employee')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                role === 'employee'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Student Exam Form</span>
            </button>
          </div>

          {/* Admin Controls reset */}
          <button
            onClick={handleResetData}
            title="Reset data to original presets"
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

        </div>
      </header>

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {role === 'manager' ? (
              <ManagerDashboard
                employees={employees}
                tests={tests}
                attempts={attempts}
                onAddTest={handleAddTest}
                onUpdateTestStatus={handleUpdateTestStatus}
                onAddFeedback={handleAddFeedback}
                onAddEmployee={handleAddEmployee}
                onDeleteEmployee={handleDeleteEmployee}
                onUpdateEmployee={handleUpdateEmployee}
                onDeleteTest={handleDeleteTest}
                onOpenTestForm={(testId) => {
                  setSelectedTestId(testId);
                  setRole('employee');
                }}
                departments={departments}
                onAddDepartment={handleAddDepartment}
                onDeleteDepartment={handleDeleteDepartment}
                supabaseActive={supabaseActive}
                supabaseLoading={supabaseLoading}
                supabaseError={supabaseError}
              />
            ) : (
              <StudentTestForm
                employees={employees}
                tests={tests}
                attempts={attempts}
                onCompleteTest={handleCompleteTest}
                selectedTestId={selectedTestId}
                onCloseForm={() => {
                  setRole('manager');
                  setSelectedTestId(null);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Corporate Footnote */}
      <footer className="mt-16 text-center text-[11px] text-slate-400">
        <p>© 2026 Assessment Hub. Configured for Cloud-Synced Team Performance Analytics.</p>
      </footer>
    </div>
  );
}
