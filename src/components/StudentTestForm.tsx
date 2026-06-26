/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  HelpCircle, 
  User, 
  BookOpen, 
  Sparkles,
  ArrowRight,
  Lock,
  X
} from 'lucide-react';
import { Employee, Test, TestAttempt } from '../types';
import HamsunLogo from './HamsunLogo';

interface StudentTestFormProps {
  employees: Employee[];
  tests: Test[];
  attempts: TestAttempt[];
  onCompleteTest: (attempt: Omit<TestAttempt, 'id'>) => void;
  selectedTestId: string | null;
  onCloseForm: () => void;
}

export default function StudentTestForm({
  employees,
  tests,
  attempts,
  onCompleteTest,
  selectedTestId,
  onCloseForm
}: StudentTestFormProps) {
  // Determine which test is being taken
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  
  // Custom field responses configured by teachers
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  // Test taking state
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | string[]>>({});
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Submission success screen state
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    total: number;
    percentage: number;
    employeeName: string;
    testTitle: string;
  } | null>(null);

  // Set the test initially if provided or let student choose from active list
  useEffect(() => {
    if (selectedTestId) {
      const test = tests.find(t => t.id === selectedTestId);
      if (test && test.isActive) {
        setActiveTest(test);
        setCustomAnswers({});
      }
    } else if (tests.length > 0) {
      // Find first active test as fallback
      const firstActive = tests.find(t => t.isActive);
      if (firstActive) {
        setActiveTest(firstActive);
        setCustomAnswers({});
      }
    }
  }, [selectedTestId, tests]);

  // Filter employees: show only those who have NOT submitted this active test yet
  const eligibleEmployees = employees.filter(emp => {
    if (!activeTest) return true;
    const alreadySubmitted = attempts.some(
      a => a.testId === activeTest.id && a.employeeId === emp.id
    );
    return !alreadySubmitted;
  });

  // Watch Timer
  useEffect(() => {
    if (isTestStarted && activeTest && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (isTestStarted && activeTest && timeLeft === 0) {
      handleAutoSubmit();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isTestStarted, timeLeft, activeTest]);

  // Handle answers update
  const handleSelectSingle = (qId: string, val: string) => {
    setUserAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleSelectMulti = (qId: string, val: string) => {
    const current = (userAnswers[qId] as string[]) || [];
    const updated = current.includes(val) 
      ? current.filter(v => v !== val) 
      : [...current, val];
    setUserAnswers(prev => ({ ...prev, [qId]: updated }));
  };

  const handleTextAnswer = (qId: string, val: string) => {
    setUserAnswers(prev => ({ ...prev, [qId]: val }));
  };

  // Start test
  const handleStartExam = () => {
    if (!selectedEmpId || !activeTest) return;

    // Validate custom fields
    if (activeTest.customFields) {
      for (const field of activeTest.customFields) {
        if (field.isMandatory && (!customAnswers[field.id] || !customAnswers[field.id].trim())) {
          alert(`Please fill out the mandatory field: "${field.label}" before starting the assessment.`);
          return;
        }
      }
    }

    setIsTestStarted(true);
    setCurrentQIndex(0);
    setUserAnswers({});
    setTimeLeft(activeTest.durationMinutes * 60);
  };

  // Submit test and auto-calculate objective scores
  const handleSubmitExam = () => {
    if (!activeTest || !selectedEmpId) return;
    const emp = employees.find(e => e.id === selectedEmpId);
    if (!emp) return;

    let totalPoints = 0;
    let earnedPoints = 0;

    activeTest.questions.forEach(q => {
      totalPoints += q.points;
      const ans = userAnswers[q.id];

      if (q.type === 'single-choice' || q.type === 'boolean') {
        if (ans === q.correctAnswer) {
          earnedPoints += q.points;
        }
      } else if (q.type === 'multi-choice') {
        const correctList = q.correctAnswer as string[];
        const userList = (ans as string[]) || [];
        const isExactMatch = 
          correctList.length === userList.length && 
          correctList.every(v => userList.includes(v));
        if (isExactMatch) {
          earnedPoints += q.points;
        }
      } else if (q.type === 'text') {
        // Soft grader for essays to award initial mock points before manual review
        if (ans && String(ans).trim().length > 10) {
          earnedPoints += Math.round(q.points * 0.5); // standard initial points, teacher can override manually
        }
      }
    });

    const percentage = Math.round((earnedPoints / totalPoints) * 100);

    const attemptData: Omit<TestAttempt, 'id'> = {
      testId: activeTest.id,
      testTitle: activeTest.title,
      employeeId: emp.id,
      employeeName: emp.name,
      answers: userAnswers,
      score: earnedPoints,
      totalPoints,
      percentage,
      startedAt: new Date(Date.now() - (activeTest.durationMinutes * 60 - timeLeft) * 1000).toISOString(),
      completedAt: new Date().toISOString(),
      status: activeTest.questions.some(q => q.type === 'text') ? 'completed' : 'graded',
      customFieldAnswers: customAnswers
    };

    onCompleteTest(attemptData);

    if (timerRef.current) clearTimeout(timerRef.current);
    
    setSubmittedResult({
      score: earnedPoints,
      total: totalPoints,
      percentage,
      employeeName: emp.name,
      testTitle: activeTest.title
    });

    // Reset internal states
    setIsTestStarted(false);
    setSelectedEmpId('');
    setCustomAnswers({});
  };

  const handleAutoSubmit = () => {
    handleSubmitExam();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // If submitted successfully, show confirmation screen
  if (submittedResult) {
    return (
      <div id="student-success-card" className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center space-y-6">
        <div className="flex flex-col items-center justify-center gap-2">
          <HamsunLogo size="md" showText={true} />
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mt-3">
            <CheckCircle className="w-6 h-6 animate-bounce" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800 font-display">Assessment Recorded</h2>
          <p className="text-slate-500 text-sm">
            Thank you, <strong className="text-slate-700">{submittedResult.employeeName}</strong>. Your performance metrics for <strong>{submittedResult.testTitle}</strong> have been recorded in your Hamsun folder file catalog.
          </p>
        </div>

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex justify-around text-xs">
          <div className="space-y-0.5">
            <span className="text-slate-400">Total Points</span>
            <div className="font-mono text-lg font-bold text-slate-800">
              {submittedResult.score} / {submittedResult.total}
            </div>
          </div>
          <div className="w-px h-8 bg-slate-200"></div>
          <div className="space-y-0.5">
            <span className="text-slate-400">Initial Accuracy</span>
            <div className="text-lg font-bold text-emerald-600">
              {submittedResult.percentage}%
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">Your teacher will review your response, confirm your grades, and provide feedback report inside your student record folder.</p>

        <div className="pt-2">
          <button
            onClick={() => {
              setSubmittedResult(null);
              onCloseForm();
            }}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl transition cursor-pointer shadow-md text-sm"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="student-exam-form-root" className="max-w-2xl mx-auto space-y-6">
      
      {/* Test Select Screen before Start */}
      {!isTestStarted ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <HamsunLogo size="sm" showText={false} light={true} className="shrink-0" />
              <div>
                <span className="text-[9px] uppercase font-bold text-indigo-300 tracking-wider">Hamsun Assessment Portal</span>
                <h2 className="text-base font-bold text-slate-100 mt-0.5 font-display">Live Student Examination</h2>
              </div>
            </div>
            <button 
              onClick={onCloseForm}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-6 text-xs text-slate-600">
            {/* Choose Exam if not preselected */}
            <div className="space-y-2">
              <label className="font-bold text-slate-700 block text-xs">Choose the Assessment to Submit:</label>
              <select
                value={activeTest?.id || ''}
                onChange={(e) => {
                  const found = tests.find(t => t.id === e.target.value);
                  if (found) {
                    setActiveTest(found);
                    setSelectedEmpId('');
                  }
                }}
                className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 font-semibold text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>Select test...</option>
                {tests.filter(t => t.isActive).map(t => (
                  <option key={t.id} value={t.id}>{t.title} ({t.category})</option>
                ))}
              </select>
            </div>

            {activeTest ? (
              <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-xl p-4.5 space-y-3">
                <h3 className="font-bold text-indigo-950 text-sm">{activeTest.title}</h3>
                <p className="text-[11px] text-slate-600 leading-relaxed">{activeTest.description}</p>
                <div className="flex gap-4 text-[10px] font-bold text-indigo-600">
                  <span>⏱️ {activeTest.durationMinutes} Minutes</span>
                  <span>📋 {activeTest.questions.length} Questions</span>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>No active tests are published by the teacher right now.</span>
              </div>
            )}

            {/* Choose Employee Dropdown */}
            {activeTest && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="font-bold text-slate-700 block text-xs">Choose Your Name (Dropdown):</label>
                    <span className="text-[10px] text-slate-400">Submitters are automatically removed</span>
                  </div>
                  
                  {eligibleEmployees.length > 0 ? (
                    <select
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 font-semibold text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Choose Your Record Name --</option>
                      {eligibleEmployees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} ({emp.role}) - {emp.department}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-rose-50 text-rose-800 p-3.5 rounded-xl border border-rose-100 text-xs">
                      ⚠️ Every registered employee has already completed this assessment! Contact your teacher if you require a re-submission access folder.
                    </div>
                  )}
                </div>

                {/* Custom Entry Fields requested by Teacher */}
                {selectedEmpId && activeTest.customFields && activeTest.customFields.length > 0 && (
                  <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-left animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-1.5">
                      <h4 className="font-bold text-indigo-950 text-xs flex items-center gap-1.5">
                        📝 Required Candidate Information
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-normal">
                        Please provide the additional fields requested by the teacher for this specific assessment.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {activeTest.customFields.map((field) => (
                        <div key={field.id} className="space-y-1">
                          <label className="font-semibold text-slate-700 block text-[11px]">
                            {field.label} {field.isMandatory && <span className="text-rose-500 font-bold">*</span>}
                          </label>
                          <input
                            type="text"
                            required={field.isMandatory}
                            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                            value={customAnswers[field.id] || ''}
                            onChange={(e) => setCustomAnswers(prev => ({ ...prev, [field.id]: e.target.value }))}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Form actions */}
            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={onCloseForm}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl transition font-semibold text-center cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!activeTest || !selectedEmpId}
                onClick={handleStartExam}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-3 rounded-xl transition font-bold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                Start Assessment <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      ) : (
        /* Test Active View */
        activeTest && (
          <div className="bg-slate-900 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
            
            {/* Header with clock */}
            <div className="p-5 bg-slate-800 border-b border-slate-750 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                  Exam Session Active
                </span>
                <h3 className="font-bold text-sm text-slate-100 mt-1">{activeTest.title}</h3>
              </div>
              
              <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-700 font-mono font-bold text-sm text-slate-200">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1 bg-slate-800">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300" 
                style={{ width: `${((currentQIndex + 1) / activeTest.questions.length) * 100}%` }}
              ></div>
            </div>

            {/* Question Box */}
            <div className="p-6 md:p-8 space-y-6">
              {(() => {
                const question = activeTest.questions[currentQIndex];
                const ans = userAnswers[question.id];

                return (
                  <div key={question.id} className="space-y-4">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold tracking-wider">QUESTION {currentQIndex + 1} OF {activeTest.questions.length}</span>
                      <span className="text-indigo-400 font-bold">({question.points} Points)</span>
                    </div>

                    <p className="text-sm md:text-base font-semibold text-slate-100 leading-relaxed">
                      {question.questionText}
                    </p>

                    {/* Single choice */}
                    {question.type === 'single-choice' && question.options && (
                      <div className="grid grid-cols-1 gap-2.5 mt-4">
                        {question.options.map((opt, i) => {
                          const isSel = ans === opt;
                          return (
                            <button
                              key={i}
                              onClick={() => handleSelectSingle(question.id, opt)}
                              className={`text-left p-4 rounded-xl border flex items-center justify-between transition ${
                                isSel
                                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10 font-medium'
                                  : 'bg-slate-800 hover:bg-slate-800/85 border-slate-700 text-slate-300'
                              }`}
                            >
                              <span>{opt}</span>
                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSel ? 'border-white bg-white' : 'border-slate-500'
                              }`}>
                                {isSel && <span className="w-2 h-2 rounded-full bg-indigo-600"></span>}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Multi choice */}
                    {question.type === 'multi-choice' && question.options && (
                      <div className="grid grid-cols-1 gap-2.5 mt-4">
                        {question.options.map((opt, i) => {
                          const isCheck = Array.isArray(ans) && ans.includes(opt);
                          return (
                            <button
                              key={i}
                              onClick={() => handleSelectMulti(question.id, opt)}
                              className={`text-left p-4 rounded-xl border flex items-center justify-between transition ${
                                isCheck
                                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10 font-medium'
                                  : 'bg-slate-800 hover:bg-slate-800/85 border-slate-700 text-slate-300'
                              }`}
                            >
                              <span>{opt}</span>
                              <span className={`w-4 h-4 rounded border flex items-center justify-center ${
                                isCheck ? 'border-white bg-white text-indigo-600' : 'border-slate-500'
                              }`}>
                                {isCheck && <span className="text-[10px] font-bold">✓</span>}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Boolean */}
                    {question.type === 'boolean' && (
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        {['True', 'False'].map((opt, i) => {
                          const isSel = ans === opt;
                          return (
                            <button
                              key={i}
                              onClick={() => handleSelectSingle(question.id, opt)}
                              className={`p-6 rounded-xl border flex flex-col items-center justify-center text-center gap-2 transition ${
                                isSel
                                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg'
                                  : 'bg-slate-800 hover:bg-slate-800/85 border-slate-700 text-slate-300'
                              }`}
                            >
                              <span className="font-bold text-sm">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Text essay */}
                    {question.type === 'text' && (
                      <textarea
                        rows={6}
                        placeholder="Write down your response in details..."
                        value={typeof ans === 'string' ? ans : ''}
                        onChange={(e) => handleTextAnswer(question.id, e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-slate-100 focus:outline-none focus:border-indigo-500 text-xs"
                      />
                    )}

                  </div>
                );
              })()}
            </div>

            {/* Navigation footer */}
            <div className="p-5 bg-slate-800/50 border-t border-slate-750 flex justify-between items-center">
              <button
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex(currentQIndex - 1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-lg text-slate-300 text-xs font-semibold"
              >
                Previous
              </button>

              {currentQIndex < activeTest.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQIndex(currentQIndex + 1)}
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-xs font-semibold"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white text-xs font-bold shadow-lg shadow-emerald-600/20 animate-pulse cursor-pointer"
                >
                  Submit Exam Answers
                </button>
              )}
            </div>

          </div>
        )
      )}

    </div>
  );
}
