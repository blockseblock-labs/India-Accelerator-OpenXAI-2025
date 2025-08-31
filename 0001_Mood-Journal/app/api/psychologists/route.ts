
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// GET handler to fetch all psychologists
export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: psychologists, error } = await supabase
            .from('psychologists')
            .select('id, name, specialties, bio, contact_email, contact_phone, photo_url, credentials, fees')
            .eq('is_active', true) // Only fetch active psychologists
            .order('name', { ascending: true });

        if (error) throw error;

        return NextResponse.json({ psychologists });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
