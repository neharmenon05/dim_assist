export interface Person {
  id: string;
  name: string;
  relationship: string;
  photo?: string;
  notes: Note[];
  lastSeen?: string;
  emotionHistory: EmotionRecord[];
}

export interface Note {
  id: string;
  content: string;
  timestamp: string;
  type: 'text' | 'voice';
  audioUrl?: string;
}

export interface EmotionRecord {
  emotion: string;
  confidence: number;
  timestamp: string;
  personId?: string;
}

export interface HealthRecord {
  id: string;
  type: 'mood' | 'medication' | 'activity' | 'sleep';
  value: string | number;
  timestamp: string;
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  role: 'patient' | 'caregiver';
  patientId?: string;
}

export interface CameraDetection {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  personId?: string;
  emotion?: string;
  confidence: number;
}