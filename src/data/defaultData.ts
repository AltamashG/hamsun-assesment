/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, Test, TestAttempt } from '../types';

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_1',
    name: 'Sofia Martinez',
    email: 'sofia.martinez@company.com',
    department: 'Engineering',
    role: 'Junior Frontend Engineer',
    joinedDate: '2026-01-15',
  },
  {
    id: 'emp_2',
    name: 'Liam Chen',
    email: 'liam.chen@company.com',
    department: 'Engineering',
    role: 'Junior Backend Engineer',
    joinedDate: '2026-02-10',
  },
  {
    id: 'emp_3',
    name: 'Alex Johnson',
    email: 'alex.johnson@company.com',
    department: 'Product Support',
    role: 'Junior Customer Specialist',
    joinedDate: '2026-03-01',
  },
  {
    id: 'emp_4',
    name: 'Chloe Peterson',
    email: 'chloe.p@company.com',
    department: 'Marketing',
    role: 'Junior Growth Associate',
    joinedDate: '2026-04-12',
  },
  {
    id: 'emp_5',
    name: 'Khalid Al-Mansoor',
    email: 'khalid@company.com',
    department: 'Engineering',
    role: 'Junior Fullstack Developer',
    joinedDate: '2026-05-01',
  }
];

export const INITIAL_TESTS: Test[] = [
  {
    id: 'test_1',
    title: 'Git Version Control & Collaboration Essentials',
    description: 'Assess fundamental understanding of branching, merging, conflict resolution, and standard workflow conventions in a collaborative git environment.',
    category: 'Engineering',
    durationMinutes: 15,
    isActive: true,
    createdAt: '2026-05-10T10:00:00Z',
    questions: [
      {
        id: 'q1_1',
        type: 'single-choice',
        questionText: 'Which command is used to record file snapshots permanently in version history?',
        options: ['git commit', 'git add', 'git push', 'git save'],
        correctAnswer: 'git commit',
        points: 10,
      },
      {
        id: 'q1_2',
        type: 'boolean',
        questionText: 'True or False: A Git merge conflict can only occur if two branches modify the same line in the same file.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        points: 10,
      },
      {
        id: 'q1_3',
        type: 'multi-choice',
        questionText: 'Select all commands that can retrieve changes from a remote repository. (Select all correct)',
        options: ['git fetch', 'git pull', 'git download', 'git clone'],
        correctAnswer: ['git fetch', 'git pull', 'git clone'],
        points: 15,
      },
      {
        id: 'q1_4',
        type: 'text',
        questionText: 'Briefly explain the difference between "git merge" and "git rebase".',
        correctAnswer: 'Merge combines histories creating a merge commit, while rebase rewrites project history by putting all new commits on top of the tip.',
        points: 15,
      }
    ],
  },
  {
    id: 'test_2',
    title: 'Customer Success & Technical Support Standards',
    description: 'This assessment covers effective ticket management, active listening, de-escalation protocols, and basic SLA policies.',
    category: 'Product Support',
    durationMinutes: 10,
    isActive: true,
    createdAt: '2026-05-12T14:30:00Z',
    questions: [
      {
        id: 'q2_1',
        type: 'single-choice',
        questionText: 'When an angry customer reports a critical bug, what should be your immediate first step?',
        options: [
          'Acknowledge and validate their frustration with empathy and confirm you are investigating.',
          'Tell them it is a known bug and link them to the issue tracker.',
          'Explain that Engineering is busy but you will try to escalate.',
          'Transfer them immediately to the team manager.'
        ],
        correctAnswer: 'Acknowledge and validate their frustration with empathy and confirm you are investigating.',
        points: 10,
      },
      {
        id: 'q2_2',
        type: 'boolean',
        questionText: 'True or False: Under our standard Tier-1 SLA, critical service-down events require an initial response within 30 minutes.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        points: 10,
      },
      {
        id: 'q2_3',
        type: 'single-choice',
        questionText: 'What is the correct protocol if you cannot solve a technical ticket yourself?',
        options: [
          'Close the ticket and ask them to reopen a new one with more logs.',
          'Leave the ticket open in your queue indefinitely.',
          'Document your findings, troubleshoot steps taken, and escalate to Tier 2 support.',
          'Post the client question directly on the team public Slack channel.'
        ],
        correctAnswer: 'Document your findings, troubleshoot steps taken, and escalate to Tier 2 support.',
        points: 10,
      }
    ],
  },
  {
    id: 'test_3',
    title: 'Security Awareness & Compliance Protocol',
    description: 'Basic cybersecurity assessment covering phishing defenses, data classification, and device safety guidelines.',
    category: 'Compliance',
    durationMinutes: 12,
    isActive: true,
    createdAt: '2026-05-15T09:00:00Z',
    questions: [
      {
        id: 'q3_1',
        type: 'single-choice',
        questionText: 'You receive an urgent email from "ceo.corporate@gmail.com" asking you to buy gift cards for an immediate client presentation. What is this an example of?',
        options: [
          'Social engineering / Phishing attempt',
          'Standard executive request',
          'Urgent business operational workflow',
          'System alert message'
        ],
        correctAnswer: 'Social engineering / Phishing attempt',
        points: 10,
      },
      {
        id: 'q3_2',
        type: 'boolean',
        questionText: 'True or False: It is completely safe to share customer PII (email, address) in our public, unencrypted team channels as long as they are internal employees.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        points: 10,
      },
      {
        id: 'q3_3',
        type: 'multi-choice',
        questionText: 'Which of the following are mandatory compliance practices for our remote workspace? (Select all that apply)',
        options: [
          'Enabling multi-factor authentication (MFA) on all tools',
          'Locking your workstation screen when stepping away, even at home',
          'Using personal unencrypted USB drives to backup work files',
          'Reporting suspicious phishing emails immediately'
        ],
        correctAnswer: ['Enabling multi-factor authentication (MFA) on all tools', 'Locking your workstation screen when stepping away, even at home', 'Reporting suspicious phishing emails immediately'],
        points: 15,
      }
    ],
  }
];

