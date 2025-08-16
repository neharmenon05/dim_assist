// Simulated face recognition for demo purposes
// In production, this would integrate with TensorFlow.js models

import { CameraDetection, Person } from '../types';

// Mock face detection for demonstration
export async function detectFaces(videoElement: HTMLVideoElement): Promise<CameraDetection[]> {
  // Simulate face detection with random positions
  const detections: CameraDetection[] = [];
  
  // Simulate 0-2 faces detected
  const numFaces = Math.floor(Math.random() * 3);
  
  for (let i = 0; i < numFaces; i++) {
    detections.push({
      box: {
        x: Math.random() * (videoElement.videoWidth - 200),
        y: Math.random() * (videoElement.videoHeight - 200),
        width: 180 + Math.random() * 40,
        height: 220 + Math.random() * 40
      },
      confidence: 0.8 + Math.random() * 0.2
    });
  }
  
  return detections;
}

export async function recognizePerson(detection: CameraDetection, knownPeople: Person[]): Promise<string | null> {
  // Simulate person recognition
  if (knownPeople.length > 0 && Math.random() > 0.3) {
    const randomPerson = knownPeople[Math.floor(Math.random() * knownPeople.length)];
    return randomPerson.id;
  }
  return null;
}

export async function detectEmotion(detection: CameraDetection): Promise<string> {
  const emotions = ['happy', 'sad', 'neutral', 'surprised', 'angry'];
  return emotions[Math.floor(Math.random() * emotions.length)];
}

export function getEmotionColor(emotion: string): string {
  const emotionColors = {
    happy: '#10B981',
    sad: '#3B82F6',
    neutral: '#6B7280',
    surprised: '#F59E0B',
    angry: '#EF4444',
    confused: '#8B5CF6',
    calm: '#06B6D4'
  };
  return emotionColors[emotion as keyof typeof emotionColors] || '#6B7280';
}