import React, { useState } from 'react';
import { User, Shield, Heart } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: { id: string; name: string; role: 'patient' | 'caregiver' }) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<'patient' | 'caregiver'>('patient');
  const [passcode, setPasscode] = useState('');
  const [name, setName] = useState('');

  const handleLogin = () => {
    if (selectedRole === 'patient' || (selectedRole === 'caregiver' && passcode === '1234')) {
      onLogin({
        id: Date.now().toString(),
        name: name || (selectedRole === 'patient' ? 'Patient' : 'Caregiver'),
        role: selectedRole
      });
    } else {
      alert('Invalid passcode for caregiver access');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-blue-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Heart className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Memory Care</h1>
          <p className="text-gray-600">Helping you remember what matters most</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole('patient')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedRole === 'patient'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <User className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">Patient</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('caregiver')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedRole === 'caregiver'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Shield className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">Caregiver</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              placeholder="Enter your name"
            />
          </div>

          {selectedRole === 'caregiver' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Caregiver Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                placeholder="Enter passcode (1234)"
              />
            </div>
          )}

          <button
            onClick={handleLogin}
            className={`w-full p-4 rounded-xl text-white font-semibold text-lg transition-all ${
              selectedRole === 'patient'
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            Continue as {selectedRole === 'patient' ? 'Patient' : 'Caregiver'}
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Patient access: No passcode required<br />
            Caregiver access: Passcode required
          </p>
        </div>
      </div>
    </div>
  );
}