export const INITIAL_ATTEMPTS: TestAttempt[] = [
  {
    id: 'attempt_1',
    testId: 'test_1',
    testTitle: 'Git Version Control & Collaboration Essentials',
    employeeId: 'emp_1',
    employeeName: 'Sofia Martinez',
    answers: {
      'q1_1': 'git commit',
      'q1_2': 'True',
      'q1_3': ['git fetch', 'git pull', 'git clone'],
      'q1_4': 'Git merge preserves the commit timeline by creating a special merge node. Git rebase moves all local commits to the tip of the branch, making history linear.'
    },
    score: 50,
    totalPoints: 50,
    percentage: 100,
    startedAt: '2026-05-16T11:00:00Z',
    completedAt: '2026-05-16T11:12:30Z',
    status: 'graded',
    managerFeedback: 'Perfect score Sofia! Clear understanding of both interactive branching and general version control concepts.',
  },
  {
    id: 'attempt_2',
    testId: 'test_1',
    testTitle: 'Git Version Control & Collaboration Essentials',
    employeeId: 'emp_2',
    employeeName: 'Liam Chen',
    answers: {
      'q1_1': 'git commit',
      'q1_2': 'False', // wrong
      'q1_3': ['git fetch', 'git pull'], // partially wrong/incomplete (missing git clone)
      'q1_4': 'Merge joins two branches, rebase applies the commits one by one on the master.'
    },
    score: 25,
    totalPoints: 50,
    percentage: 50,
    startedAt: '2026-05-18T15:10:00Z',
    completedAt: '2026-05-18T15:24:12Z',
    status: 'graded',
    managerFeedback: 'Review merge conflict scenarios. Git merge conflicts can happen even if lines are slightly offset or on binary files. Take time to research git rebase in detail.',
  },
  {
    id: 'attempt_3',
    testId: 'test_2',
    testTitle: 'Customer Success & Technical Support Standards',
    employeeId: 'emp_3',
    employeeName: 'Alex Johnson',
    answers: {
      'q2_1': 'Acknowledge and validate their frustration with empathy and confirm you are investigating.',
      'q2_2': 'True',
      'q2_3': 'Document your findings, troubleshoot steps taken, and escalate to Tier 2 support.'
    },
    score: 30,
    totalPoints: 30,
    percentage: 100,
    startedAt: '2026-05-20T10:05:00Z',
    completedAt: '2026-05-20T10:11:45Z',
    status: 'completed',
  },
  {
    id: 'attempt_4',
    testId: 'test_3',
    testTitle: 'Security Awareness & Compliance Protocol',
    employeeId: 'emp_1',
    employeeName: 'Sofia Martinez',
    answers: {
      'q3_1': 'Social engineering / Phishing attempt',
      'q3_2': 'False',
      'q3_3': ['Enabling multi-factor authentication (MFA) on all tools', 'Locking your workstation screen when stepping away, even at home', 'Reporting suspicious phishing emails immediately']
    },
    score: 35,
    totalPoints: 35,
    percentage: 100,
    startedAt: '2026-05-22T09:15:00Z',
    completedAt: '2026-05-22T09:21:10Z',
    status: 'completed',
  },
  {
    id: 'attempt_5',
    testId: 'test_3',
    testTitle: 'Security Awareness & Compliance Protocol',
    employeeId: 'emp_4',
    employeeName: 'Chloe Peterson',
    answers: {
      'q3_1': 'Social engineering / Phishing attempt',
      'q3_2': 'True', // wrong
      'q3_3': ['Enabling multi-factor authentication (MFA) on all tools', 'Reporting suspicious phishing emails immediately'] // incomplete
    },
    score: 10,
    totalPoints: 35,
    percentage: 28.5,
    startedAt: '2026-05-25T13:00:00Z',
    completedAt: '2026-05-25T13:09:40Z',
    status: 'graded',
    managerFeedback: 'Important! PII is highly protected data and can NEVER be sent unencrypted over public messaging threads. Screen safety at home is also required if guests are present.',
  }
];
