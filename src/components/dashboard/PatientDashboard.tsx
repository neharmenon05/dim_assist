import React from 'react';
import { Heart, Users, Calendar, Activity } from 'lucide-react';
import { Person, EmotionRecord, HealthRecord } from '../../types';
import { format } from 'date-fns';
import { getEmotionColor } from '../../utils/faceRecognition';

interface PatientDashboardProps {
  user: { id: string; name: string; role: 'patient' | 'caregiver' };
  people: Person[];
  emotionHistory: EmotionRecord[];
  healthRecords: HealthRecord[];
}

export default function PatientDashboard({ user, people, emotionHistory, healthRecords }: PatientDashboardProps) {
  // Get today's stats
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayEmotions = emotionHistory.filter(e => 
    format(new Date(e.timestamp), 'yyyy-MM-dd') === today
  );
  const todayHealth = healthRecords.filter(r => 
    format(new Date(r.timestamp), 'yyyy-MM-dd') === today
  );

  // Get recent interactions
  const recentPeople = people
    .filter(person => person.lastSeen)
    .sort((a, b) => new Date(b.lastSeen!).getTime() - new Date(a.lastSeen!).getTime())
    .slice(0, 3);

  // Get medication reminders
  const medicationRecords = healthRecords.filter(r => r.type === 'medication');
  const lastMedication = medicationRecords.length > 0 
    ? medicationRecords[medicationRecords.length - 1]
    : null;

  // Get mood trend
  const recentMoods = healthRecords
    .filter(r => r.type === 'mood')
    .slice(-3)
    .map(r => r.value as number);
  const avgMood = recentMoods.length > 0 
    ? recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length 
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user.name}!
        </h1>
        <p className="text-blue-100">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="bg-blue-100 p-2 rounded-lg mr-3">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{todayEmotions.length}</div>
              <div className="text-sm text-gray-600">Interactions Today</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="bg-green-100 p-2 rounded-lg mr-3">
              <Heart className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {avgMood > 0 ? Math.round(avgMood) : '-'}
              </div>
              <div className="text-sm text-gray-600">Recent Mood</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="bg-purple-100 p-2 rounded-lg mr-3">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{todayHealth.length}</div>
              <div className="text-sm text-gray-600">Health Records</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="bg-orange-100 p-2 rounded-lg mr-3">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{people.length}</div>
              <div className="text-sm text-gray-600">Known People</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent People */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Users className="w-6 h-6 mr-2 text-blue-600" />
          People You've Seen Recently
        </h2>
        
        {recentPeople.length > 0 ? (
          <div className="space-y-3">
            {recentPeople.map(person => (
              <div key={person.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-semibold text-gray-900">{person.name}</h3>
                  <p className="text-sm text-gray-600">{person.relationship}</p>
                  {person.notes.length > 0 && (
                    <p className="text-sm text-blue-600 mt-1">
                      "{person.notes[person.notes.length - 1].content.substring(0, 50)}..."
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    {person.lastSeen && format(new Date(person.lastSeen), 'h:mm a')}
                  </div>
                  {person.emotionHistory.length > 0 && (
                    <div className="mt-1">
                      <span 
                        className="px-2 py-1 rounded-full text-xs text-white"
                        style={{ backgroundColor: getEmotionColor(person.emotionHistory[person.emotionHistory.length - 1].emotion) }}
                      >
                        {person.emotionHistory[person.emotionHistory.length - 1].emotion}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No recent interactions</p>
            <p className="text-sm">Use the camera to recognize people around you</p>
          </div>
        )}
      </div>

      {/* Quick Reminders */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Calendar className="w-6 h-6 mr-2 text-green-600" />
          Quick Reminders
        </h2>

        <div className="space-y-3">
          {lastMedication ? (
            <div className="flex items-center p-3 bg-blue-50 rounded-lg">
              <div className="bg-blue-100 p-2 rounded-lg mr-3">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Last medication: {lastMedication.value}</p>
                <p className="text-sm text-gray-600">
                  Taken {format(new Date(lastMedication.timestamp), 'MMM d, h:mm a')}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
              <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                <Calendar className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="font-medium">Remember to log your medications</p>
                <p className="text-sm text-gray-600">Track your daily medications in the Health section</p>
              </div>
            </div>
          )}

          <div className="flex items-center p-3 bg-green-50 rounded-lg">
            <div className="bg-green-100 p-2 rounded-lg mr-3">
              <Heart className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium">Take care of yourself today</p>
              <p className="text-sm text-gray-600">
                Remember to track your mood and stay active
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Emotions */}
      {todayEmotions.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Heart className="w-6 h-6 mr-2 text-pink-600" />
            Today's Emotions
          </h2>

          <div className="flex flex-wrap gap-2">
            {todayEmotions.slice(-8).map((emotion, index) => (
              <div
                key={index}
                className="flex items-center px-3 py-2 rounded-full text-white text-sm"
                style={{ backgroundColor: getEmotionColor(emotion.emotion) }}
              >
                {emotion.emotion}
                <span className="ml-2 text-xs opacity-75">
                  {format(new Date(emotion.timestamp), 'h:mm')}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              💡 <strong>Tip:</strong> Your emotions help us understand how you're feeling throughout the day. 
              This information helps your caregivers provide better support.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}