import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, CameraOff, Users, Mic, MicOff } from 'lucide-react';
import { CameraDetection, Person, EmotionRecord } from '../../types';
import { detectFaces, recognizePerson, detectEmotion, getEmotionColor } from '../../utils/faceRecognition';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';

interface CameraViewProps {
  people: Person[];
  onEmotionDetected: (emotion: EmotionRecord) => void;
  onPersonSeen: (personId: string) => void;
}

export default function CameraView({ people, onEmotionDetected, onPersonSeen }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [detections, setDetections] = useState<CameraDetection[]>([]);
  const [recognizedPeople, setRecognizedPeople] = useState<Map<string, Person>>(new Map());
  const [currentSpeaker, setCurrentSpeaker] = useState<string>('');
  const { isSupported: speechSupported, isListening, transcript, startListening, stopListening } = useSpeechRecognition();

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreamActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please ensure camera permissions are granted.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreamActive(false);
      setDetections([]);
    }
  }, []);

  const processFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isStreamActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.videoWidth === 0) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      // Detect faces
      const faceDetections = await detectFaces(video);
      const processedDetections: CameraDetection[] = [];

      for (const detection of faceDetections) {
        // Try to recognize the person
        const personId = await recognizePerson(detection, people);
        
        // Detect emotion
        const emotion = await detectEmotion(detection);

        const processedDetection: CameraDetection = {
          ...detection,
          personId,
          emotion
        };

        processedDetections.push(processedDetection);

        // Record emotion and person sighting
        if (personId) {
          const person = people.find(p => p.id === personId);
          if (person) {
            setRecognizedPeople(prev => new Map(prev.set(personId, person)));
            onPersonSeen(personId);
          }
        }

        onEmotionDetected({
          emotion,
          confidence: detection.confidence,
          timestamp: new Date().toISOString(),
          personId: personId || undefined
        });

        // Draw bounding box and labels
        ctx.strokeStyle = personId ? '#10B981' : '#F59E0B';
        ctx.lineWidth = 3;
        ctx.strokeRect(detection.box.x, detection.box.y, detection.box.width, detection.box.height);

        // Draw labels background
        const labelHeight = 60;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(detection.box.x, detection.box.y - labelHeight, detection.box.width, labelHeight);

        // Draw person name
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px Arial';
        const person = personId ? people.find(p => p.id === personId) : null;
        const name = person ? person.name : 'Unknown Person';
        ctx.fillText(name, detection.box.x + 8, detection.box.y - 35);

        // Draw emotion with color
        ctx.fillStyle = getEmotionColor(emotion);
        ctx.font = '14px Arial';
        ctx.fillText(`${emotion} (${Math.round(detection.confidence * 100)}%)`, detection.box.x + 8, detection.box.y - 15);
      }

      setDetections(processedDetections);
    } catch (error) {
      console.error('Error processing frame:', error);
    }
  }, [isStreamActive, people, onEmotionDetected, onPersonSeen]);

  // Process frames at 30fps
  useEffect(() => {
    let animationId: number;
    
    if (isStreamActive) {
      const animate = () => {
        processFrame();
        animationId = requestAnimationFrame(animate);
      };
      animate();
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isStreamActive, processFrame]);

  // Announce recognized people
  useEffect(() => {
    if (currentSpeaker && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentSpeaker);
      utterance.volume = 0.7;
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  }, [currentSpeaker]);

  // Update speaker when new people are recognized
  useEffect(() => {
    const newPeople = Array.from(recognizedPeople.values());
    if (newPeople.length > 0) {
      const names = newPeople.map(p => p.name).join(' and ');
      setCurrentSpeaker(`I can see ${names}`);
    }
  }, [recognizedPeople]);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Camera className="w-6 h-6 text-white" />
            <h2 className="text-xl font-semibold text-white">Live Camera</h2>
            <span className="bg-white/20 px-2 py-1 rounded-full text-sm text-white">
              {detections.length} {detections.length === 1 ? 'person' : 'people'} detected
            </span>
          </div>
          <div className="flex space-x-2">
            {speechSupported && (
              <button
                onClick={isListening ? stopListening : startListening}
                className={`p-2 rounded-lg transition-colors ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-white/20 hover:bg-white/30'
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
              </button>
            )}
            <button
              onClick={isStreamActive ? stopCamera : startCamera}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isStreamActive
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-white hover:bg-gray-100 text-gray-900'
              }`}
            >
              {isStreamActive ? (
                <>
                  <CameraOff className="w-4 h-4 inline mr-2" />
                  Stop Camera
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 inline mr-2" />
                  Start Camera
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-96 object-cover bg-gray-900"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-96 pointer-events-none"
        />
        
        {!isStreamActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white">
            <div className="text-center">
              <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-xl font-medium mb-2">Camera not active</p>
              <p className="text-gray-400">Click "Start Camera" to begin face recognition</p>
            </div>
          </div>
        )}
      </div>

      {recognizedPeople.size > 0 && (
        <div className="p-4 border-t border-gray-200">
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Recognized People
          </h3>
          <div className="flex flex-wrap gap-2">
            {Array.from(recognizedPeople.values()).map(person => (
              <div
                key={person.id}
                className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
              >
                {person.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {isListening && transcript && (
        <div className="p-4 border-t border-gray-200 bg-blue-50">
          <h4 className="text-sm font-semibold text-blue-900 mb-1">Voice Input:</h4>
          <p className="text-blue-800">{transcript}</p>
        </div>
      )}
    </div>
  );
}