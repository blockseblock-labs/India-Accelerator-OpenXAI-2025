
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// GET handler to list sent and received friend requests
export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const user_id = session.user.id;

        // Fetch sent requests
        const { data: sentRequests, error: sentError } = await supabase
            .from('friend_requests')
            .select('*, receiver:profiles(username)') // Select receiver's username
            .eq('sender_id', user_id)
            .eq('status', 'pending');

        if (sentError) throw sentError;

        // Fetch received requests
        const { data: receivedRequests, error: receivedError } = await supabase
            .from('friend_requests')
            .select('*, sender:profiles(username)') // Select sender's username
            .eq('receiver_id', user_id)
            .eq('status', 'pending');

        if (receivedError) throw receivedError;

        return NextResponse.json({ sent_requests: sentRequests, received_requests: receivedRequests });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
