'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { ArrowLeft, Heart, MessageCircle, Share } from 'lucide-react';
import Link from 'next/link';
import PageTurner from '@/components/PageTurner';

export default function PublicJournalsPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Mock data for public journals
  const publicJournals = [
    {
      id: 1,
      author: 'Anonymous',
      mood: 'Happy',
      content: 'Today was an amazing day! I finally achieved my goal of running 5km without stopping. The weather was perfect and I felt so accomplished. The weather was perfect and I felt so accomplished.',
      likes: 12,
      comments: 3,
      timestamp: '2 hours ago'
    },
    {
      id: 2,
      author: 'Anonymous',
      mood: 'Reflective',
      content: 'Sometimes I wonder about the choices I\'ve made in life. But then I remember that every experience has shaped who I am today.',
      likes: 8,
      comments: 5,
      timestamp: '4 hours ago'
    },
    {
      id: 3,
      author: 'Anonymous',
      mood: 'Grateful',
      content: 'Gratitude journal entry: I\'m thankful for my family, my health, and the opportunity to pursue my dreams. Life is beautiful.',
      likes: 15,
      comments: 7,
      timestamp: '6 hours ago'
    }
  ];

  // Split journal contents into pages for PageTurner
  const journalPages = publicJournals.map(journal => ({
    ...journal,
    pages: journal.content.match(/(.|[\r\n]){1,1000}/g) || [journal.content]
  }));

  const [currentJournalIndex, setCurrentJournalIndex] = useState(0);

  const currentJournal = journalPages[currentJournalIndex];

  const goNextJournal = () => {
    if (currentJournalIndex < journalPages.length - 1) {
      setCurrentJournalIndex(currentJournalIndex + 1);
    }
  };

  const goPrevJournal = () => {
    if (currentJournalIndex > 0) {
      setCurrentJournalIndex(currentJournalIndex - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-6">
            <Link href="/journal" className="flex items-center text-indigo-600 hover:text-indigo-800">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Journal
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Public Journals
          </h1>

          {user && (
            <div className="mb-6">
              <p className="text-gray-600">
                Hello, <span className="font-semibold">{user.email}</span>!
              </p>
            </div>
          )}

          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={goPrevJournal}
                disabled={currentJournalIndex === 0}
                className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous Journal
              </button>
              <span className="text-sm text-gray-600">
                Journal {currentJournalIndex + 1} of {journalPages.length}
              </span>
              <button
                onClick={goNextJournal}
                disabled={currentJournalIndex === journalPages.length - 1}
                className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Journal
              </button>
            </div>
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-semibold">
                      {currentJournal.author.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{currentJournal.author}</p>
                    <p className="text-sm text-gray-500">{currentJournal.timestamp}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  currentJournal.mood === 'Happy' ? 'bg-green-100 text-green-800' :
                  currentJournal.mood === 'Reflective' ? 'bg-blue-100 text-blue-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {currentJournal.mood}
                </span>
              </div>

              <PageTurner pages={currentJournal.pages} />

              <div className="flex items-center space-x-6 mt-4">
                <button className="flex items-center space-x-2 text-gray-600 hover:text-red-600">
                  <Heart className="w-5 h-5" />
                  <span>{currentJournal.likes}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-600">
                  <MessageCircle className="w-5 h-5" />
                  <span>{currentJournal.comments}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-green-600">
                  <Share className="w-5 h-5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
