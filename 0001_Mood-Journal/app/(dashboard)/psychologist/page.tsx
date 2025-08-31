'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PsychologistPage() {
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
            Contact Psychologist
          </h1>

          {user && (
            <div className="mb-6">
              <p className="text-gray-600">
                Hello, <span className="font-semibold">{user.email}</span>!
              </p>
            </div>
          )}

          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-blue-900 mb-2">
                Professional Support Available
              </h2>
              <p className="text-blue-800 mb-4">
                Connect with licensed psychologists and mental health professionals for personalized support.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded border">
                  <h3 className="font-semibold text-gray-900">Schedule Consultation</h3>
                  <p className="text-gray-600 text-sm">Book a session with a psychologist</p>
                  <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Book Now
                  </button>
                </div>
                <div className="bg-white p-4 rounded border">
                  <h3 className="font-semibold text-gray-900">Emergency Support</h3>
                  <p className="text-gray-600 text-sm">Immediate help when you need it most</p>
                  <button className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                    Get Help Now
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-green-900 mb-2">
                Crisis Resources
              </h2>
              <p className="text-green-800 mb-4">
                If you're in crisis, please reach out to these emergency services:
              </p>
              <ul className="list-disc list-inside text-green-800 space-y-1">
                <li>National Suicide Prevention Lifeline: 988</li>
                <li>Crisis Text Line: Text HOME to 741741</li>
                <li>Emergency Services: 911</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
