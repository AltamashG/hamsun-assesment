/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  FileSpreadsheet, 
  TrendingUp, 
  Award, 
  Plus, 
  Trash2, 
  Check, 
  Search, 
  ChevronRight, 
  BookOpen, 
  Clock, 
  X, 
  ShieldCheck, 
  Folder, 
  FolderOpen, 
  Calendar, 
  FileText, 
  UserPlus, 
  Lock, 
  Unlock, 
  Eye, 
  Trophy, 
  Activity,
  MessageSquare,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Info,
  ChevronDown,
  Printer,
  Download,
  Key,
  LockKeyhole,
  PlusCircle,
  Edit3
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { Employee, Test, TestAttempt, Question, QuestionType, DepartmentConfig, CustomFieldConfig } from '../types';
import HamsunLogo from './HamsunLogo';
import { isSupabaseConfigured, SUPABASE_SQL_MIGRATION } from '../lib/supabase';

interface ManagerDashboardProps {
  employees: Employee[];
  tests: Test[];
  attempts: TestAttempt[];
  onAddTest: (test: Test) => void;
  onUpdateTestStatus: (testId: string, isActive: boolean) => void;
  onAddFeedback: (attemptId: string, feedback: string) => void;
  onAddEmployee: (employee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteTest: (testId: string) => void;
  onOpenTestForm: (testId: string) => void;
  departments: DepartmentConfig[];
  onAddDepartment: (name: string, passcode: string) => void;
  onDeleteDepartment: (id: string) => void;
  supabaseActive?: boolean;
  supabaseLoading?: boolean;
  supabaseError?: string;
}

export default function ManagerDashboard({
  employees,
  tests,
  attempts,
  onAddTest,
  onUpdateTestStatus,
  onAddFeedback,
  onAddEmployee,
  onDeleteEmployee,
  onUpdateEmployee,
  onDeleteTest,
  onOpenTestForm,
  departments,
  onAddDepartment,
  onDeleteDepartment,
  supabaseActive = false,
  supabaseLoading = false,
  supabaseError = ''
}: ManagerDashboardProps) {
  // Login Guard State
  const [loginType, setLoginType] = useState<'teacher' | 'admin'>('teacher');
  const [passcode, setPasscode] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loggedInDept, setLoggedInDept] = useState<string>('Engineering');
  
  // For Super Admin to filter active department view
  const [superAdminViewDept, setSuperAdminViewDept] = useState<string>('All');
  
  const [loginError, setLoginError] = useState('');

  // Main Tabs inside Teacher mode
  const [activeTab, setActiveTab] = useState<'analytics' | 'folders' | 'tests' | 'submissions' | 'departments' | 'supabase'>('analytics');

  // Employee creation state
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('Engineering');
  const [newEmpRole, setNewEmpRole] = useState('');

