"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Psychologist {
    id: number;
    name: string;
    specialties: string[];
    bio: string;
    contact_email: string;
    contact_phone: string;
    photo_url: string;
    credentials: string;
    fees: string;
}

export default function TherapyPage() {
    const [psychologists, setPsychologists] = useState<Psychologist[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPsychologists = async () => {
            try {
                const response = await fetch('/api/psychologists');
                if (!response.ok) throw new Error('Failed to fetch psychologists');
                const { psychologists: fetchedPsychologists } = await response.json();
                setPsychologists(fetchedPsychologists);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPsychologists();
    }, []);

    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-4xl mx-auto pb-12">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-foreground">Find a Psychologist</h1>
                    <Link href="/" className="text-sm font-medium text-primary hover:underline">
                        &larr; Back to Journal
                    </Link>
                </header>

                <main className="space-y-6">
                    {isLoading && <p>Loading psychologists...</p>}
                    {error && <p className="text-red-500">Error: {error}</p>}
                    {!isLoading && !error && psychologists.length === 0 && (
                        <p className="text-muted-foreground">No psychologists found at the moment.</p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {psychologists.map(psychologist => (
                            <div key={psychologist.id} className="p-6 bg-card text-card-foreground rounded-lg shadow-md flex flex-col">
                                <div className="flex items-center mb-4">
                                    {psychologist.photo_url && (
                                        <img src={psychologist.photo_url} alt={psychologist.name} className="w-16 h-16 rounded-full mr-4 object-cover" />
                                    )}
                                    <div>
                                        <h2 className="text-xl font-semibold">{psychologist.name}</h2>
                                        <p className="text-sm text-muted-foreground">{psychologist.credentials}</p>
                                    </div>
                                </div>
                                <p className="text-sm mb-4 flex-grow">{psychologist.bio}</p>
                                <div className="mb-4">
                                    <p className="text-sm font-medium">Specialties:</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {psychologist.specialties.map(spec => (
                                            <span key={spec} className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-xs">
                                                {spec}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <p className="text-sm font-medium mb-4">Fees: {psychologist.fees || 'N/A'}</p>
                                <div className="flex space-x-2 mt-auto">
                                    <button 
                                        onClick={() => alert(`Contacting ${psychologist.name} at ${psychologist.contact_email || psychologist.contact_phone}`)}
                                        className="flex-grow py-2 px-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90"
                                    >
                                        Contact
                                    </button>
                                    <button 
                                        onClick={() => alert(`Booking session with ${psychologist.name}`)}
                                        className="flex-grow py-2 px-4 border border-primary text-primary font-semibold rounded-md hover:bg-primary/10"
                                    >
                                        Book Session
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
}
