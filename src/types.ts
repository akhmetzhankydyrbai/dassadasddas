export type Role = 'Teacher' | 'Principal' | 'Psychologist' | 'Admin';

export type ConflictCategory = 'Pedagogue-Pedagogue' | 'Teacher-Student' | 'Teacher-Parent' | 'Professional Ethics' | 'Administrative' | 'Other';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export type Status = 'Pending' | 'In Review' | 'Mediation' | 'Resolved' | 'Closed';

export interface Conflict {
  id: string;
  title: string;
  category: ConflictCategory;
  priority: Priority;
  status: Status;
  isAnonymous: boolean;
  reporterId: string;
  description: string;
  createdAt: string;
  riskLevel: number; // 0-100
  response?: string;
  chatHistory?: ChatMessage[];
  aiAnalysis?: {
    sentiment: 'Negative' | 'Neutral' | 'Hostile';
    toxicity: number;
    severity: 'Mild' | 'Moderate' | 'Severe';
    recommendations: string[];
  };
}

export interface User {
  username: string;
  password?: string;
  role: Role;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'alert';
  timestamp: string;
  read: boolean;
}
