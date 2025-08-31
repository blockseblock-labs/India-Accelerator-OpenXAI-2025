
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// GET handler to list accepted friends
export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const user_id = session.user.id;

        // Fetch friendships where current user is user_id_1 or user_id_2
        const { data: friendships, error } = await supabase
            .from('friends')
            .select('user_id_1, user_id_2')
            .or(`user_id_1.eq.${user_id},user_id_2.eq.${user_id}`);

        if (error) throw error;

        const friend_ids = friendships.map(f => (f.user_id_1 === user_id ? f.user_id_2 : f.user_id_1));

        // Fetch profiles of friends
        const { data: friendsProfiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, username')
            .in('id', friend_ids);

        if (profilesError) throw profilesError;

        return NextResponse.json({ friends: friendsProfiles });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
