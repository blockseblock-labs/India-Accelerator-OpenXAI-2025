
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// POST handler to send a friend request
export async function POST(request: Request) {
    const { receiver_username } = await request.json();
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const sender_id = session.user.id;

        // 1. Find the receiver's ID by username
        const { data: receiverProfile, error: receiverProfileError } = await supabase
            .from('profiles')
            .select('id')
            .eq('username', receiver_username)
            .single();

        if (receiverProfileError || !receiverProfile) {
            return NextResponse.json({ error: 'Receiver username not found.' }, { status: 404 });
        }
        const receiver_id = receiverProfile.id;

        // Prevent self-request
        if (sender_id === receiver_id) {
            return NextResponse.json({ error: 'Cannot send friend request to yourself.' }, { status: 400 });
        }

        // 2. Check if request already exists or if they are already friends
        const { data: existingRequest, error: existingRequestError } = await supabase
            .from('friend_requests')
            .select('id, status')
            .or(`and(sender_id.eq.${sender_id},receiver_id.eq.${receiver_id}),and(sender_id.eq.${receiver_id},receiver_id.eq.${sender_id})`)
            .single();

        if (existingRequestError && existingRequestError.code !== 'PGRST116') { // PGRST116 means no rows found
            throw existingRequestError;
        }

        if (existingRequest) {
            if (existingRequest.status === 'pending') {
                return NextResponse.json({ error: 'Friend request already pending.' }, { status: 409 });
            } else if (existingRequest.status === 'accepted') {
                return NextResponse.json({ error: 'You are already friends.' }, { status: 409 });
            }
        }

        // 3. Insert the new friend request
        const { data, error } = await supabase
            .from('friend_requests')
            .insert({ sender_id, receiver_id, status: 'pending' })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ message: 'Friend request sent.', request: data }, { status: 201 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
