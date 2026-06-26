import { createClient } from '@supabase/supabase-js';
import { Employee, Test, TestAttempt, DepartmentConfig } from '../types';

// Read configuration from Vite env variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase keys are provided in environment
export const isSupabaseConfigured = (): boolean => {
  return !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your_supabase_url');
};

// Create dynamic/lazy client instance to prevent crashes if credentials are unset
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ==========================================
// SQL Schema Generator for Copy-Paste Setup
// ==========================================
export const SUPABASE_SQL_MIGRATION = `-- =======================================================
-- HAMSUN ASSESSMENT PORTAL: SUPABASE SQL CONFIGURATION
-- Copy and execute this schema in your Supabase SQL Editor
-- =======================================================

-- 1. Create departments table
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  passcode TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  department TEXT NOT NULL,
  role TEXT NOT NULL,
  joined_date TEXT NOT NULL,
  employee_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create tests table
CREATE TABLE IF NOT EXISTS tests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  questions JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  custom_fields JSONB,
  created_at TEXT NOT NULL
);

-- 4. Create attempts table
CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  test_title TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  answers JSONB NOT NULL,
  custom_field_answers JSONB,
  score INTEGER NOT NULL,
  total_points INTEGER NOT NULL,
  percentage NUMERIC NOT NULL,
  started_at TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  status TEXT NOT NULL,
  manager_feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Set up Row Level Security (RLS) policies for anonymous web usage
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;

-- 6. Grant Public access policies
CREATE POLICY "Public Read Access" ON departments FOR SELECT USING (true);
CREATE POLICY "Public Write Access" ON departments FOR ALL USING (true);

CREATE POLICY "Public Read Access" ON employees FOR SELECT USING (true);
CREATE POLICY "Public Write Access" ON employees FOR ALL USING (true);

CREATE POLICY "Public Read Access" ON tests FOR SELECT USING (true);
CREATE POLICY "Public Write Access" ON tests FOR ALL USING (true);

CREATE POLICY "Public Read Access" ON attempts FOR SELECT USING (true);
CREATE POLICY "Public Write Access" ON attempts FOR ALL USING (true);
`;

// ==========================================
// MAPPING UTILITIES (Frontend <=> Database)
// ==========================================

// Employee Mapper
const mapEmployeeToDb = (emp: Employee) => ({
  id: emp.id,
  name: emp.name,
  email: emp.email,
  department: emp.department,
  role: emp.role,
  joined_date: emp.joinedDate,
  employee_code: emp.employeeCode || null
});

const mapEmployeeFromDb = (dbEmp: any): Employee => ({
  id: dbEmp.id,
  name: dbEmp.name,
  email: dbEmp.email,
  department: dbEmp.department,
  role: dbEmp.role,
  joinedDate: dbEmp.joined_date,
  employeeCode: dbEmp.employee_code || undefined
});

// Test Mapper
const mapTestToDb = (test: Test) => ({
  id: test.id,
  title: test.title,
  description: test.description,
  category: test.category,
  duration_minutes: test.durationMinutes,
  questions: test.questions,
  is_active: test.isActive,
  custom_fields: test.customFields || null,
  created_at: test.createdAt
});

const mapTestFromDb = (dbTest: any): Test => ({
  id: dbTest.id,
  title: dbTest.title,
  description: dbTest.description,
  category: dbTest.category,
  durationMinutes: dbTest.duration_minutes,
  questions: dbTest.questions,
  isActive: dbTest.is_active,
  customFields: dbTest.custom_fields || undefined,
  createdAt: dbTest.created_at
});

// TestAttempt Mapper
const mapAttemptToDb = (att: TestAttempt) => ({
  id: att.id,
  test_id: att.testId,
  test_title: att.testTitle,
  employee_id: att.employeeId,
  employee_name: att.employeeName,
  answers: att.answers,
  custom_field_answers: att.customFieldAnswers || null,
  score: att.score,
  total_points: att.totalPoints,
  percentage: att.percentage,
  started_at: att.startedAt,
  completed_at: att.completedAt,
  status: att.status,
  manager_feedback: att.managerFeedback || null
});

const mapAttemptFromDb = (dbAtt: any): TestAttempt => ({
  id: dbAtt.id,
  testId: dbAtt.test_id,
  testTitle: dbAtt.test_title,
  employeeId: dbAtt.employee_id,
  employeeName: dbAtt.employee_name,
  answers: dbAtt.answers,
  customFieldAnswers: dbAtt.custom_field_answers || undefined,
  score: dbAtt.score,
  totalPoints: dbAtt.total_points,
  percentage: dbAtt.percentage,
  startedAt: dbAtt.started_at,
  completedAt: dbAtt.completed_at,
  status: dbAtt.status,
  managerFeedback: dbAtt.manager_feedback || undefined
});

// Department Mapper
const mapDeptToDb = (dept: DepartmentConfig) => ({
  id: dept.id,
  name: dept.name,
  passcode: dept.passcode
});

const mapDeptFromDb = (dbDept: any): DepartmentConfig => ({
  id: dbDept.id,
  name: dbDept.name,
  passcode: dbDept.passcode
});

// ==========================================
// CORE CRUD API FUNCTIONS
// ==========================================

export async function fetchAllEmployees(): Promise<Employee[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('employees').select('*');
  if (error) {
    console.error('Supabase error fetching employees:', error);
    throw error;
  }
  return (data || []).map(mapEmployeeFromDb);
}

export async function upsertEmployee(emp: Employee): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('employees').upsert(mapEmployeeToDb(emp));
  if (error) {
    console.error('Supabase error saving employee:', error);
    throw error;
  }
}

export async function deleteEmployee(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('employees').delete().eq('id', id);
  if (error) {
    console.error('Supabase error deleting employee:', error);
    throw error;
  }
}

export async function fetchAllTests(): Promise<Test[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('tests').select('*');
  if (error) {
    console.error('Supabase error fetching tests:', error);
    throw error;
  }
  return (data || []).map(mapTestFromDb);
}

export async function upsertTest(test: Test): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('tests').upsert(mapTestToDb(test));
  if (error) {
    console.error('Supabase error saving test:', error);
    throw error;
  }
}

export async function deleteTest(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('tests').delete().eq('id', id);
  if (error) {
    console.error('Supabase error deleting test:', error);
    throw error;
  }
}

export async function fetchAllAttempts(): Promise<TestAttempt[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('attempts').select('*');
  if (error) {
    console.error('Supabase error fetching attempts:', error);
    throw error;
  }
  return (data || []).map(mapAttemptFromDb);
}

export async function upsertAttempt(att: TestAttempt): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('attempts').upsert(mapAttemptToDb(att));
  if (error) {
    console.error('Supabase error saving attempt:', error);
    throw error;
  }
}

export async function deleteAttempt(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('attempts').delete().eq('id', id);
  if (error) {
    console.error('Supabase error deleting attempt:', error);
    throw error;
  }
}

export async function fetchAllDepartments(): Promise<DepartmentConfig[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('departments').select('*');
  if (error) {
    console.error('Supabase error fetching departments:', error);
    throw error;
  }
  return (data || []).map(mapDeptFromDb);
}

export async function upsertDepartment(dept: DepartmentConfig): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('departments').upsert(mapDeptToDb(dept));
  if (error) {
    console.error('Supabase error saving department:', error);
    throw error;
  }
}

export async function deleteDepartment(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('departments').delete().eq('id', id);
  if (error) {
    console.error('Supabase error deleting department:', error);
    throw error;
  }
}
