
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

// POST handler to accept or reject a friend request
export async function POST(request: NextRequest, { params }: { params: { requestId: string } }) {
    const requestId = params.requestId;
    const { action } = await request.json(); // 'accept' or 'reject'
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const user_id = session.user.id;

        // 1. Fetch the request to ensure it exists and belongs to the current user as receiver
        const { data: friendRequest, error: fetchError } = await supabase
            .from('friend_requests')
            .select('id, receiver_id, status')
            .eq('id', requestId)
            .eq('receiver_id', user_id)
            .eq('status', 'pending')
            .single();

        if (fetchError || !friendRequest) {
            return NextResponse.json({ error: 'Friend request not found or not pending for this user.' }, { status: 404 });
        }

        // 2. Update the status of the friend request
        const newStatus = action === 'accept' ? 'accepted' : 'rejected';
        const { data, error } = await supabase
            .from('friend_requests')
            .update({ status: newStatus, updated_at: new Date().toISOString() })
            .eq('id', requestId)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ message: `Friend request ${newStatus}.`, request: data });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
