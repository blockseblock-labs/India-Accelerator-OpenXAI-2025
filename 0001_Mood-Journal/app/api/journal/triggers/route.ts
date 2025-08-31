
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Helper function to convert mood emoji to a numerical score
const moodToScore: { [key: string]: number } = {
  '😄': 5,
  '🙂': 4,
  '😐': 3,
  '🙁': 2,
  '😔': 1,
};

export async function GET(request: Request) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } }
  );

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: entries, error } = await supabase
      .from('journal_entries')
      .select('mood, metadata, content, created_at')
      .eq('user_id', session.user.id)
      .not('metadata', 'is', null);

    if (error) throw error;

    const topicMoods: { [topic: string]: { score: number; content: string; created_at: string }[] } = {};

    // Aggregate mood scores and entries for each topic
    for (const entry of entries) {
      const score = moodToScore[entry.mood];
      if (entry.metadata && entry.metadata.key_topics && score) {
        for (const topic of entry.metadata.key_topics) {
          if (!topicMoods[topic]) {
            topicMoods[topic] = [];
          }
          topicMoods[topic].push({ score, content: entry.content, created_at: entry.created_at });
        }
      }
    }

    const triggers = {
      positive: [] as { topic: string; avgScore: number; entries: any[] }[],
      negative: [] as { topic: string; avgScore: number; entries: any[] }[],
    };

    // Analyze topics to find triggers
    for (const topic in topicMoods) {
      const items = topicMoods[topic];
      // Only consider topics that have appeared at least 3 times
      if (items.length >= 3) {
        const avgScore = items.reduce((a, b) => a + b.score, 0) / items.length;
        
        if (avgScore >= 4.0) {
          triggers.positive.push({ topic, avgScore, entries: items });
        } else if (avgScore <= 2.5) {
          triggers.negative.push({ topic, avgScore, entries: items });
        }
      }
    }

    // Sort triggers by impact
    triggers.positive.sort((a, b) => b.avgScore - a.avgScore);
    triggers.negative.sort((a, b) => a.avgScore - b.avgScore);

    return NextResponse.json({ triggers });

  } catch (error: any) {
    console.error('Error analyzing mood triggers:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
