import React, { useState } from 'react';
import { Heart, Activity, Moon, Pill, Plus, TrendingUp, Calendar } from 'lucide-react';
import { HealthRecord } from '../../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays } from 'date-fns';

interface HealthDashboardProps {
  healthRecords: HealthRecord[];
  onAddRecord: (record: Omit<HealthRecord, 'id'>) => void;
}

export default function HealthDashboard({ healthRecords, onAddRecord }: HealthDashboardProps) {
  const [activeTab, setActiveTab] = useState<'mood' | 'medication' | 'activity' | 'sleep'>('mood');
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [newRecord, setNewRecord] = useState({
    type: 'mood' as HealthRecord['type'],
    value: '',
    notes: ''
  });

  // Generate chart data for the last 7 days
  const generateChartData = (type: HealthRecord['type']) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'MMM d'),
        fullDate: format(date, 'yyyy-MM-dd')
      };
    });

    return last7Days.map(day => {
      const dayRecords = healthRecords.filter(record => 
        record.type === type && 
        format(new Date(record.timestamp), 'yyyy-MM-dd') === day.fullDate
      );

      let value = 0;
      if (type === 'mood') {
        // Average mood score (1-10)
        const moodValues = dayRecords.map(r => typeof r.value === 'number' ? r.value : parseInt(r.value as string, 10));
        value = moodValues.length > 0 ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length : 0;
      } else if (type === 'activity') {
        // Sum activity minutes
        value = dayRecords.reduce((sum, r) => sum + (typeof r.value === 'number' ? r.value : parseInt(r.value as string, 10) || 0), 0);
      } else if (type === 'sleep') {
        // Average sleep hours
        const sleepValues = dayRecords.map(r => typeof r.value === 'number' ? r.value : parseFloat(r.value as string));
        value = sleepValues.length > 0 ? sleepValues.reduce((a, b) => a + b, 0) / sleepValues.length : 0;
      } else {
        // Medication count
        value = dayRecords.length;
      }

      return {
        ...day,
        value: Math.round(value * 10) / 10
      };
    });
  };

  const handleAddRecord = () => {
    if (!newRecord.value) return;

    onAddRecord({
      type: newRecord.type,
      value: newRecord.type === 'sleep' ? parseFloat(newRecord.value) : 
             newRecord.type === 'medication' ? newRecord.value :
             parseInt(newRecord.value, 10),
      timestamp: new Date().toISOString(),
      notes: newRecord.notes
    });

    setNewRecord({ type: 'mood', value: '', notes: '' });
    setIsAddingRecord(false);
  };

  const tabs = [
    { key: 'mood', label: 'Mood', icon: Heart, color: 'text-pink-600', bg: 'bg-pink-100' },
    { key: 'medication', label: 'Medication', icon: Pill, color: 'text-blue-600', bg: 'bg-blue-100' },
    { key: 'activity', label: 'Activity', icon: Activity, color: 'text-green-600', bg: 'bg-green-100' },
    { key: 'sleep', label: 'Sleep', icon: Moon, color: 'text-purple-600', bg: 'bg-purple-100' }
  ] as const;

  const currentTab = tabs.find(tab => tab.key === activeTab)!;
  const chartData = generateChartData(activeTab);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-green-600 to-teal-600 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white flex items-center">
              <Activity className="w-6 h-6 mr-2" />
              Health & Well-being
            </h2>
            <p className="text-green-100 mt-1">Track your daily health metrics</p>
          </div>
          <button
            onClick={() => setIsAddingRecord(true)}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Record
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex items-center justify-center px-3 py-2 rounded-md transition-all ${
                  activeTab === tab.key
                    ? `${tab.bg} ${tab.color} font-medium`
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Chart */}
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <TrendingUp className={`w-5 h-5 mr-2 ${currentTab.color}`} />
            <h3 className="text-lg font-semibold">7-Day {currentTab.label} Trend</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {activeTab === 'medication' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={currentTab.color.replace('text-', '#')} />
                </BarChart>
              ) : (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke={currentTab.color.replace('text-', '#')} 
                    strokeWidth={3}
                    dot={{ fill: currentTab.color.replace('text-', '#'), r: 6 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Records */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Recent {currentTab.label} Records
          </h3>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {healthRecords
              .filter(record => record.type === activeTab)
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .slice(0, 10)
              .map(record => (
                <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">
                      {activeTab === 'mood' ? `Mood: ${record.value}/10` :
                       activeTab === 'medication' ? `Medication: ${record.value}` :
                       activeTab === 'activity' ? `${record.value} minutes` :
                       `${record.value} hours`}
                    </div>
                    {record.notes && (
                      <div className="text-sm text-gray-600 mt-1">{record.notes}</div>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {format(new Date(record.timestamp), 'MMM d, h:mm a')}
                  </div>
                </div>
              ))}
            
            {healthRecords.filter(record => record.type === activeTab).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <div className={`w-12 h-12 ${currentTab.bg} rounded-full flex items-center justify-center mx-auto mb-3`}>
                  <currentTab.icon className={`w-6 h-6 ${currentTab.color}`} />
                </div>
                <p>No {currentTab.label.toLowerCase()} records yet</p>
                <p className="text-sm">Start tracking your {currentTab.label.toLowerCase()} today</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Record Modal */}
      {isAddingRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add {currentTab.label} Record</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Record Type
                </label>
                <select
                  value={newRecord.type}
                  onChange={(e) => setNewRecord({ ...newRecord, type: e.target.value as HealthRecord['type'] })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {tabs.map(tab => (
                    <option key={tab.key} value={tab.key}>{tab.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {newRecord.type === 'mood' ? 'Mood (1-10)' :
                   newRecord.type === 'medication' ? 'Medication Name' :
                   newRecord.type === 'activity' ? 'Minutes' :
                   'Hours'}
                </label>
                <input
                  type={newRecord.type === 'medication' ? 'text' : 'number'}
                  step={newRecord.type === 'sleep' ? '0.5' : '1'}
                  min={newRecord.type === 'mood' ? '1' : '0'}
                  max={newRecord.type === 'mood' ? '10' : undefined}
                  value={newRecord.value}
                  onChange={(e) => setNewRecord({ ...newRecord, value: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder={
                    newRecord.type === 'mood' ? 'Rate your mood from 1-10' :
                    newRecord.type === 'medication' ? 'Enter medication name' :
                    newRecord.type === 'activity' ? 'Minutes of activity' :
                    'Hours of sleep'
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none h-20"
                  placeholder="Add any additional notes..."
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setIsAddingRecord(false)}
                className="flex-1 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddRecord}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}