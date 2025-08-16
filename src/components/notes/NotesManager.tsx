import React, { useState, useEffect } from 'react';
import { Plus, Search, Mic, MicOff, User, Calendar, MessageSquare } from 'lucide-react';
import { Person, Note } from '../../types';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { format } from 'date-fns';

interface NotesManagerProps {
  people: Person[];
  onUpdatePerson: (person: Person) => void;
}

export default function NotesManager({ people, onUpdatePerson }: NotesManagerProps) {
  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [newNote, setNewNote] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const { isSupported, isListening, transcript, startListening, stopListening, resetTranscript } = useSpeechRecognition();

  const selectedPerson = people.find(p => p.id === selectedPersonId);
  const filteredPeople = people.filter(person =>
    person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.relationship.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (transcript && isListening) {
      setNewNote(transcript);
    }
  }, [transcript, isListening]);

  const handleAddNote = () => {
    if (!selectedPerson || (!newNote.trim() && !transcript.trim())) return;

    const noteContent = newNote.trim() || transcript.trim();
    const note: Note = {
      id: Date.now().toString(),
      content: noteContent,
      timestamp: new Date().toISOString(),
      type: transcript ? 'voice' : 'text'
    };

    const updatedPerson: Person = {
      ...selectedPerson,
      notes: [...selectedPerson.notes, note]
    };

    onUpdatePerson(updatedPerson);
    setNewNote('');
    resetTranscript();
    setIsAddingNote(false);
  };

  const handleVoiceNote = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
        <h2 className="text-xl font-semibold text-white flex items-center">
          <MessageSquare className="w-6 h-6 mr-2" />
          Memory Notes
        </h2>
        <p className="text-purple-100 mt-1">Keep track of important details about people you know</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search people..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* People List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPeople.map(person => (
            <button
              key={person.id}
              onClick={() => setSelectedPersonId(person.id)}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                selectedPersonId === person.id
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{person.name}</h3>
                  <p className="text-sm text-gray-600">{person.relationship}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">{person.notes.length} notes</div>
                  {person.lastSeen && (
                    <div className="text-xs text-gray-400">
                      Last seen: {format(new Date(person.lastSeen), 'MMM d')}
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Selected Person Details */}
        {selectedPerson && (
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <User className="w-5 h-5 mr-2 text-gray-600" />
                <h3 className="text-lg font-semibold">{selectedPerson.name}</h3>
                <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                  {selectedPerson.relationship}
                </span>
              </div>
              <button
                onClick={() => setIsAddingNote(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Note
              </button>
            </div>

            {/* Add New Note */}
            {isAddingNote && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Add new note</h4>
                  <div className="flex space-x-2">
                    {isSupported && (
                      <button
                        onClick={handleVoiceNote}
                        className={`p-2 rounded-lg transition-colors ${
                          isListening
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                        }`}
                      >
                        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
                
                <textarea
                  value={newNote || transcript}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Write something about this person or use voice input..."
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                
                <div className="flex justify-end space-x-2 mt-3">
                  <button
                    onClick={() => {
                      setIsAddingNote(false);
                      setNewNote('');
                      resetTranscript();
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddNote}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Save Note
                  </button>
                </div>

                {isListening && (
                  <div className="mt-2 text-sm text-blue-600">
                    🎤 Listening... Speak now
                  </div>
                )}
              </div>
            )}

            {/* Notes List */}
            <div className="space-y-3">
              {selectedPerson.notes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>No notes yet</p>
                  <p className="text-sm">Add your first note to remember important details</p>
                </div>
              ) : (
                selectedPerson.notes
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map(note => (
                    <div key={note.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {note.type === 'voice' && <Mic className="w-4 h-4 text-purple-600" />}
                          <span className="text-sm text-gray-500">
                            {format(new Date(note.timestamp), 'MMM d, yyyy at h:mm a')}
                          </span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          note.type === 'voice'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {note.type}
                        </span>
                      </div>
                      <p className="text-gray-900">{note.content}</p>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}