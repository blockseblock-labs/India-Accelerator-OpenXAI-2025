
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Helper function to generate a random anonymous name
const generateAnonymousName = () => {
    const adjectives = ['Brave', 'Kind', 'Quiet', 'Bright', 'Calm', 'Gentle', 'Strong', 'Wise'];
    const nouns = ['Oak', 'Star', 'River', 'Sky', 'Stone', 'Leaf', 'Moon', 'Sun'];
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const number = Math.floor(100 + Math.random() * 900);
    return `${adjective}_${noun}_${number}`;
};

// GET handler to fetch all posts
export async function GET(request: Request) {
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data, error } = await supabase
            .from('posts')
            .select('id, created_at, title, content, anonymous_username')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json({ posts: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST handler to create a new post
export async function POST(request: Request) {
    const { title, content } = await request.json();
    const cookieStore = cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } });

    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const newPost = {
            user_id: session.user.id,
            title,
            content,
            anonymous_username: generateAnonymousName(),
        };

        const { data, error } = await supabase
            .from('posts')
            .insert(newPost)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ post: data }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
