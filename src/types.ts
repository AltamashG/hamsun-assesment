/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QuestionType = 'single-choice' | 'multi-choice' | 'boolean' | 'text';

export interface Question {
  id: string;
  type: QuestionType;
  questionText: string;
  options?: string[]; // Used for single-choice and multi-choice questions
  correctAnswer: string | string[]; // e.g. "Option A" or ["Option A", "Option B"] or "True"
  points: number;
}

export interface CustomFieldConfig {
  id: string;
  label: string;
  placeholder?: string;
  isMandatory: boolean;
}

export interface Test {
  id: string;
  title: string;
  description: string;
  category: string;
  durationMinutes: number;
  questions: Question[];
  createdAt: string;
  isActive: boolean;
  customFields?: CustomFieldConfig[]; // custom required fields like employee code
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  joinedDate: string;
  employeeCode?: string; // Optional field for code
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  employeeId: string;
  employeeName: string;
  answers: Record<string, string | string[]>; // questionId -> response
  customFieldAnswers?: Record<string, string>; // customFieldId -> value
  score: number; // calculated points
  totalPoints: number; // max possible points
  percentage: number; // (score / totalPoints) * 100
  startedAt: string;
  completedAt: string;
  status: 'completed' | 'graded';
  managerFeedback?: string;
}

export interface DepartmentConfig {
  id: string;
  name: string;
  passcode: string;
}
