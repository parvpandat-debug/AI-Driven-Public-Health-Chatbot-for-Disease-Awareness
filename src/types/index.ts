export type Language = 'en' | 'hi' | 'ta' | 'te';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface HealthTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
  prompt: string;
}

export interface KnowledgeEntry {
  topic: string;
  keywords: string[];
  overview: string;
  symptoms?: string[];
  prevention?: string[];
  treatment?: string[];
  whenToSeek?: string;
  facts?: string[];
}

export interface Hospital {
  id: string;
  name: string;
  type: 'Government' | 'Private' | 'Multispecialty' | 'Clinic';
  address: string;
  distanceKm?: number;
  emergencyPhone?: string;
  hasEmergency: boolean;
  lat?: number;
  lon?: number;
  open24x7?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  ok: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
  error?: string;
}
