
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Helper function to check if two dates are on consecutive days
const areConsecutiveDays = (date1: Date, date2: Date) => {
    const oneDay = 24 * 60 * 60 * 1000;
    // Set to midnight to avoid time-of-day issues
    const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    return Math.round(Math.abs((d1.getTime() - d2.getTime()) / oneDay)) === 1;
};

// Helper function to check if a date is today
const isToday = (someDate: Date) => {
    const today = new Date();
    return someDate.getDate() === today.getDate() &&
           someDate.getMonth() === today.getMonth() &&
           someDate.getFullYear() === today.getFullYear();
};

// Helper function to check if a date is yesterday
const isYesterday = (someDate: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return someDate.getDate() === yesterday.getDate() &&
           someDate.getMonth() === yesterday.getMonth() &&
           someDate.getFullYear() === yesterday.getFullYear();
};

export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: entries, error } = await supabase
            .from('journal_entries')
            .select('created_at')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!entries || entries.length === 0) {
            return NextResponse.json({ streak: 0 });
        }

        // Get unique dates, ignoring time
        const uniqueDates = [...new Set(entries.map(e => new Date(e.created_at).toDateString()))].map(d => new Date(d));

        let streak = 0;
        if (uniqueDates.length > 0) {
            const mostRecentDate = uniqueDates[0];
            if (isToday(mostRecentDate) || isYesterday(mostRecentDate)) {
                streak = 1;
                for (let i = 0; i < uniqueDates.length - 1; i++) {
                    if (areConsecutiveDays(uniqueDates[i], uniqueDates[i+1])) {
                        streak++;
                    } else {
                        break; // Gap found, streak ends
                    }
                }
            }
        }

        return NextResponse.json({ streak });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
