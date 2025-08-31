
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const user_id = session.user.id;

        // 1. Get the list of friend IDs
        const { data: friendships, error: friendsError } = await supabase
            .from('friends')
            .select('user_id_1, user_id_2')
            .or(`user_id_1.eq.${user_id},user_id_2.eq.${user_id}`);

        if (friendsError) throw friendsError;

        const friend_ids = friendships.map(f => (f.user_id_1 === user_id ? f.user_id_2 : f.user_id_1));

        if (friend_ids.length === 0) {
            return NextResponse.json({ glimpses: [] });
        }

        // 2. For each friend, get their latest journal entry
        // This is a more complex query, often done with a subquery or a function in Supabase
        // For simplicity, we'll fetch all entries for friends and then process in JS
        // In a production app, consider a database function for performance
        const { data: friendEntries, error: entriesError } = await supabase
            .from('journal_entries')
            .select('user_id, mood, content, created_at')
            .in('user_id', friend_ids)
            .order('created_at', { ascending: false });

        if (entriesError) throw entriesError;

        // Group entries by user_id and get the latest one for each
        const latestGlimpsesMap = new Map();
        for (const entry of friendEntries) {
            if (!latestGlimpsesMap.has(entry.user_id) || new Date(entry.created_at) > new Date(latestGlimpsesMap.get(entry.user_id).created_at)) {
                latestGlimpsesMap.set(entry.user_id, entry);
            }
        }

        const glimpses = Array.from(latestGlimpsesMap.values());

        // 3. Attach friend usernames
        const { data: friendProfiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, username')
            .in('id', friend_ids);
        
        if (profilesError) throw profilesError;

        const profileMap = new Map(friendProfiles.map(p => [p.id, p.username]));

        const finalGlimpses = glimpses.map(glimpse => ({
            ...glimpse,
            username: profileMap.get(glimpse.user_id) || 'Unknown',
        }));

        return NextResponse.json({ glimpses: finalGlimpses });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
