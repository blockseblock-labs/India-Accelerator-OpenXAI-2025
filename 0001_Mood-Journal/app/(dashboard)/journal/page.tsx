'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import {
  UserCheck,
  BookOpen,
  Users,
  Brain,
  User,
  TrendingUp,
  BarChart3,
  Save,
  Sparkles,
  LogOut
} from 'lucide-react';
import AIFriend from '@/components/AIFriend';
import MoodTrendChart from '@/components/MoodTrendChart';
import AIInsightsPanel from '@/components/AIInsightsPanel';
import ContextualSuggestions from '@/components/ContextualSuggestions';
import PageTurner from '@/components/PageTurner';

// Main component with refined layout and calming color scheme
export default function JournalPage() {
  const { signOut } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [journalStreak, setJournalStreak] = useState<number>(7);
  const [journalEntry, setJournalEntry] = useState<string>('');
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [visibility, setVisibility] = useState<string>('private');
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const journalPages = journalEntry
    ? journalEntry.match(/(.|[\r\n]){1,1000}/g) || [journalEntry]
    : [];

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };
    getUser();
  }, []);

  // Feature definitions remain the same
  const features = [
    { id: 'journal', name: 'Journal', icon: BookOpen, description: 'Write your daily journal entry', fakeContent: 'Today I felt grateful for the sunshine and the support of my friends.' },
    { id: 'insights', name: 'AI Insights', icon: Brain, description: 'Get AI-powered insights', fakeContent: 'Your mood tends to improve on days you engage in physical activity.' },
    { id: 'trends', name: 'Mood Trends', icon: TrendingUp, description: 'Visualize your mood patterns', fakeContent: 'You have been feeling more positive over the last two weeks.' },
    { id: 'profile', name: 'Manage Profile', icon: User, description: 'Update your profile information', fakeContent: 'Name: Jane Doe\nEmail: jane.doe@example.com\nPreferences: Daily reminders enabled' },
    { id: 'psychologist', name: 'Contact Psychologist', icon: UserCheck, description: 'Get professional help', fakeContent: 'Dr. Smith is available for consultations on Mondays and Thursdays.' },
    { id: 'public', name: 'Read Public Journals', icon: BookOpen, description: 'Explore public journal entries', fakeContent: 'User123: Feeling hopeful about the future.' },
    { id: 'friends', name: 'Read Friends\' Journals', icon: Users, description: 'View your friends\' entries', fakeContent: 'Friend1: Had a great day at the park!' },
    { id: 'explore', name: 'Explore People', icon: Users, description: 'Find and connect with other users', fakeContent: 'Connect with people who share your interests and goals.' },
  ];
  
  // Logic functions are unchanged
  const getFirstName = (user: any) => {
    if (user?.user_metadata?.first_name) return user.user_metadata.first_name;
    if (user?.email) {
      const namePart = user.email.split('@')[0];
      return namePart.charAt(0).toUpperCase() + namePart.slice(1);
    }
    return 'User';
  };

  const handleSaveEntry = async () => {
    if (!journalEntry.trim() || !selectedMood) {
      alert('Please write a journal entry and select your mood before saving.');
      return;
    }
    try {
      const { data, error } = await supabase.from('journal_entries').insert({ user_id: user.id, mood: selectedMood, content: journalEntry }).select().single();
      if (error) throw error;
      setSavedEntryId(data.id);
      setShowSuggestions(true);
      setJournalEntry('');
      setSelectedMood('');
      setJournalStreak(prev => prev + 1);
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('Failed to save journal entry. Please try again.');
    }
  };

  // Loading state with a calmer color
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-lg text-slate-600">Loading your journal...</p>
        </div>
      </div>
    );
  }
  
  // A consistent, reusable card component for a clean look
  const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/50 p-6 ${className}`}>
      {children}
    </div>
  );

  // Render function for different feature views
  const renderFeatureContent = () => {
    const feature = features.find(f => f.id === activeFeature);
    if (!feature) {
      return (
        <div className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center h-full flex items-center justify-center">
          <p className="text-slate-500">Select a feature from the menu to get started.</p>
        </div>
      );
    }
    return (
      <Card>
        <div className="flex items-center mb-5">
          <feature.icon className="w-6 h-6 mr-3 text-teal-600" />
          <h2 className="text-xl font-semibold text-slate-800">{feature.name}</h2>
        </div>
        <p className="text-slate-600 whitespace-pre-wrap">{feature.fakeContent}</p>
      </Card>
    );
  };

  // Main JSX for the page layout
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-cyan-50 font-sans">
      <div className="max-w-screen-xl mx-auto py-8 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* --- LEFT SIDEBAR: PROFILE & NAVIGATION --- */}
          <aside className="lg:col-span-3 space-y-8">
            <Card>
              <h1 className="text-2xl font-bold text-slate-800">Welcome, {getFirstName(user)}!</h1>
              <p className="text-slate-500 text-sm mt-1">Ready for today's reflection?</p>
              <div className="mt-5 bg-gradient-to-r from-amber-400 to-orange-400 rounded-xl px-4 py-3 text-white shadow-md">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <p className="text-xs font-semibold opacity-90">Journal Streak</p>
                    <p className="text-lg font-bold">{journalStreak} days</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold mb-4 text-slate-700">Menu</h3>
              <nav className="flex flex-col space-y-2">
                {features.map(({ id, name, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveFeature(id)} className={`flex items-center p-3 rounded-lg text-left transition-all duration-200 group ${activeFeature === id ? 'bg-teal-500 text-white shadow-md' : 'hover:bg-slate-100'}`}>
                    <Icon className={`w-5 h-5 mr-3 transition-colors ${activeFeature === id ? 'text-white' : 'text-teal-600'}`} />
                    <span className={`font-medium text-sm transition-colors ${activeFeature === id ? 'text-white' : 'text-slate-700 group-hover:text-slate-800'}`}>{name}</span>
                  </button>
                ))}
                <button onClick={signOut} className="flex items-center p-3 rounded-lg text-left transition-all duration-200 group hover:bg-slate-100 mt-4 border-t border-slate-200 pt-3">
                  <LogOut className="w-5 h-5 mr-3 text-slate-500" />
                  <span className="font-medium text-sm text-slate-600 group-hover:text-slate-800">Sign Out</span>
                </button>
              </nav>
            </Card>
          </aside>

          {/* --- MIDDLE CONTENT: JOURNAL OR FEATURE VIEW --- */}
          <main className="lg:col-span-6 space-y-8">
            {(!activeFeature || activeFeature === 'journal') ? (
              <>
                <Card>
                  <div className="flex items-center mb-5">
                    <Sparkles className="w-6 h-6 text-teal-600 mr-3" />
                    <h2 className="text-xl font-semibold text-slate-800">Today's Journal Entry</h2>
                  </div>
                  <textarea
                    value={journalEntry}
                    onChange={(e) => setJournalEntry(e.target.value)}
                    placeholder="Let your thoughts flow..."
                    className="w-full h-96 p-4 border bg-white/50 border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none transition"
                  />
                  {journalPages.length > 1 && <PageTurner pages={journalPages} className="my-4" />}
                  <div className="mt-5 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center space-x-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Mood</label>
                        <select value={selectedMood} onChange={(e) => setSelectedMood(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 transition">
                          <option value="">Select...</option>
                          <option value="very-happy">Very Happy</option>
                          <option value="happy">Happy</option>
                          <option value="neutral">Neutral</option>
                          <option value="sad">Sad</option>
                          <option value="very-sad">Very Sad</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Visibility</label>
                        <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 transition">
                          <option value="private">Private</option>
                          <option value="public">Public</option>
                          <option value="friends">Friends</option>
                        </select>
                      </div>
                    </div>
                    <button onClick={handleSaveEntry} disabled={!journalEntry.trim() || !selectedMood} className="flex items-center px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold rounded-lg hover:from-teal-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg transform hover:scale-105">
                      <Save className="w-4 h-4 mr-2" /> Save Entry
                    </button>
                  </div>
                </Card>
                {showSuggestions && savedEntryId && <ContextualSuggestions entryId={savedEntryId} mood={selectedMood} onDismiss={() => setShowSuggestions(false)} />}
              </>
            ) : (
              renderFeatureContent()
            )}
          </main>

          {/* --- RIGHT SIDEBAR: AI & STATS --- */}
          <aside className="lg:col-span-3 space-y-8">
            <AIFriend journalEntry={journalEntry} selectedMood={selectedMood} userData={{ firstName: getFirstName(user), journalStreak }} />
            <Card>
              <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-700">
                <BarChart3 className="w-5 h-5 mr-3 text-teal-600" /> Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-100/70 rounded-lg">
                  <span className="text-slate-600 text-sm">Today's Mood</span>
                  <span className="font-semibold capitalize text-teal-700">{selectedMood || 'Not set'}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-100/70 rounded-lg">
                  <span className="text-slate-600 text-sm">Entry Length</span>
                  <span className="font-semibold text-teal-700">{journalEntry.length} chars</span>
                </div>
              </div>
            </Card>
            <Card>
              <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-700">
                <TrendingUp className="w-5 h-5 mr-3 text-teal-600" /> Mood Trends
              </h3>
              <MoodTrendChart timeRange={7} onTimeRangeChange={() => {}} />
            </Card>
          </aside>

        </div>
      </div>
    </div>
  );
}