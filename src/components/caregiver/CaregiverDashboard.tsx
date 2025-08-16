import React, { useState } from 'react';
import { Users, TrendingUp, AlertTriangle, Calendar, Eye, Settings, Download } from 'lucide-react';
import { Person, EmotionRecord, HealthRecord } from '../../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subDays } from 'date-fns';
import { getEmotionColor } from '../../utils/faceRecognition';

interface CaregiverDashboardProps {
  people: Person[];
  emotionHistory: EmotionRecord[];
  healthRecords: HealthRecord[];
  onUpdatePerson: (person: Person) => void;
}

export default function CaregiverDashboard({ people, emotionHistory, healthRecords, onUpdatePerson }: CaregiverDashboardProps) {
  const [activeView, setActiveView] = useState<'overview' | 'emotions' | 'health' | 'people'>('overview');

  // Generate emotion trend data
  const generateEmotionTrend = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'MMM d'),
        fullDate: format(date, 'yyyy-MM-dd')
      };
    });

    return last7Days.map(day => {
      const dayEmotions = emotionHistory.filter(emotion => 
        format(new Date(emotion.timestamp), 'yyyy-MM-dd') === day.fullDate
      );

      const emotionCounts = dayEmotions.reduce((acc, emotion) => {
        acc[emotion.emotion] = (acc[emotion.emotion] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Calculate positive emotion ratio
      const positiveEmotions = ['happy', 'surprised', 'calm'];
      const totalEmotions = dayEmotions.length;
      const positiveCount = positiveEmotions.reduce((sum, emotion) => sum + (emotionCounts[emotion] || 0), 0);
      const positiveRatio = totalEmotions > 0 ? (positiveCount / totalEmotions) * 100 : 0;

      return {
        ...day,
        positiveRatio: Math.round(positiveRatio),
        totalInteractions: totalEmotions
      };
    });
  };

  // Generate emotion distribution
  const generateEmotionDistribution = () => {
    const emotionCounts = emotionHistory.reduce((acc, emotion) => {
      acc[emotion.emotion] = (acc[emotion.emotion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(emotionCounts).map(([emotion, count]) => ({
      emotion,
      count,
      color: getEmotionColor(emotion)
    }));
  };

  // Identify concerning patterns
  const getConcerns = () => {
    const concerns: string[] = [];
    
    // Check for recent negative emotions
    const recentEmotions = emotionHistory.slice(-10);
    const negativeCount = recentEmotions.filter(e => ['sad', 'angry', 'confused'].includes(e.emotion)).length;
    if (negativeCount > 6) {
      concerns.push('High frequency of negative emotions detected');
    }

    // Check for missing health records
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayHealth = healthRecords.filter(r => format(new Date(r.timestamp), 'yyyy-MM-dd') === today);
    if (todayHealth.length === 0) {
      concerns.push('No health records logged today');
    }

    // Check for low mood scores
    const recentMoodRecords = healthRecords
      .filter(r => r.type === 'mood')
      .slice(-5);
    const lowMoodCount = recentMoodRecords.filter(r => (r.value as number) < 4).length;
    if (lowMoodCount > 2) {
      concerns.push('Multiple low mood scores recently');
    }

    return concerns;
  };

  const emotionTrend = generateEmotionTrend();
  const emotionDistribution = generateEmotionDistribution();
  const concerns = getConcerns();

  const views = [
    { key: 'overview', label: 'Overview', icon: Eye },
    { key: 'emotions', label: 'Emotions', icon: TrendingUp },
    { key: 'health', label: 'Health', icon: Calendar },
    { key: 'people', label: 'People', icon: Users }
  ] as const;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Caregiver Dashboard</h2>
            <p className="text-indigo-100 mt-1">Monitor patient well-being and activities</p>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <button className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          {views.map(view => {
            const Icon = view.icon;
            return (
              <button
                key={view.key}
                onClick={() => setActiveView(view.key)}
                className={`flex-1 flex items-center justify-center px-3 py-2 rounded-md transition-all ${
                  activeView === view.key
                    ? 'bg-white text-indigo-600 font-medium shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {view.label}
              </button>
            );
          })}
        </div>

        {/* Overview */}
        {activeView === 'overview' && (
          <div className="space-y-6">
            {/* Alerts */}
            {concerns.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                  <h3 className="text-lg font-semibold text-red-900">Attention Required</h3>
                </div>
                <ul className="space-y-1">
                  {concerns.map((concern, index) => (
                    <li key={index} className="text-red-800 text-sm">• {concern}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{people.length}</div>
                <div className="text-sm text-blue-800">Known People</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{emotionHistory.length}</div>
                <div className="text-sm text-green-800">Interactions Today</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{healthRecords.length}</div>
                <div className="text-sm text-purple-800">Health Records</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round((emotionHistory.filter(e => ['happy', 'calm'].includes(e.emotion)).length / Math.max(emotionHistory.length, 1)) * 100)}%
                </div>
                <div className="text-sm text-orange-800">Positive Emotions</div>
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {[...emotionHistory]
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .slice(0, 10)
                  .map((emotion, index) => {
                    const person = emotion.personId ? people.find(p => p.id === emotion.personId) : null;
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div 
                            className="w-3 h-3 rounded-full mr-3"
                            style={{ backgroundColor: getEmotionColor(emotion.emotion) }}
                          />
                          <div>
                            <div className="font-medium">
                              {person ? `${person.name} appeared ${emotion.emotion}` : `Someone appeared ${emotion.emotion}`}
                            </div>
                            <div className="text-sm text-gray-600">
                              Confidence: {Math.round(emotion.confidence * 100)}%
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {format(new Date(emotion.timestamp), 'h:mm a')}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* Emotions View */}
        {activeView === 'emotions' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Emotion Trends (Last 7 Days)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={emotionTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="positiveRatio" stroke="#10B981" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Emotion Distribution</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={emotionDistribution}
                        dataKey="count"
                        nameKey="emotion"
                        cx="50%"
                        cy="50%"
                        outerRadius={60}
                      >
                        {emotionDistribution.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Emotion Legend</h3>
                <div className="space-y-2">
                  {emotionDistribution.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div 
                          className="w-4 h-4 rounded-full mr-3"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="capitalize">{entry.emotion}</span>
                      </div>
                      <span className="text-gray-600">{entry.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Health View */}
        {activeView === 'health' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['mood', 'medication', 'activity', 'sleep'].map(type => {
                const records = healthRecords.filter(r => r.type === type);
                const todayRecords = records.filter(r => 
                  format(new Date(r.timestamp), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
                );
                
                return (
                  <div key={type} className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-gray-900">{todayRecords.length}</div>
                    <div className="text-sm text-gray-600 capitalize">{type} Records Today</div>
                    <div className="text-xs text-gray-500 mt-1">Total: {records.length}</div>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Recent Health Records</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {healthRecords
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .slice(0, 15)
                  .map(record => (
                    <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium capitalize">
                          {record.type}: {record.value}
                          {record.type === 'mood' && '/10'}
                          {record.type === 'activity' && ' minutes'}
                          {record.type === 'sleep' && ' hours'}
                        </div>
                        {record.notes && (
                          <div className="text-sm text-gray-600">{record.notes}</div>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(record.timestamp), 'MMM d, h:mm a')}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* People View */}
        {activeView === 'people' && (
          <div className="space-y-4">
            {people.map(person => (
              <div key={person.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold">{person.name}</h3>
                    <p className="text-gray-600">{person.relationship}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">{person.notes.length} notes</div>
                    {person.lastSeen && (
                      <div className="text-xs text-gray-400">
                        Last seen: {format(new Date(person.lastSeen), 'MMM d, h:mm a')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent emotions for this person */}
                <div className="mb-3">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Emotions:</h4>
                  <div className="flex flex-wrap gap-1">
                    {person.emotionHistory.slice(-5).map((emotion, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 rounded-full text-xs text-white"
                        style={{ backgroundColor: getEmotionColor(emotion.emotion) }}
                      >
                        {emotion.emotion}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Recent notes */}
                {person.notes.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Latest Note:</h4>
                    <div className="text-sm text-gray-600 bg-white p-2 rounded">
                      {person.notes[person.notes.length - 1].content}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {people.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No people registered yet</p>
                <p className="text-sm">People will appear here as they are recognized by the camera</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}