import React, { useState, useCallback } from 'react';
import { Camera, MessageSquare, Activity, BarChart3, LogOut, Menu, X } from 'lucide-react';
import LoginScreen from './components/auth/LoginScreen';
import CameraView from './components/camera/CameraView';
import NotesManager from './components/notes/NotesManager';
import HealthDashboard from './components/health/HealthDashboard';
import CaregiverDashboard from './components/caregiver/CaregiverDashboard';
import PatientDashboard from './components/dashboard/PatientDashboard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Person, EmotionRecord, HealthRecord, User } from './types';

function App() {
  const [user, setUser] = useLocalStorage<User | null>('dementiaApp_user', null);
  const [people, setPeople] = useLocalStorage<Person[]>('dementiaApp_people', [
    {
      id: '1',
      name: 'Sarah Johnson',
      relationship: 'Daughter',
      notes: [
        {
          id: '1',
          content: 'Lives in Portland, works as a teacher. Visits every weekend.',
          timestamp: new Date().toISOString(),
          type: 'text'
        }
      ],
      lastSeen: new Date().toISOString(),
      emotionHistory: []
    },
    {
      id: '2',
      name: 'Dr. Williams',
      relationship: 'Doctor',
      notes: [
        {
          id: '2',
          content: 'Regular family physician. Appointment every 3 months.',
          timestamp: new Date().toISOString(),
          type: 'text'
        }
      ],
      emotionHistory: []
    }
  ]);
  const [emotionHistory, setEmotionHistory] = useLocalStorage<EmotionRecord[]>('dementiaApp_emotions', []);
  const [healthRecords, setHealthRecords] = useLocalStorage<HealthRecord[]>('dementiaApp_health', []);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'camera' | 'notes' | 'health' | 'monitor'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogin = useCallback((userData: User) => {
    setUser(userData);
  }, [setUser]);

  const handleLogout = useCallback(() => {
    setUser(null);
    setActiveTab('dashboard');
  }, [setUser]);

  const handleEmotionDetected = useCallback((emotion: EmotionRecord) => {
    setEmotionHistory(prev => [...prev, emotion]);
    
    // Update person's emotion history if person is recognized
    if (emotion.personId) {
      setPeople(prev => prev.map(person => 
        person.id === emotion.personId 
          ? { ...person, emotionHistory: [...person.emotionHistory, emotion] }
          : person
      ));
    }
  }, [setEmotionHistory, setPeople]);

  const handlePersonSeen = useCallback((personId: string) => {
    setPeople(prev => prev.map(person => 
      person.id === personId 
        ? { ...person, lastSeen: new Date().toISOString() }
        : person
    ));
  }, [setPeople]);

  const handleUpdatePerson = useCallback((updatedPerson: Person) => {
    setPeople(prev => prev.map(person => 
      person.id === updatedPerson.id ? updatedPerson : person
    ));
  }, [setPeople]);

  const handleAddHealthRecord = useCallback((record: Omit<HealthRecord, 'id'>) => {
    const newRecord: HealthRecord = {
      ...record,
      id: Date.now().toString()
    };
    setHealthRecords(prev => [...prev, newRecord]);
  }, [setHealthRecords]);

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const tabs = user.role === 'patient' ? [
    { key: 'dashboard', label: 'Home', icon: BarChart3 },
    { key: 'camera', label: 'Camera', icon: Camera },
    { key: 'notes', label: 'Notes', icon: MessageSquare },
    { key: 'health', label: 'Health', icon: Activity }
  ] : [
    { key: 'dashboard', label: 'Home', icon: BarChart3 },
    { key: 'monitor', label: 'Monitor', icon: BarChart3 },
    { key: 'camera', label: 'Camera', icon: Camera },
    { key: 'notes', label: 'Notes', icon: MessageSquare },
    { key: 'health', label: 'Health', icon: Activity }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div className="ml-3">
                <h1 className="text-xl font-bold text-gray-900">Memory Care</h1>
                <p className="text-sm text-gray-500">
                  {user.role === 'patient' ? 'Patient Portal' : 'Caregiver Dashboard'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              
              <button
                onClick={handleLogout}
                className="hidden md:flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-3">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user.role}</p>
            </div>
            <div className="border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-3 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-2xl shadow-lg p-4">
              <div className="space-y-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => {
                        setActiveTab(tab.key as any);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-all ${
                        activeTab === tab.key
                          ? user.role === 'patient'
                            ? 'bg-blue-100 text-blue-700 font-medium'
                            : 'bg-indigo-100 text-indigo-700 font-medium'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {activeTab === 'dashboard' && user.role === 'patient' && (
              <PatientDashboard 
                user={user}
                people={people}
                emotionHistory={emotionHistory}
                healthRecords={healthRecords}
              />
            )}

            {activeTab === 'dashboard' && user.role === 'caregiver' && (
              <CaregiverDashboard
                people={people}
                emotionHistory={emotionHistory}
                healthRecords={healthRecords}
                onUpdatePerson={handleUpdatePerson}
              />
            )}

            {activeTab === 'monitor' && user.role === 'caregiver' && (
              <CaregiverDashboard
                people={people}
                emotionHistory={emotionHistory}
                healthRecords={healthRecords}
                onUpdatePerson={handleUpdatePerson}
              />
            )}

            {activeTab === 'camera' && (
              <CameraView
                people={people}
                onEmotionDetected={handleEmotionDetected}
                onPersonSeen={handlePersonSeen}
              />
            )}

            {activeTab === 'notes' && (
              <NotesManager
                people={people}
                onUpdatePerson={handleUpdatePerson}
              />
            )}

            {activeTab === 'health' && (
              <HealthDashboard
                healthRecords={healthRecords}
                onAddRecord={handleAddHealthRecord}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;