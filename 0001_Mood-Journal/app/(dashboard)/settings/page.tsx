"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Profile {
    username: string;
    is_public: boolean;
}

export default function SettingsPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Form state
    const [username, setUsername] = useState('');
    const [isPublic, setIsPublic] = useState(false);

    const fetchProfile = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/user/profile');
            if (!response.ok) throw new Error('Failed to fetch profile');
            const { profile: fetchedProfile } = await response.json();
            setProfile(fetchedProfile);
            // Initialize form state
            setUsername(fetchedProfile.username || '');
            setIsPublic(fetchedProfile.is_public || false);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch('/api/user/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, is_public: isPublic }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update profile');
            }

            setSuccess('Profile updated successfully!');
            await fetchProfile(); // Refresh profile data

        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-2xl mx-auto pb-12">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-foreground">Settings</h1>
                    <Link href="/" className="text-sm font-medium text-primary hover:underline">
                        &larr; Back to Journal
                    </Link>
                </header>

                <main className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                    {isLoading && <p>Loading settings...</p>}
                    {!isLoading && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium">Public Username</label>
                                <input 
                                    type="text" 
                                    id="username"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    placeholder="e.g., Quiet_Oak_123"
                                    className="mt-1 w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                                <p className="text-xs text-muted-foreground mt-1">This will be visible on your public profile. 3 characters minimum.</p>
                            </div>

                            <div className="flex items-center space-x-3">
                                <input 
                                    type="checkbox" 
                                    id="isPublic"
                                    checked={isPublic}
                                    onChange={e => setIsPublic(e.target.checked)}
                                    className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
                                />
                                <label htmlFor="isPublic" className="text-sm font-medium">Make Profile Public</label>
                            </div>

                            {profile?.is_public && profile?.username && (
                                <div className="text-sm text-muted-foreground">
                                    Your public profile is available at: 
                                    <Link href={`/public/${profile.username}`} className="text-primary hover:underline ml-1">
                                        {`/public/${profile.username}`}
                                    </Link>
                                </div>
                            )}

                            <button 
                                type="submit"
                                disabled={username.length < 3}
                                className="w-full py-2 px-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 disabled:opacity-50"
                            >
                                Save Changes
                            </button>

                            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                            {success && <p className="text-green-500 text-sm text-center">{success}</p>}
                        </form>
                    )}
                </main>
            </div>
        </div>
    );
}