  // Employee editing states
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editEmpName, setEditEmpName] = useState('');
  const [editEmpEmail, setEditEmpEmail] = useState('');
  const [editEmpDept, setEditEmpDept] = useState('Engineering');
  const [editEmpRole, setEditEmpRole] = useState('');
  const [editEmpCode, setEditEmpCode] = useState('');

  // Selected folder for Employee Files
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  // Test creation states
  const [isCreatingTest, setIsCreatingTest] = useState(false);
  const [newTestTitle, setNewTestTitle] = useState('');
  const [newTestDesc, setNewTestDesc] = useState('');
  const [newTestCategory, setNewTestCategory] = useState('Engineering');
  const [newTestDuration, setNewTestDuration] = useState(15);
  const [newQuestions, setNewQuestions] = useState<Question[]>([]);
  
  // Custom test entry fields state
  const [newTestCustomFields, setNewTestCustomFields] = useState<CustomFieldConfig[]>([
    { id: 'emp_code', label: 'Employee Code', placeholder: 'e.g., EMP-101', isMandatory: true }
  ]);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  // Draft question inputs
  const [qText, setQText] = useState('');
  const [qType, setQType] = useState<QuestionType>('single-choice');
  const [qPoints, setQPoints] = useState(10);
  const [qOptions, setQOptions] = useState<string[]>(['', '']);
  const [qCorrectSingle, setQCorrectSingle] = useState('');
  const [qCorrectMulti, setQCorrectMulti] = useState<string[]>([]);
  const [qCorrectBool, setQCorrectBool] = useState('True');
  const [qCorrectText, setQCorrectText] = useState('');

  // Department creation state
  const [isAddingDept, setIsAddingDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptPasscode, setNewDeptPasscode] = useState('');

  // PDF report rendering print mode preview state
  const [isPrintingReport, setIsPrintingReport] = useState(false);

  // Search/Filters
  const [folderSearch, setFolderSearch] = useState('');
  const [testSearch, setTestSearch] = useState('');
  const [submissionSearch, setSubmissionSearch] = useState('');

  // Review & Manual score editor
  const [activeReviewAttempt, setActiveReviewAttempt] = useState<TestAttempt | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [adjustedScore, setAdjustedScore] = useState<number>(0);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginType === 'admin') {
      if (adminEmail.trim().toLowerCase() === 'altamash@hamsun.com' && adminPassword === 'Altamash1+') {
        setIsUnlocked(true);
        setIsSuperAdmin(true);
        setLoggedInDept('All');
        setSuperAdminViewDept('All');
        setLoginError('');
      } else {
        setLoginError('Invalid Super Admin credentials. Verify email and password.');
      }
    } else {
      // Look up in dynamic departments list
      const matchedDept = departments.find(d => d.passcode.toLowerCase() === passcode.toLowerCase().trim());
      if (matchedDept) {
        setIsUnlocked(true);
        setIsSuperAdmin(false);
        setLoggedInDept(matchedDept.name);
        setNewEmpDept(matchedDept.name); // lock new employees to this dept
        setNewTestCategory(matchedDept.name); // lock new tests to this category
        setLoginError('');
      } else {
        setLoginError('Invalid passcode. If this is a new department, please contact the Super Admin to register your teacher key.');
      }
    }
  };

  // Determine which department filter is actively applied
  const currentFilterDept = isSuperAdmin ? superAdminViewDept : loggedInDept;

  // Filter lists based on role and active department view
  const displayEmployees = employees.filter(emp => {
    if (currentFilterDept === 'All') return true;
    return emp.department.toLowerCase() === currentFilterDept.toLowerCase();
  });

  const displayTests = tests.filter(t => {
    if (currentFilterDept === 'All') return true;
    return t.category.toLowerCase() === currentFilterDept.toLowerCase() || t.category.toLowerCase() === 'general';
  });

  const displayAttempts = attempts.filter(att => {
    // find employee to verify department
    const emp = employees.find(e => e.id === att.employeeId);
    if (!emp) return currentFilterDept === 'All';
    if (currentFilterDept === 'All') return true;
    return emp.department.toLowerCase() === currentFilterDept.toLowerCase();
  });

  // Calculate stats based on display context
  const totalSubmissions = displayAttempts.length;
  const avgPerformance = totalSubmissions > 0
    ? Math.round(displayAttempts.reduce((sum, a) => sum + a.percentage, 0) / totalSubmissions)
    : 0;

  // calculate top performing students (top 3 overall averages) in this department
  const employeePerformers = displayEmployees.map(emp => {
    const empAttempts = attempts.filter(a => a.employeeId === emp.id);
    const average = empAttempts.length > 0
      ? Math.round(empAttempts.reduce((sum, a) => sum + a.percentage, 0) / empAttempts.length)
      : 0;
    return {
      ...emp,
      average,
      attemptsCount: empAttempts.length
    };
  })
  .filter(item => item.attemptsCount > 0) // only include those who attempted at least 1 test
  .sort((a, b) => b.average - a.average)
  .slice(0, 3); // top 3 positions

  // handle question creation draft
  const handleAddQuestionToDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;

    let correctAnswer: string | string[] = '';
    if (qType === 'single-choice') {
      correctAnswer = qCorrectSingle || qOptions[0];
    } else if (qType === 'multi-choice') {
      correctAnswer = qCorrectMulti.length > 0 ? qCorrectMulti : [qOptions[0]];
    } else if (qType === 'boolean') {
      correctAnswer = qCorrectBool;
    } else {
      correctAnswer = qCorrectText;
    }

    const questionToAdd: Question = {
      id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: qType,
      questionText: qText,
      options: (qType === 'single-choice' || qType === 'multi-choice') 
        ? qOptions.filter(o => o.trim() !== '') 
        : undefined,
      correctAnswer,
      points: Number(qPoints),
    };

    setNewQuestions([...newQuestions, questionToAdd]);
    
    // reset draft questions
    setQText('');
    setQPoints(10);
    setQOptions(['', '']);
    setQCorrectSingle('');
    setQCorrectMulti([]);
    setQCorrectText('');
  };

  // Save drafted test assessment
  const handleSaveTest = () => {
    if (!newTestTitle.trim() || newQuestions.length === 0) return;

    const test: Test = {
      id: `test_${Date.now()}`,
      title: newTestTitle,
      description: newTestDesc,
      category: newTestCategory,
      durationMinutes: Number(newTestDuration),
      isActive: true,
      createdAt: new Date().toISOString(),
      questions: newQuestions,
      customFields: newTestCustomFields
    };

    onAddTest(test);
    setIsCreatingTest(false);
    
    // reset test creation form
    setNewTestTitle('');
    setNewTestDesc('');
    setNewTestCategory(isSuperAdmin ? 'Engineering' : loggedInDept);
    setNewTestDuration(15);
    setNewQuestions([]);
    setNewTestCustomFields([
      { id: 'emp_code', label: 'Employee Code', placeholder: 'e.g., EMP-101', isMandatory: true }
    ]);
  };

  // Add Employee Folder
  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpEmail.trim()) return;

    const newEmp: Employee = {
      id: `emp_${Date.now()}`,
      name: newEmpName,
      email: newEmpEmail,
      department: newEmpDept,
      role: newEmpRole || 'Junior Staff Member',
      joinedDate: new Date().toISOString().split('T')[0]
    };

    onAddEmployee(newEmp);
    setIsAddingEmployee(false);
    
    setNewEmpName('');
    setNewEmpEmail('');
    setNewEmpRole('');
  };

  // Start Editing Employee
  const handleStartEditEmployee = (emp: Employee) => {
    setEditingEmployee(emp);
    setEditEmpName(emp.name);
    setEditEmpEmail(emp.email);
    setEditEmpDept(emp.department);
    setEditEmpRole(emp.role);
    setEditEmpCode(emp.employeeCode || '');
  };

  // Submit Edited Employee
  const handleUpdateEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee || !editEmpName.trim() || !editEmpEmail.trim()) return;

    const updated: Employee = {
      ...editingEmployee,
      name: editEmpName,
      email: editEmpEmail,
      department: editEmpDept,
      role: editEmpRole || 'Junior Staff Member',
      employeeCode: editEmpCode.trim() || undefined
    };

    onUpdateEmployee(updated);
    setEditingEmployee(null);
  };

  // Save manual graded exam records
  const handleSaveReviewGrading = () => {
    if (!activeReviewAttempt) return;
    onAddFeedback(activeReviewAttempt.id, reviewFeedback);
    // Submit the feedback/graded state and auto close
    setActiveReviewAttempt(null);
    setReviewFeedback('');
  };

  // If teacher has not signed in yet, render the security lock screen
  if (!isUnlocked) {
    return (
      <div id="teacher-login-gate" className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden text-xs">
        <div className="p-8 bg-slate-900 text-white text-center space-y-4">
          <div className="mx-auto p-4 bg-white/5 rounded-2xl inline-block border border-white/10">
            <HamsunLogo size="md" showText={false} light={true} />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight font-display">Hamsun Assessment Portal</h2>
            <p className="text-slate-400 text-[10px] mt-1">Authorized Access Gate & Folder Management</p>
          </div>
        </div>

        {/* Dynamic Login Mode Selector */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => { setLoginType('teacher'); setLoginError(''); }}
            className={`flex-1 py-3 text-center font-bold text-xs border-b-2 transition ${
              loginType === 'teacher' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔑 Teacher Passcode
          </button>
          <button
            type="button"
            onClick={() => { setLoginType('admin'); setLoginError(''); }}
            className={`flex-1 py-3 text-center font-bold text-xs border-b-2 transition ${
              loginType === 'admin' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🛡️ Super Admin Login
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {loginType === 'teacher' ? (
            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">Enter Department Key / Passcode</label>
              <input
                type="password"
                placeholder="e.g., housekeeping, teacher"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2.5 font-semibold text-slate-800 text-center text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
              <span className="text-[10px] text-slate-400 block mt-1 leading-normal">
                Each department has its own access key (e.g., <strong className="text-indigo-600">teacher</strong> for Engineering, <strong className="text-indigo-600">housekeeping</strong> for Housekeeping).
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Admin Email Address</label>
                <input
                  type="email"
                  placeholder="altamash@hamsun.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2.5 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Secret Admin Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2.5 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>
          )}

          {loginError && (
            <p className="text-rose-600 font-semibold text-[11px] text-center bg-rose-50 border border-rose-100 p-2 rounded-lg leading-normal">{loginError}</p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-lg transition font-bold text-xs shadow-lg shadow-indigo-600/10 cursor-pointer"
          >
            {loginType === 'teacher' ? 'Unlock Teacher Dashboard' : 'Authenticate Super Admin'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div id="teacher-command-center" className="space-y-8 text-xs">
      
      {/* Top Banner & Fast Actions Header */}
      <div id="teacher-hero-banner" className="bg-slate-900 text-white rounded-2xl p-6 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-56 h-56 bg-indigo-600/10 rounded-full blur-2xl"></div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <Unlock className="w-3 h-3" /> {isSuperAdmin ? 'Super Admin Mode' : 'Teacher Mode Active'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                🏢 {isSuperAdmin ? `Viewing: ${superAdminViewDept}` : `Dept: ${loggedInDept}`}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight font-display">Hamsun Competency Command</h1>
            <p className="text-slate-400 mt-0.5 text-[11px] max-w-lg">
              Draft specific tests, create employee files, grade answers manually, and evaluate the top performers.
            </p>

            {/* Super Admin view switcher dropdown */}
            {isSuperAdmin && (
              <div className="mt-3 flex items-center gap-2 bg-slate-800/60 p-1.5 rounded-xl border border-slate-700/50 inline-flex">
                <span className="text-[10px] text-slate-400 font-bold ml-1.5">Filter Portal View:</span>
                <select
                  value={superAdminViewDept}
                  onChange={(e) => {
                    setSuperAdminViewDept(e.target.value);
                    setNewEmpDept(e.target.value === 'All' ? 'Engineering' : e.target.value);
                    setNewTestCategory(e.target.value === 'All' ? 'Engineering' : e.target.value);
                  }}
                  className="bg-slate-900 text-slate-200 text-[11px] font-bold p-1 rounded-md border border-slate-700 focus:outline-none"
                >
                  <option value="All">All Departments</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setIsPrintingReport(true)}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              title="Download PDF report summary of all test performance folders"
            >
              <Printer className="w-4 h-4 text-white" /> Download PDF Report
            </button>
            <button
              onClick={() => setIsAddingEmployee(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-slate-300" /> New Employee Folder
            </button>
            <button
              onClick={() => setIsCreatingTest(true)}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Test
            </button>
          </div>
        </div>

        {/* Dynamic Context Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-800/60 text-slate-300">
          <div>
            <div className="text-slate-400 text-[10px]">Active Folders</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{displayEmployees.length} Employees</div>
          </div>
          <div>
            <div className="text-slate-400 text-[10px]">Published Modules</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{displayTests.length} Modules</div>
          </div>
          <div>
            <div className="text-slate-400 text-[10px]">Completed Submissions</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{totalSubmissions} attempts</div>
          </div>
          <div>
            <div className="text-slate-400 text-[10px]">Average Passing Rate</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{avgPerformance}% Accuracy</div>
          </div>
        </div>
      </div>

      {/* Dynamic Tab Navigation Row */}
      <div id="teacher-navigation" className="flex border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          📈 Performance & Top Performers
        </button>
        <button
          onClick={() => setActiveTab('folders')}
          className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
            activeTab === 'folders'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          📂 Employee Records (Folders)
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
            activeTab === 'tests'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          📝 Manage Tests (List Format)
        </button>
        <button
          onClick={() => setActiveTab('submissions')}
          className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
            activeTab === 'submissions'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          📋 Submissions Queue ({displayAttempts.length})
        </button>
        <button
          onClick={() => setActiveTab('supabase')}
          className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
            activeTab === 'supabase'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          ⚡ Supabase DB Sync
        </button>
        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab('departments')}
            className={`py-3 px-4 border-b-2 font-bold text-xs whitespace-nowrap cursor-pointer transition ${
              activeTab === 'departments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            🏢 Department Access Keys ({departments.length})
          </button>
        )}
      </div>

      {/* Supabase Missing Tables / Connection Alert */}
      {supabaseError && (
        <div id="supabase-sync-warning" className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-in slide-in-from-top duration-300 shadow-sm">
          <div className="flex gap-3 items-start">
            <span className="text-lg leading-none mt-0.5">⚠️</span>
            <div className="space-y-0.5">
              <h4 className="font-bold text-amber-900 text-xs">Supabase Connection Notice: Missing Database Tables</h4>
              <p className="text-[11px] text-amber-700 leading-normal max-w-2xl">
                The app successfully connected to your Supabase credentials, but failed to fetch records: <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-[10px] text-amber-800 font-bold">{supabaseError}</code>. This is because the database tables (employees, tests, attempts, departments) have not been created in your Supabase dashboard yet. 
                <strong className="block mt-1">💡 The portal is running on local sandbox mode (LocalStorage) safely until configured.</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('supabase')}
            className="bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] px-3.5 py-2 rounded-xl border border-amber-300 cursor-pointer transition shrink-0"
          >
            Setup Database Schema ⚡
          </button>
        </div>
      )}

      {/* TAB 1: PERFORMANCE ANALYTICS & TOP PERFORMERS */}
      {activeTab === 'analytics' && (
        <div id="teacher-tab-analytics" className="space-y-6">
          
          {/* Top 3 Performers Leaderboard podium widget */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-800">Top Performers Leaderboard</h3>
                <p className="text-[10px] text-slate-500">The top three highest-scoring junior employees across all submitted test folder files.</p>
              </div>
            </div>

            {employeePerformers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {employeePerformers.map((performer, index) => {
                  const placeColors = [
                    { bg: 'from-amber-50 to-amber-100/50', border: 'border-amber-200', text: 'text-amber-800', medal: '🥇 1st place' },
                    { bg: 'from-slate-50 to-slate-100', border: 'border-slate-200', text: 'text-slate-800', medal: '🥈 2nd place' },
                    { bg: 'from-orange-50 to-orange-100/50', border: 'border-orange-200', text: 'text-orange-800', medal: '🥉 3rd place' }
                  ];
                  const scheme = placeColors[index] || placeColors[2];

                  return (
                    <div 
                      key={performer.id} 
                      className={`bg-gradient-to-br ${scheme.bg} ${scheme.border} border-2 rounded-xl p-4 flex items-center justify-between relative overflow-hidden shadow-sm`}
                    >
                      <div className="space-y-1 z-10">
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${scheme.text} px-2 py-0.5 bg-white/80 rounded-full border`}>
                          {scheme.medal}
                        </span>
                        <h4 className="font-bold text-slate-900 text-xs pt-1.5">{performer.name}</h4>
                        <p className="text-slate-500 text-[10px]">{performer.role}</p>
                        <p className="text-[10px] font-semibold text-slate-600 pt-0.5">{performer.department}</p>
                      </div>

                      <div className="text-right z-10 shrink-0">
                        <div className="text-[10px] text-slate-400">Total Avg</div>
                        <div className="text-xl font-bold text-slate-800 font-mono leading-none mt-0.5">
                          {performer.average}%
                        </div>
                        <span className="text-[9px] text-slate-400 font-medium">{performer.attemptsCount} exams done</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center text-slate-400 bg-slate-50 border border-slate-100 rounded-xl">
                No exam attempts have been submitted yet. The leaderboard will automatically populate when employees submit responses.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick overview widget of tests averages */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <h3 className="font-bold text-slate-800">Assessed Metrics Dashboard</h3>
                <p className="text-[10px] text-slate-500">Overview performance list of all completed attempt records.</p>
              </div>

              <div className="space-y-2.5">
                {attempts.slice(0, 5).map(att => (
                  <div key={att.id} className="p-3 bg-slate-50 hover:bg-slate-100/70 border border-slate-100 rounded-xl flex items-center justify-between transition">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-800">{att.employeeName}</div>
                      <div className="text-slate-500 text-[10px]">{att.testTitle}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-800">{att.score} / {att.totalPoints}</div>
                      <span className={`text-[10px] font-bold ${
                        att.percentage >= 80 ? 'text-emerald-600' :
                        att.percentage >= 60 ? 'text-amber-600' : 'text-rose-600'
                      }`}>{att.percentage}%</span>
                    </div>
                  </div>
                ))}

                {attempts.length === 0 && (
                  <div className="py-8 text-center text-slate-400">
                    No completions file found on disk.
                  </div>
                )}
              </div>
            </div>

            {/* Quick guide card */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl border border-slate-800 shadow-sm p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-indigo-300">Curriculum Instructions</span>
                <h3 className="font-bold text-sm text-slate-100">Managing Test Links</h3>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Under the **Manage Tests** tab, you will find active examinations in a dense list format. Use the "Share Preview Link" option to copy and distribute form access links to employees.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Employees select their record folders dynamically on arrival. Completed scoring metrics are logged directly into their customized physical employee directory folders.
                </p>
              </div>

              <div className="p-3 bg-indigo-900/40 rounded-xl border border-indigo-700/30">
                <p className="text-[10px] text-indigo-200">
                  💡 Double-submissions are automatically disabled as already examined names get filtered out of the selection dropdown on the form.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: EMPLOYEE RECORDS (MANILA FOLDERS) */}
      {activeTab === 'folders' && (
        <div id="teacher-tab-folders" className="space-y-6">
          
          {/* Header filter */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-800">Employee Manila Folder Database</h3>
              <p className="text-[10px] text-slate-500">Every junior employee has a secure system directory folder tracking all their tests, marks, and growth charts.</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search folder database..."
                value={folderSearch}
                onChange={(e) => setFolderSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Folder View Grid */}
          {!selectedFolderId ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {displayEmployees
                .filter(emp => emp.name.toLowerCase().includes(folderSearch.toLowerCase()) || emp.role.toLowerCase().includes(folderSearch.toLowerCase()))
                .map(emp => {
                  const empAttempts = attempts.filter(a => a.employeeId === emp.id);
                  const average = empAttempts.length > 0
                    ? Math.round(empAttempts.reduce((sum, a) => sum + a.percentage, 0) / empAttempts.length)
                    : null;

                  return (
                    <button
                      key={emp.id}
                      onClick={() => setSelectedFolderId(emp.id)}
                      className="group bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md p-4 transition text-left cursor-pointer space-y-4 flex flex-col justify-between relative"
                    >
                      {/* Folder Manila Shape Styling */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2 text-amber-500 group-hover:text-amber-600 transition">
                            <Folder className="w-8 h-8 fill-amber-100 group-hover:scale-105 transition" />
                            <span className="font-mono text-[9px] text-slate-400 uppercase tracking-widest bg-slate-50 px-1.5 py-0.5 rounded border">
                              Folder Archive
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartEditEmployee(emp);
                              }}
                              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                              title="Edit Employee Folder"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`Are you sure you want to delete the employee folder for ${emp.name}? This will remove their record folder completely.`)) {
                                  onDeleteEmployee(emp.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              title="Delete Employee Folder"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition text-xs truncate">
                            {emp.name}
                          </h4>
                          <p className="text-slate-500 text-[10px] line-clamp-1 mt-0.5">{emp.role}</p>
                          <span className="inline-block mt-1 text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                            🏢 {emp.department}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 flex justify-between items-center mt-2">
                        <span className="text-[9px] text-slate-400 font-semibold">{empAttempts.length} Records</span>
                        {average !== null ? (
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                            Avg: {average}%
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">
                            No entries
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              {displayEmployees.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  No employee directory folders have been configured yet. Use the header "New Employee Folder" to set up files.
                </div>
              )}
            </div>
          ) : (
            /* Open Folder Detail View */
            (() => {
              const activeEmpObj = employees.find(e => e.id === selectedFolderId);
              if (!activeEmpObj) return null;

              const folderAttempts = attempts.filter(a => a.employeeId === selectedFolderId);
              const folderAverage = folderAttempts.length > 0
                ? Math.round(folderAttempts.reduce((sum, a) => sum + a.percentage, 0) / folderAttempts.length)
                : null;

              // Chart progress timeline data for this individual student
              const chartData = [...folderAttempts]
                .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
                .map(att => ({
                  date: new Date(att.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  'Grade Accuracy (%)': att.percentage,
                  module: att.testTitle
                }));

              return (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 space-y-6">
                  
                  {/* Folder Detail Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setSelectedFolderId(null)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer font-bold"
                      >
                        ← Back to Archives
                      </button>
                      <div className="w-px h-6 bg-slate-200"></div>
                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-6 h-6 text-amber-500 fill-amber-100" />
                        <div>
                          <h2 className="text-base font-bold text-slate-900">{activeEmpObj.name}</h2>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            ACTIVE INDIVIDUAL FILE ARCHIVE
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex gap-3 text-[10px] font-bold text-slate-500 bg-slate-50 p-2 rounded-xl border">
                        <span>Dept: <strong className="text-slate-800">{activeEmpObj.department}</strong></span>
                        <span>•</span>
                        <span>Joined: <strong className="text-slate-800">{activeEmpObj.joinedDate}</strong></span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartEditEmployee(activeEmpObj)}
                        className="flex items-center gap-1 bg-slate-100 text-slate-700 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border border-slate-200 transition cursor-pointer"
                        title="Edit Employee Folder details"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Info
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete the employee folder for ${activeEmpObj.name}? This will remove their record folder completely.`)) {
                            onDeleteEmployee(activeEmpObj.id);
                            setSelectedFolderId(null);
                          }
                        }}
                        className="flex items-center gap-1 bg-rose-50 text-rose-600 hover:bg-rose-100 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border border-rose-200 transition cursor-pointer"
                        title="Delete Employee Folder"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Folder
                      </button>
                    </div>
                  </div>

                  {/* Open folder contents split layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Progression Performance Chart */}
                    <div className="lg:col-span-2 space-y-4">
                      <div>
                        <h3 className="font-bold text-slate-800">Academic Progress Timeline</h3>
                        <p className="text-[10px] text-slate-500">Visualization of employee assessment marks over consecutive test submissions.</p>
                      </div>

                      {chartData.length > 0 ? (
                        <div className="h-56 bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} stroke="#cbd5e1" />
                              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} stroke="#cbd5e1" />
                              <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                              <Line 
                                type="monotone" 
                                dataKey="Grade Accuracy (%)" 
                                stroke="#4f46e5" 
                                strokeWidth={2.5} 
                                dot={{ fill: '#4f46e5', r: 4 }} 
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="h-44 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          <Activity className="w-8 h-8 stroke-1 mb-2 text-slate-300" />
                          <span>No submissions registered to construct progress line graphs.</span>
                        </div>
                      )}
                    </div>

                    {/* Folder file summary info */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3.5 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-800 uppercase tracking-widest text-[9px]">File Summary</h4>
                        <div className="space-y-2 text-slate-600">
                          <div className="flex justify-between">
                            <span>Title / Position:</span>
                            <strong className="text-slate-800">{activeEmpObj.role}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Email Address:</span>
                            <strong className="text-slate-800">{activeEmpObj.email}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Exams Taken:</span>
                            <strong className="text-slate-800">{folderAttempts.length} Module(s)</strong>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 text-center">
                        <div className="text-[9px] text-slate-400">Folder Average Metric</div>
                        <div className="text-2xl font-black text-slate-800 mt-1 font-mono">
                          {folderAverage !== null ? `${folderAverage}%` : 'N/A'}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* List of attempts in Folder with direct review grade actions */}
                  <div className="space-y-3">
                    <h3 className="font-bold text-slate-800">Exam Submission Documents ({folderAttempts.length})</h3>
                    <div className="divide-y divide-slate-150 border border-slate-150 rounded-xl overflow-hidden bg-white">
                      {folderAttempts.length > 0 ? (
                        folderAttempts.map(att => (
                          <div key={att.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-slate-50/40 transition">
                            <div className="space-y-1">
                              <h4 className="font-bold text-slate-800 text-xs">{att.testTitle}</h4>
                              <p className="text-[10px] text-slate-400">Submitted on {new Date(att.completedAt).toLocaleString()}</p>
                              
                              {/* Custom Fields Answers Render */}
                              {att.customFieldAnswers && Object.keys(att.customFieldAnswers).length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  {Object.entries(att.customFieldAnswers).map(([fid, fval]) => (
                                    <span key={fid} className="inline-flex items-center px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded text-[9px] font-medium">
                                      {fid === 'emp_code' ? 'Code' : fid.replace('field_', '')}: <strong className="text-slate-800 ml-1">{fval}</strong>
                                    </span>
                                  ))}
                                </div>
                              )}

                              {att.managerFeedback && (
                                <p className="text-[10px] text-slate-600 bg-indigo-50/50 p-2 rounded border border-indigo-100/50 italic mt-2">
                                  <strong>Report Feedback:</strong> "{att.managerFeedback}"
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-3.5 self-end sm:self-auto">
                              <div className="text-right">
                                <div className="font-mono font-bold text-slate-800">{att.score} / {att.totalPoints} Marks</div>
                                <span className={`text-[10px] font-bold ${
                                  att.percentage >= 80 ? 'text-emerald-600' :
                                  att.percentage >= 60 ? 'text-amber-600' : 'text-rose-600'
                                }`}>{att.percentage}% Score</span>
                              </div>

                              <button
                                onClick={() => {
                                  setActiveReviewAttempt(att);
                                  setReviewFeedback(att.managerFeedback || '');
                                  setAdjustedScore(att.score);
                                }}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition text-[11px] cursor-pointer"
                              >
                                Edit Marks & Reports
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-center text-slate-400">
                          This folder is currently empty. Provide exam form links to {activeEmpObj.name} to start logging.
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              );
            })()
          )}

        </div>
      )}

      {/* TAB 3: MANAGE TESTS (LIST FORMAT) */}
      {activeTab === 'tests' && (
        <div id="teacher-tab-tests" className="space-y-4">
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-800">Test Curriculum Management</h3>
              <p className="text-[10px] text-slate-500">Draft tests, configure active status, and copy student examination links.</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search test list..."
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Table List Format of tests */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <th className="p-4">Topic / Category</th>
                    <th className="p-4">Test Title</th>
                    <th className="p-4">Specs</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Attempts Recorded</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {displayTests
                    .filter(t => t.title.toLowerCase().includes(testSearch.toLowerCase()) || t.category.toLowerCase().includes(testSearch.toLowerCase()))
                    .map(test => {
                      const testAttemptsCount = displayAttempts.filter(a => a.testId === test.id).length;
                      return (
                        <tr key={test.id} className="hover:bg-slate-50/40 transition">
                          <td className="p-4">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded text-[10px] font-bold">
                              {test.category}
                            </span>
                          </td>
                          <td className="p-4 max-w-xs font-semibold text-slate-800">
                            <div>{test.title}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{test.description}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold">{test.questions.length} questions</div>
                            <div className="text-[10px] text-slate-400">{test.durationMinutes} minutes limit</div>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => onUpdateTestStatus(test.id, !test.isActive)}
                              className="focus:outline-none cursor-pointer"
                            >
                              {test.isActive ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 rounded font-bold">
                                  ● Active / Accepting
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-100 px-2 py-0.5 border border-slate-200 rounded">
                                  ○ Draft Off
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-500">
                            {testAttemptsCount} files
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => onOpenTestForm(test.id)}
                              disabled={!test.isActive}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-30 text-indigo-600 font-bold rounded-lg transition cursor-pointer"
                            >
                              Open Exam Form Link
                            </button>
                            <button
                              onClick={() => onDeleteTest(test.id)}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  {tests.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No tests recorded in list format yet. Create one above!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: GENERAL SUBMISSIONS QUEUE */}
      {activeTab === 'submissions' && (
        <div id="teacher-tab-submissions" className="space-y-4">
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-800">Review & Manual Grading Queue</h3>
              <p className="text-[10px] text-slate-500">Review detailed answer text documents, adjust scores, and write final reports.</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search submissions by student..."
                value={submissionSearch}
                onChange={(e) => setSubmissionSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <th className="p-4">Submitter</th>
                    <th className="p-4">Test Name</th>
                    <th className="p-4">Marks / Grade</th>
                    <th className="p-4">Completed Date</th>
                    <th className="p-4 text-right">Grade Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {displayAttempts
                    .filter(a => a.employeeName.toLowerCase().includes(submissionSearch.toLowerCase()) || a.testTitle.toLowerCase().includes(submissionSearch.toLowerCase()))
                    .map(att => (
                      <tr key={att.id} className="hover:bg-slate-50/30 transition">
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">{att.employeeName}</div>
                        </td>
                        <td className="p-4 max-w-xs truncate font-medium">
                          {att.testTitle}
                        </td>
                        <td className="p-4">
                          <div className="font-mono font-bold text-slate-800">{att.score} / {att.totalPoints} pts</div>
                          <span className={`text-[10px] font-bold ${
                            att.percentage >= 80 ? 'text-emerald-600' :
                            att.percentage >= 60 ? 'text-amber-600' : 'text-rose-600'
                          }`}>{att.percentage}%</span>
                        </td>
                        <td className="p-4 text-slate-400">
                          {new Date(att.completedAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              setActiveReviewAttempt(att);
                              setReviewFeedback(att.managerFeedback || '');
                              setAdjustedScore(att.score);
                            }}
                            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition cursor-pointer"
                          >
                            Review & Edit Grade
                          </button>
                        </td>
                      </tr>
                    ))}
                  {displayAttempts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No submissions recorded in history database yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}


      {/* TAB 5: DEPARTMENT MANAGEMENT (SUPER ADMIN ONLY) */}
      {activeTab === 'departments' && isSuperAdmin && (
        <div id="teacher-tab-departments" className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Department Access Keys & Security Keys</h3>
              <p className="text-[10px] text-slate-500">Create new departments and set up separate access passcodes for teachers.</p>
            </div>
            <button
              onClick={() => setIsAddingDept(true)}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-3.5 rounded-xl cursor-pointer shadow-lg shadow-indigo-600/15"
            >
              <PlusCircle className="w-4 h-4" /> Register New Department
            </button>
          </div>

          {/* Inline Add Department form panel */}
          {isAddingDept && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newDeptName.trim() || !newDeptPasscode.trim()) return;
                onAddDepartment(newDeptName.trim(), newDeptPasscode.trim().toLowerCase());
                setNewDeptName('');
                setNewDeptPasscode('');
                setIsAddingDept(false);
              }}
              className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4 animate-in slide-in-from-top duration-200"
            >
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <h4 className="font-bold text-slate-800 text-xs">Register Department Credentials</h4>
                <button
                  type="button"
                  onClick={() => setIsAddingDept(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block text-[11px]">Department Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Housekeeping, Front Office"
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-xs font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block text-[11px]">Teacher Access Key (Passcode)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., housekeeping, frontoffice"
                    value={newDeptPasscode}
                    onChange={(e) => setNewDeptPasscode(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-xs font-mono font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingDept(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer text-xs shadow-lg shadow-indigo-600/10"
                >
                  Save Access Key
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <th className="p-4">Department Name</th>
                    <th className="p-4">Teacher Access Key (Passcode)</th>
                    <th className="p-4">Employees Enrolled</th>
                    <th className="p-4">Tests Published</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {departments.map((dept) => {
                    const deptEmpCount = employees.filter(e => e.department.toLowerCase() === dept.name.toLowerCase()).length;
                    const deptTestsCount = tests.filter(t => t.category.toLowerCase() === dept.name.toLowerCase()).length;
                    return (
                      <tr key={dept.id} className="hover:bg-slate-50/30 transition">
                        <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                          <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg font-normal">🏢</span>
                          {dept.name}
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded font-bold font-mono text-indigo-700 text-[10px]">
                            <Key className="w-3 h-3" /> {dept.passcode}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 font-semibold">
                          {deptEmpCount} employees enrolled
                        </td>
                        <td className="p-4 text-slate-600 font-semibold">
                          {deptTestsCount} modules active
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              if (dept.passcode === 'teacher') {
                                alert('Default teacher department key cannot be removed for security.');
                                return;
                              }
                              if (confirm(`Are you sure you want to delete department access for ${dept.name}?`)) {
                                onDeleteDepartment(dept.id);
                              }
                            }}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Delete Department Access Key"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SUPABASE DATABASE SYNCHRONIZATION SETUP */}
      {activeTab === 'supabase' && (
        <div id="teacher-tab-supabase" className="space-y-6 animate-in fade-in duration-200">
          
          {/* Main Status Hero Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-16 -mr-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl"></div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      supabaseActive 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${supabaseActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
                      {supabaseActive ? 'Supabase Live Connected' : 'Local Sandbox Mode (LocalStorage)'}
                    </span>
                    {supabaseLoading && (
                      <span className="text-[10px] text-slate-400 animate-pulse">Synchronizing...</span>
                    )}
                  </div>
                  <h3 className="font-bold text-xl tracking-tight font-display">Vercel & Supabase Cloud Deployment Config</h3>
                  <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
                    Hamsun Assessment Portal is built to connect seamlessly with your private **Supabase Cloud Database** for persistent records storage, ignoring local browser caches.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sync Status</span>
                <div className="text-sm font-bold mt-1 text-slate-800">
                  {supabaseActive ? '🟢 Live Active' : '🟡 Offline Fallback'}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Employees Enrolled</span>
                <div className="text-sm font-bold mt-1 text-indigo-600">
                  🏢 {employees.length} Records
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Exam Modules Active</span>
                <div className="text-sm font-bold mt-1 text-indigo-600">
                  📝 {tests.length} Modules
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attempts Tracked</span>
                <div className="text-sm font-bold mt-1 text-indigo-600">
                  🎓 {attempts.length} Submissions
                </div>
              </div>
            </div>
          </div>

          {/* Setup Instructions and SQL Migration */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Steps panel */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">3-Step Integration Guide</h3>
                <p className="text-[10px] text-slate-500">How to establish your live production database connection on Vercel or locally.</p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xs">1</div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs leading-none font-display">Create a Supabase Project</h4>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Sign up for free at supabase.com and provision a new PostgreSQL project.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xs">2</div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs leading-none font-display">Execute SQL Schema</h4>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Copy the generated script on the right side, open your **SQL Editor** tab in the Supabase Dashboard, paste it, and click **Run**.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs">3</div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-indigo-700 text-xs leading-none font-display">Configure Env Variables</h4>
                    <p className="text-[10px] text-slate-600 leading-normal font-medium">
                      In Vercel or your local environment config, add these two exact environment variables:
                    </p>
                    <div className="bg-slate-50 border p-2 rounded-lg space-y-1 mt-1 font-mono text-[9px] text-slate-700 break-all select-all">
                      <div>VITE_SUPABASE_URL="your-project-url"</div>
                      <div>VITE_SUPABASE_ANON_KEY="your-anon-key"</div>
                    </div>
                  </div>
                </div>
              </div>

              {supabaseError && (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-rose-800 space-y-1">
                  <h4 className="font-bold text-xs">⚠️ Connection Error Detected</h4>
                  <p className="text-[10px] leading-normal">{supabaseError}</p>
                </div>
              )}
            </div>

            {/* SQL Migration Code Block panel */}
            <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 text-white space-y-4 relative flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-indigo-300 text-sm">PostgreSQL SQL Migration Schema</h3>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(SUPABASE_SQL_MIGRATION);
                      alert('SQL Migration schema copied to clipboard! Paste it directly into the Supabase SQL Editor.');
                    }}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold py-1 px-3 rounded-lg cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Copy SQL Schema
                  </button>
                </div>
                <p className="text-slate-400 text-[10px]">
                  Execute this to create the 4 required tables with RLS bypass policies enabled for public client queries.
                </p>
              </div>

              <pre className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 font-mono text-[9px] text-slate-300 overflow-x-auto max-h-72 select-all whitespace-pre">
                {SUPABASE_SQL_MIGRATION}
              </pre>
            </div>
          </div>
        </div>
      )}


      {/* PRINTABLE PDF REPORT VIEW OVERLAY */}
      {isPrintingReport && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto p-8 text-black font-sans leading-normal">
          {/* Non-printable action floating panel */}
          <div className="mb-6 bg-slate-100 border border-slate-200 p-4 rounded-xl flex justify-between items-center print:hidden max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">🖨️</span>
              <div>
                <h4 className="font-bold text-slate-800 text-xs">Printable PDF Assessment Report Preview</h4>
                <p className="text-[10px] text-slate-500">Perfect layout structured for printing or saving to PDF.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer text-xs"
              >
                <Printer className="w-4 h-4" /> Trigger System Print / Save PDF
              </button>
              <button
                onClick={() => setIsPrintingReport(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-semibold cursor-pointer text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>

          {/* Actual Report Document Container */}
          <div className="max-w-4xl mx-auto space-y-8 bg-white p-6 md:p-12 border border-slate-200 rounded-xl shadow-sm print:border-0 print:shadow-none print:p-0">
            {/* Report Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6">
              <div className="space-y-1">
                <HamsunLogo size="md" showText={false} />
                <h2 className="text-xl font-extrabold tracking-tight uppercase mt-2">HAMSUN ASSESSMENT PORTAL</h2>
                <p className="text-xs text-slate-500 tracking-wider uppercase font-bold">Official Employee Competency & Training Logs</p>
              </div>
              <div className="text-right text-xs text-slate-500 space-y-1">
                <div><strong>Document Code:</strong> HAMSUN-TR-2026</div>
                <div><strong>Department:</strong> {currentFilterDept === 'All' ? 'Global/All Departments' : currentFilterDept}</div>
                <div><strong>Export Date:</strong> {new Date().toLocaleDateString()}</div>
              </div>
            </div>

            {/* Document Statistics Overview Card */}
            <div className="grid grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 font-bold uppercase text-[9px]">Registered Folders</span>
                <div className="text-base font-bold text-slate-900 mt-1">{displayEmployees.length}</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[9px]">Assessments Published</span>
                <div className="text-base font-bold text-slate-900 mt-1">{displayTests.length}</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[9px]">Completed Exams</span>
                <div className="text-base font-bold text-slate-900 mt-1">{displayAttempts.length}</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[9px]">Average Pass Rate</span>
                <div className="text-base font-bold text-slate-900 mt-1">{avgPerformance}% Accuracy</div>
              </div>
            </div>

            {/* Top Performers Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">🏆 Top Performers Leaderboard</h3>
              {employeePerformers.length > 0 ? (
                <div className="grid grid-cols-3 gap-4">
                  {employeePerformers.map((perf, idx) => (
                    <div key={perf.id} className="border border-slate-200 p-3 rounded-lg text-xs flex flex-col justify-between">
                      <div>
                        <div className="font-extrabold text-slate-800">
                          Rank #{idx + 1}
                        </div>
                        <div className="font-semibold text-slate-900 mt-1">{perf.name}</div>
                        <div className="text-[10px] text-slate-500">{perf.role}</div>
                      </div>
                      <div className="mt-2 text-right">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded font-extrabold font-mono">{perf.average}% Average</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic text-[11px]">No attempt record submissions present to calculate performance.</p>
              )}
            </div>

            {/* Comprehensive Submissions Records Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">📋 Comprehensive Submissions Register</h3>
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-slate-500 font-bold">
                    <th className="py-2">Employee Name</th>
                    <th className="py-2">Department</th>
                    <th className="py-2">Assessment Title</th>
                    <th className="py-2">Score / Points</th>
                    <th className="py-2">Accuracy</th>
                    <th className="py-2 text-right">Completed Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {displayAttempts.map((att) => {
                    const empObj = employees.find(e => e.id === att.employeeId);
                    return (
                      <tr key={att.id} className="text-slate-800">
                        <td className="py-2 font-bold">{att.employeeName}</td>
                        <td className="py-2">{empObj?.department || 'N/A'}</td>
                        <td className="py-2">{att.testTitle}</td>
                        <td className="py-2 font-mono font-semibold">{att.score} / {att.totalPoints} pts</td>
                        <td className="py-2 font-bold text-indigo-700">{att.percentage}%</td>
                        <td className="py-2 text-right text-slate-500">{new Date(att.completedAt).toLocaleDateString()}</td>
                      </tr>
                    );
                  })}
                  {displayAttempts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 italic">No attempts found for this department context.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Sign-off Authorizations */}
            <div className="pt-12 grid grid-cols-2 gap-12 text-xs">
              <div className="border-t border-slate-400 pt-3 text-center space-y-1">
                <div className="font-bold uppercase text-slate-800">ALTAMASH CO-SIGNATORY</div>
                <div className="text-[10px] text-slate-400">HAMSUN SUPER ADMIN OFFICER</div>
              </div>
              <div className="border-t border-slate-400 pt-3 text-center space-y-1">
                <div className="font-bold uppercase text-slate-800">AUTHORIZED INSTRUCTOR SIGNATURE</div>
                <div className="text-[10px] text-slate-400">DATE: _____________________</div>
              </div>
            </div>

            {/* Printed Info Footer */}
            <div className="text-center text-[9px] text-slate-400 pt-8 border-t border-slate-100">
              Hamsun Assesment Portal © 2026. Confidential Academic Documentation.
            </div>
          </div>
        </div>
      )}


      {/* MODAL 1: CREATE ASSESSMENT MODULE */}
      {isCreatingTest && (
        <div id="modal-create" className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Create Customized Assessment</h3>
                <p className="text-[10px] text-slate-500">Draft your questions in multiple formats (Single, Multi, Boolean, Text).</p>
              </div>
              <button onClick={() => setIsCreatingTest(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-1">
                  <label className="font-bold text-slate-700">Test Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Senior Systems Optimization"
                    value={newTestTitle}
                    onChange={(e) => setNewTestTitle(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 focus:outline-none focus:border-indigo-500 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category *</label>
                  {isSuperAdmin ? (
                    <select
                      value={newTestCategory}
                      onChange={(e) => setNewTestCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 focus:outline-none focus:border-indigo-500 text-xs font-semibold text-slate-800"
                    >
                      <option value="General">General (All)</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="p-2 border border-slate-200 rounded-lg bg-slate-100 font-bold text-indigo-700 select-none">
                      🏢 {loggedInDept}
                    </div>
                  )}
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="font-bold text-slate-700">Test Context / Directions</label>
                  <input
                    type="text"
                    placeholder="Brief description or guidelines..."
                    value={newTestDesc}
                    onChange={(e) => setNewTestDesc(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Time Limit (Mins)</label>
                  <input
                    type="number"
                    min="1"
                    value={newTestDuration}
                    onChange={(e) => setNewTestDuration(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 focus:outline-none focus:border-indigo-500 text-xs font-semibold"
                  />
                </div>
              </div>

              {/* 🛠️ Custom Identity Fields Configuration */}
              <div className="border border-slate-200 rounded-xl p-4 bg-indigo-50/40 space-y-3">
                <div>
                  <h4 className="font-bold text-indigo-900 text-[11px] flex items-center gap-1">
                    📋 Custom Student Entry Fields (Dynamic Link Config)
                  </h4>
                  <p className="text-[10px] text-indigo-700/80 mt-0.5">Define what information students must provide before taking this exam.</p>
                </div>

                {/* Display active fields */}
                <div className="space-y-2">
                  {newTestCustomFields.map((field) => (
                    <div key={field.id} className="bg-white border border-slate-200 rounded-lg p-2.5 flex justify-between items-center text-[11px] shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-indigo-50 text-indigo-600 rounded text-[9px] font-bold">FIELD</span>
                        <span className="font-semibold text-slate-800">{field.label}</span>
                        {field.isMandatory && (
                          <span className="px-1.5 py-0.5 bg-rose-50 border border-rose-100 rounded text-[9px] text-rose-600 font-bold">
                            Mandatory *
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setNewTestCustomFields(newTestCustomFields.map(f => f.id === field.id ? { ...f, isMandatory: !f.isMandatory } : f));
                          }}
                          className="px-2 py-1 hover:bg-slate-100 rounded text-slate-500 text-[10px] transition cursor-pointer"
                        >
                          Toggle Mandatory
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (field.id === 'emp_code') {
                              alert('Employee Code field is highly recommended as a default key.');
                            }
                            setNewTestCustomFields(newTestCustomFields.filter(f => f.id !== field.id));
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Create dynamic field form helper */}
                <div className="flex gap-2 bg-white/60 p-2 rounded-lg border border-slate-200/50">
                  <input
                    type="text"
                    placeholder="Add custom field, e.g., Shift Code, Phone..."
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs"
                  />
                  <label className="flex items-center gap-1.5 px-2 text-slate-600 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                      className="rounded text-indigo-600"
                    />
                    Mandatory
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFieldLabel.trim()) return;
                      const fieldId = `field_${Date.now()}`;
                      setNewTestCustomFields([
                        ...newTestCustomFields,
                        {
                          id: fieldId,
                          label: newFieldLabel.trim(),
                          placeholder: `Please provide ${newFieldLabel.toLowerCase()}...`,
                          isMandatory: newFieldRequired
                        }
                      ]);
                      setNewFieldLabel('');
                      setNewFieldRequired(false);
                    }}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-[11px] cursor-pointer shrink-0"
                  >
                    Add Field
                  </button>
                </div>
              </div>

              {/* Draft Question list */}
              <div className="border-t border-slate-100 pt-3">
                <h4 className="font-bold text-slate-800 mb-2">Drafted Questions ({newQuestions.length})</h4>
                {newQuestions.length > 0 ? (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {newQuestions.map((q, i) => (
                      <div key={q.id} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center text-[11px]">
                        <div>
                          <strong className="text-indigo-600 uppercase text-[9px] mr-2">[{q.type}]</strong>
                          <span>{i + 1}. {q.questionText}</span>
                          <span className="text-slate-400 font-mono ml-2">({q.points} pts)</span>
                        </div>
                        <button
                          onClick={() => setNewQuestions(newQuestions.filter((_, idx) => idx !== i))}
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-400 bg-slate-50 p-3 rounded-lg border border-dashed border-slate-200 text-center">
                    No questions created. Setup draft questions below to complete.
                  </p>
                )}
              </div>

              {/* Creator Form */}
              <form onSubmit={handleAddQuestionToDraft} className="border-t border-slate-100 pt-4 space-y-3 bg-slate-50/50 p-3 rounded-xl border">
                <h4 className="font-bold text-slate-800">Add New Question Draft</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-slate-600">Question Text</label>
                    <input
                      type="text"
                      placeholder="Input the exact assessment query question..."
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Marks / Weight</label>
                    <input
                      type="number"
                      min="1"
                      value={qPoints}
                      onChange={(e) => setQPoints(Number(e.target.value))}
                      className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Response Type</label>
                    <select
                      value={qType}
                      onChange={(e) => setQType(e.target.value as QuestionType)}
                      className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                    >
                      <option value="single-choice">Single Choice (Radio)</option>
                      <option value="multi-choice">Multiple Choice (Checkboxes)</option>
                      <option value="boolean">Boolean (True / False)</option>
                      <option value="text">Subjective Text (Essay Prompt)</option>
                    </select>
                  </div>

                  {/* Options Input conditional on Single/Multi */}
                  {(qType === 'single-choice' || qType === 'multi-choice') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Options (Comma separated List)</label>
                      <input
                        type="text"
                        placeholder="Option A, Option B, Option C"
                        onChange={(e) => setQOptions(e.target.value.split(',').map(s => s.trim()))}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Set exact correct keys */}
                <div className="pt-2 border-t border-slate-100">
                  {qType === 'single-choice' && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Specify Correct Answer Key Option</label>
                      <input
                        type="text"
                        placeholder="Must match one of the comma separated options exactly"
                        value={qCorrectSingle}
                        onChange={(e) => setQCorrectSingle(e.target.value)}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                      />
                    </div>
                  )}

                  {qType === 'multi-choice' && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Specify Correct Answer Keys (Comma separated)</label>
                      <input
                        type="text"
                        placeholder="Option A, Option B"
                        onChange={(e) => setQCorrectMulti(e.target.value.split(',').map(s => s.trim()))}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                      />
                    </div>
                  )}

                  {qType === 'boolean' && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Select Correct Boolean Boolean State</label>
                      <select
                        value={qCorrectBool}
                        onChange={(e) => setQCorrectBool(e.target.value)}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                      >
                        <option value="True">True</option>
                        <option value="False">False</option>
                      </select>
                    </div>
                  )}

                  {qType === 'text' && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Standard Answer Reference (For comparison)</label>
                      <input
                        type="text"
                        placeholder="Enter reference response for comparison..."
                        value={qCorrectText}
                        onChange={(e) => setQCorrectText(e.target.value)}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 px-4 rounded-lg transition text-[11px] cursor-pointer"
                  >
                    + Add Question to Draft
                  </button>
                </div>
              </form>
            </div>

            <div className="p-5 border-t border-slate-100 flex justify-end gap-2.5">
              <button onClick={() => setIsCreatingTest(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer">
                Cancel
              </button>
              <button
                onClick={handleSaveTest}
                disabled={newQuestions.length === 0}
                className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-lg transition shadow cursor-pointer"
              >
                Publish Test assessment
              </button>
            </div>

          </div>
        </div>
      )}


      {/* MODAL 2: ADD NEW EMPLOYEE FOLDER */}
      {isAddingEmployee && (
        <div id="modal-employee" className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold">Add Employee Directory Folder</h3>
                <p className="text-[10px] text-slate-400">Initialize a directory catalog for a new member.</p>
              </div>
              <button onClick={() => setIsAddingEmployee(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Khalid Al-Mansoor"
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Official Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g., khalid@company.com"
                  value={newEmpEmail}
                  onChange={(e) => setNewEmpEmail(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block text-[11px]">Department</label>
                  <select
                    value={newEmpDept}
                    onChange={(e) => setNewEmpDept(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none text-xs font-semibold text-slate-800"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Specific Role / Position</label>
                  <input
                    type="text"
                    placeholder="e.g., Junior QA"
                    value={newEmpRole}
                    onChange={(e) => setNewEmpRole(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-lg font-bold transition shadow cursor-pointer text-xs"
              >
                Configure Record Directory Folder
              </button>
            </form>
          </div>
        </div>
      )}


      {/* MODAL 2.5: EDIT EMPLOYEE FOLDER DETAILS */}
      {editingEmployee && (
        <div id="modal-edit-employee" className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold">Edit Employee Directory Folder</h3>
                <p className="text-[10px] text-slate-400">Update details for {editingEmployee.name}.</p>
              </div>
              <button onClick={() => setEditingEmployee(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateEmployeeSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editEmpName}
                  onChange={(e) => setEditEmpName(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Official Email *</label>
                <input
                  type="email"
                  required
                  value={editEmpEmail}
                  onChange={(e) => setEditEmpEmail(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block text-[11px]">Department</label>
                  <select
                    value={editEmpDept}
                    onChange={(e) => setEditEmpDept(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none text-xs font-semibold text-slate-800"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Role / Position</label>
                  <input
                    type="text"
                    value={editEmpRole}
                    onChange={(e) => setEditEmpRole(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Employee Code</label>
                <input
                  type="text"
                  placeholder="e.g. EMP-1234"
                  value={editEmpCode}
                  onChange={(e) => setEditEmpCode(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-lg font-bold transition shadow cursor-pointer text-xs"
              >
                Save Folder Changes
              </button>
            </form>
          </div>
        </div>
      )}


      {/* MODAL 3: MANUAL REVIEW & MARKS FEEDBACK SETTER */}
      {activeReviewAttempt && (
        <div id="modal-review" className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold">Evaluation and Manual Grade Editor</h3>
                <p className="text-[10px] text-slate-400">Review employee answers, customize the final score, and write feedback.</p>
              </div>
              <button onClick={() => setActiveReviewAttempt(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="bg-slate-50 p-3.5 border border-slate-100 rounded-xl space-y-1">
                <div>Candidate: <strong className="text-slate-800">{activeReviewAttempt.employeeName}</strong></div>
                <div>Exam Module: <strong className="text-slate-800">{activeReviewAttempt.testTitle}</strong></div>
                <div>Completed On: <strong className="text-slate-800">{new Date(activeReviewAttempt.completedAt).toLocaleString()}</strong></div>
              </div>

              {/* Individual Question Answer Document Breakdowns */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-widest text-[9px] border-b pb-1">Detailed Answer Keys Document</h4>
                
                {/* Find current matching test to render question parameters */}
                {(() => {
                  const testObj = tests.find(t => t.id === activeReviewAttempt.testId);
                  if (!testObj) return <p className="text-[10px] text-slate-400">Curriculum questions not found in bank.</p>;

                  return testObj.questions.map((q, i) => {
                    const ans = activeReviewAttempt.answers[q.id];
                    return (
                      <div key={q.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5">
                        <div className="flex justify-between font-semibold">
                          <span>{i + 1}. {q.questionText}</span>
                          <span className="text-indigo-600 font-mono">({q.points} pts)</span>
                        </div>
                        <div className="text-[10px] text-slate-600">
                          <div>• Employee Response: <strong className="text-slate-800">{Array.isArray(ans) ? ans.join(', ') : String(ans || 'No response')}</strong></div>
                          <div>• Correct Keys: <span className="text-emerald-700 font-medium">{Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : String(q.correctAnswer)}</span></div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Set official final adjusted marks and feedback */}
              <div className="border-t border-slate-100 pt-3.5 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Award Score Marks</label>
                    <input
                      type="number"
                      max={activeReviewAttempt.totalPoints}
                      value={adjustedScore}
                      onChange={(e) => {
                        const score = Number(e.target.value);
                        setAdjustedScore(score);
                        // recalculate temporary percentage
                        activeReviewAttempt.score = score;
                        activeReviewAttempt.percentage = Math.round((score / activeReviewAttempt.totalPoints) * 100);
                      }}
                      className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 focus:outline-none text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Max Possible Marks</label>
                    <div className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-500">
                      {activeReviewAttempt.totalPoints} pts
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Write Report Card Feedback</label>
                  <textarea
                    rows={4}
                    placeholder="Write constructive evaluation summary report for Khalid's profile folder..."
                    value={reviewFeedback}
                    onChange={(e) => setReviewFeedback(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2.5 focus:outline-none text-xs"
                  />
                </div>
              </div>

            </div>

            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2.5">
              <button onClick={() => setActiveReviewAttempt(null)} className="px-4 py-2 bg-white border rounded-lg font-bold cursor-pointer hover:bg-slate-100">
                Discard
              </button>
              <button
                onClick={handleSaveReviewGrading}
                className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition cursor-pointer"
              >
                Sign & Save Report Grades
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
