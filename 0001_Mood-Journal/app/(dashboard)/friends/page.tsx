"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Profile {
    id: string;
    username: string;
}

interface FriendRequest {
    id: number;
    sender_id: string;
    receiver_id: string;
    status: string;
    created_at: string;
    sender?: Profile; // Populated by API
    receiver?: Profile; // Populated by API
}

interface MoodGlimpse {
    user_id: string;
    username: string;
    mood: string;
    content: string;
    created_at: string;
}

export default function FriendsPage() {
    const [searchUsername, setSearchUsername] = useState('');
    const [searchResult, setSearchResult] = useState<Profile | null>(null);
    const [searchError, setSearchError] = useState<string | null>(null);

    const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
    const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);
    const [myFriends, setMyFriends] = useState<Profile[]>([]);
    const [moodGlimpses, setMoodGlimpses] = useState<MoodGlimpse[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchFriendsData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [requestsRes, friendsRes, glimpsesRes] = await Promise.all([
                fetch('/api/friends/requests'),
                fetch('/api/friends'),
                fetch('/api/friends/mood-glimpses'),
            ]);

            const requestsData = await requestsRes.json();
            const friendsData = await friendsRes.json();
            const glimpsesData = await glimpsesRes.json();

            if (!requestsRes.ok) throw new Error(requestsData.error || 'Failed to fetch requests');
            if (!friendsRes.ok) throw new Error(friendsData.error || 'Failed to fetch friends');
            if (!glimpsesRes.ok) throw new Error(glimpsesData.error || 'Failed to fetch mood glimpses');

            setSentRequests(requestsData.sent_requests);
            setReceivedRequests(requestsData.received_requests);
            setMyFriends(friendsData.friends);
            setMoodGlimpses(glimpsesData.glimpses);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFriendsData();
    }, [fetchFriendsData]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setSearchResult(null);
        setSearchError(null);
        if (!searchUsername.trim()) return;

        try {
            const response = await fetch(`/api/public/profiles/${searchUsername}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'User not found');
            }
            setSearchResult(data.profile);
        } catch (err: any) {
            setSearchError(err.message);
        }
    };

    const handleSendRequest = async (receiverUsername: string) => {
        try {
            const response = await fetch('/api/friends/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ receiver_username: receiverUsername }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to send request');
            alert(data.message || 'Friend request sent!');
            fetchFriendsData(); // Refresh data
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleRequestAction = async (requestId: number, action: 'accept' | 'reject') => {
        try {
            const response = await fetch(`/api/friends/requests/${requestId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || `Failed to ${action} request`);
            alert(data.message || `Request ${action}ed!`);
            fetchFriendsData(); // Refresh data
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        }
    };

    if (isLoading) return <div className="p-8 bg-background text-foreground">Loading friends data...</div>;
    if (error) return <div className="p-8 bg-background text-red-500">Error: {error}</div>;

    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-4xl mx-auto pb-12">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-foreground">Friends & Community</h1>
                    <Link href="/" className="text-sm font-medium text-primary hover:underline">
                        &larr; Back to Journal
                    </Link>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Search for Users */}
                    <section className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Find Users</h2>
                        <form onSubmit={handleSearch} className="flex space-x-2 mb-4">
                            <input
                                type="text"
                                value={searchUsername}
                                onChange={e => setSearchUsername(e.target.value)}
                                placeholder="Search by username"
                                className="flex-grow px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                                Search
                            </button>
                        </form>
                        {searchError && <p className="text-red-500 text-sm">{searchError}</p>}
                        {searchResult && (
                            <div className="p-3 border border-border rounded-md flex justify-between items-center">
                                <span>{searchResult.username}</span>
                                <button 
                                    onClick={() => handleSendRequest(searchResult.username)}
                                    className="px-3 py-1 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80"
                                >
                                    Add Friend
                                </button>
                            </div>
                        )}
                    </section>

                    {/* Received Requests */}
                    <section className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Received Requests</h2>
                        {receivedRequests.length === 0 && <p className="text-muted-foreground">No pending requests.</p>}
                        <div className="space-y-3">
                            {receivedRequests.map(req => (
                                <div key={req.id} className="p-3 border border-border rounded-md flex justify-between items-center">
                                    <span>{req.sender?.username || 'Unknown User'}</span>
                                    <div className="space-x-2">
                                        <button 
                                            onClick={() => handleRequestAction(req.id, 'accept')}
                                            className="px-3 py-1 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                                        >
                                            Accept
                                        </button>
                                        <button 
                                            onClick={() => handleRequestAction(req.id, 'reject')}
                                            className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Sent Requests */}
                    <section className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Sent Requests</h2>
                        {sentRequests.length === 0 && <p className="text-muted-foreground">No sent requests.</p>}
                        <div className="space-y-3">
                            {sentRequests.map(req => (
                                <div key={req.id} className="p-3 border border-border rounded-md flex justify-between items-center">
                                    <span>{req.receiver?.username || 'Unknown User'}</span>
                                    <span className="text-sm text-muted-foreground">Pending</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* My Friends */}
                    <section className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">My Friends</h2>
                        {myFriends.length === 0 && <p className="text-muted-foreground">No friends yet.</p>}
                        <div className="space-y-3">
                            {myFriends.map(friend => (
                                <div key={friend.id} className="p-3 border border-border rounded-md flex justify-between items-center">
                                    <Link href={`/public/${friend.username}`} className="text-primary hover:underline">
                                        {friend.username}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Friends' Mood Glimpses */}
                    <section className="md:col-span-2 p-8 bg-card text-card-foreground rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold mb-4">Friends' Mood Glimpses</h2>
                        {moodGlimpses.length === 0 && <p className="text-muted-foreground">No mood glimpses from friends yet.</p>}
                        <div className="space-y-4">
                            {moodGlimpses.map(glimpse => (
                                <div key={glimpse.user_id} className="p-4 border border-border rounded-md bg-background">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-semibold text-primary">{glimpse.username}</span>
                                        <span className="text-sm text-muted-foreground">{new Date(glimpse.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-card-foreground">{glimpse.mood} - {glimpse.content}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}
