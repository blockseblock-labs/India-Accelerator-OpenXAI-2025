import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

interface JournalEntry {
  id: string;
  mood: string;
  content: string;
  created_at: string;
}

interface MoodData {
  date: string;
  mood: string;
  sentiment?: number;
}

interface TriggerPattern {
  trigger: string;
  mood: string;
  frequency: number;
  correlation: number;
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { type, entryId, timeRange = 30 } = await request.json();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    switch (type) {
      case 'sentiment':
        return await analyzeSentiment(supabase, session.user.id, entryId);
      case 'trends':
        return await analyzeTrends(supabase, session.user.id, timeRange);
      case 'triggers':
        return await analyzeTriggers(supabase, session.user.id);
      case 'suggestions':
        return await generateSuggestions(supabase, session.user.id, entryId);
      default:
        return NextResponse.json({ error: 'Invalid analysis type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Insights analysis error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}

async function analyzeSentiment(supabase: any, userId: string, entryId: string) {
  // Get the specific journal entry
  const { data: entry, error } = await supabase
    .from('journal_entries')
    .select('content, mood')
    .eq('id', entryId)
    .eq('user_id', userId)
    .single();

  if (error || !entry) {
    return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
  }

  // Use OpenXAI for sentiment analysis
  const sentimentResponse = await fetch('http://localhost:3000/api/openxai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Analyze the sentiment of this journal entry: "${entry.content}". Provide a sentiment score from -1 (very negative) to 1 (very positive), and identify any emotional indicators.`,
      context: 'sentiment_analysis',
      mood: entry.mood
    })
  });

  const sentimentData = await sentimentResponse.json();

  return NextResponse.json({
    sentiment: sentimentData.sentiment || 0,
    analysis: sentimentData.analysis || 'Analysis not available',
    mood: entry.mood,
    indicators: sentimentData.indicators || []
  });
}

async function analyzeTrends(supabase: any, userId: string, timeRange: number) {
  // Get journal entries for the specified time range
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - timeRange);

  const { data: entries, error } = await supabase
    .from('journal_entries')
    .select('created_at, mood, content')
    .eq('user_id', userId)
    .gte('created_at', startDate.toISOString())
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Process mood data for visualization
  const moodData: MoodData[] = entries.map((entry: JournalEntry) => ({
    date: new Date(entry.created_at).toISOString().split('T')[0],
    mood: entry.mood,
    sentiment: 0 // Will be calculated by AI
  }));

  // Group by date and calculate average mood
  const dailyMoods = moodData.reduce((acc: any, entry: MoodData) => {
    if (!acc[entry.date]) {
      acc[entry.date] = { moods: [], count: 0 };
    }
    acc[entry.date].moods.push(entry.mood);
    acc[entry.date].count++;
    return acc;
  }, {});

  const trendData = Object.entries(dailyMoods).map(([date, data]: [string, any]) => ({
    date,
    averageMood: calculateAverageMood(data.moods),
    entryCount: data.count
  }));

  return NextResponse.json({
    trendData,
    timeRange,
    totalEntries: entries.length,
    insights: generateTrendInsights(trendData)
  });
}

async function analyzeTriggers(supabase: any, userId: string) {
  // Get recent journal entries for trigger analysis
  const { data: entries, error } = await supabase
    .from('journal_entries')
    .select('content, mood')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Use AI to identify trigger patterns
  const triggerResponse = await fetch('http://localhost:3000/api/openxai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Analyze these journal entries and identify patterns or triggers that correlate with different moods. Look for recurring themes, words, or situations that appear with specific emotions.`,
      context: 'trigger_analysis',
      entries: entries.map((e: JournalEntry) => ({ content: e.content, mood: e.mood }))
    })
  });

  const triggerData = await triggerResponse.json();

  return NextResponse.json({
    triggers: triggerData.triggers || [],
    patterns: triggerData.patterns || [],
    recommendations: triggerData.recommendations || []
  });
}

async function generateSuggestions(supabase: any, userId: string, entryId: string) {
  // Get the recent entry and user context
  const { data: entry, error } = await supabase
    .from('journal_entries')
    .select('content, mood, created_at')
    .eq('id', entryId)
    .eq('user_id', userId)
    .single();

  if (error || !entry) {
    return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
  }

  // Get user's recent mood history
  const { data: recentEntries } = await supabase
    .from('journal_entries')
    .select('mood')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);

  // Generate personalized suggestions
  const suggestionResponse = await fetch('http://localhost:3000/api/openxai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Based on this journal entry and the user's recent mood history, provide 2-3 personalized, actionable suggestions to help improve their mood or situation.`,
      context: 'suggestions',
      currentEntry: { content: entry.content, mood: entry.mood },
      moodHistory: recentEntries?.map((e: any) => e.mood) || []
    })
  });

  const suggestionData = await suggestionResponse.json();

  return NextResponse.json({
    suggestions: suggestionData.suggestions || [],
    mood: entry.mood,
    context: suggestionData.context || 'general'
  });
}

function calculateAverageMood(moods: string[]): number {
  const moodValues: { [key: string]: number } = {
    'very-happy': 5,
    'happy': 4,
    'neutral': 3,
    'sad': 2,
    'very-sad': 1,
    'angry': 1,
    'anxious': 2,
    'excited': 5
  };

  const total = moods.reduce((sum, mood) => sum + (moodValues[mood] || 3), 0);
  return total / moods.length;
}

function generateTrendInsights(trendData: any[]): string[] {
  const insights: string[] = [];

  if (trendData.length < 3) {
    insights.push("Keep journaling to see more detailed mood trends!");
    return insights;
  }

  // Calculate trend direction
  const recent = trendData.slice(-7);
  const earlier = trendData.slice(-14, -7);

  if (recent.length > 0 && earlier.length > 0) {
    const recentAvg = recent.reduce((sum, d) => sum + d.averageMood, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, d) => sum + d.averageMood, 0) / earlier.length;

    if (recentAvg > earlierAvg + 0.5) {
      insights.push("Your mood has been trending upward recently - great job!");
    } else if (recentAvg < earlierAvg - 0.5) {
      insights.push("Your mood has been trending downward. Consider reaching out for support.");
    } else {
      insights.push("Your mood has been relatively stable recently.");
    }
  }

  // Check for consistency
  const consistency = trendData.filter(d => d.entryCount > 0).length / trendData.length;
  if (consistency > 0.7) {
    insights.push("You're maintaining a great journaling habit!");
  } else if (consistency < 0.3) {
    insights.push("Consider journaling more consistently to better track your mood patterns.");
  }

  return insights;
}
