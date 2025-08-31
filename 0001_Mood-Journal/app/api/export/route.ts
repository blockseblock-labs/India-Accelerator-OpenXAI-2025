import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createObjectCsvStringifier } from 'csv-writer';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { format, timeRange = 30, includeInsights = true } = await request.json();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Get user's journal data
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeRange);

    const { data: entries, error } = await supabase
      .from('journal_entries')
      .select('created_at, mood, content')
      .eq('user_id', session.user.id)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Process data based on format
    switch (format) {
      case 'csv':
        return await generateCSVExport(entries, timeRange);
      case 'json':
        return await generateJSONExport(entries, timeRange, includeInsights);
      case 'pdf':
        return await generatePDFExport(entries, timeRange, includeInsights);
      default:
        return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
    }
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}

async function generateCSVExport(entries: any[], timeRange: number) {
  const csvStringifier = createObjectCsvStringifier({
    header: [
      { id: 'date', title: 'Date' },
      { id: 'mood', title: 'Mood' },
      { id: 'content_preview', title: 'Content Preview' },
      { id: 'word_count', title: 'Word Count' },
      { id: 'mood_score', title: 'Mood Score' }
    ]
  });

  const records = entries.map(entry => ({
    date: new Date(entry.created_at).toLocaleDateString(),
    mood: entry.mood,
    content_preview: entry.content.substring(0, 100) + (entry.content.length > 100 ? '...' : ''),
    word_count: entry.content.split(' ').length,
    mood_score: getMoodScore(entry.mood)
  }));

  const csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="mood-journal-export-${timeRange}days.csv"`
    }
  });
}

async function generateJSONExport(entries: any[], timeRange: number, includeInsights: boolean) {
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      timeRange: `${timeRange} days`,
      totalEntries: entries.length,
      userId: 'anonymized'
    },
    entries: entries.map(entry => ({
      date: entry.created_at,
      mood: entry.mood,
      content: entry.content,
      wordCount: entry.content.split(' ').length,
      moodScore: getMoodScore(entry.mood)
    })),
    summary: {
      averageMood: calculateAverageMood(entries),
      moodDistribution: calculateMoodDistribution(entries),
      totalWords: entries.reduce((sum, entry) => sum + entry.content.split(' ').length, 0),
      streakInfo: calculateStreakInfo(entries)
    }
  };

  if (includeInsights) {
    exportData.summary = {
      ...exportData.summary,
      insights: await generateInsightsSummary(entries)
    };
  }

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="mood-journal-export-${timeRange}days.json"`
    }
  });
}

async function generatePDFExport(entries: any[], timeRange: number, includeInsights: boolean) {
  // For PDF generation, we'll create a simple HTML-based PDF
  const htmlContent = generatePDFHTML(entries, timeRange, includeInsights);

  // In a real implementation, you'd use a library like puppeteer or pdfkit
  // For now, we'll return HTML that can be saved as PDF
  return new NextResponse(htmlContent, {
    headers: {
      'Content-Type': 'text/html',
      'Content-Disposition': `attachment; filename="mood-journal-report-${timeRange}days.html"`
    }
  });
}

function generatePDFHTML(entries: any[], timeRange: number, includeInsights: boolean) {
  const averageMood = calculateAverageMood(entries);
  const moodDistribution = calculateMoodDistribution(entries);
  const totalWords = entries.reduce((sum, entry) => sum + entry.content.split(' ').length, 0);

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Mood Journal Report - ${timeRange} Days</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
            .summary { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .entry { border: 1px solid #e2e8f0; padding: 15px; margin: 10px 0; border-radius: 6px; }
            .mood-positive { color: #22c55e; }
            .mood-neutral { color: #eab308; }
            .mood-negative { color: #ef4444; }
            .stats { display: flex; justify-content: space-around; margin: 20px 0; }
            .stat { text-align: center; }
            .insights { background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Mood Journal Report</h1>
            <p>Analysis for the last ${timeRange} days</p>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="summary">
            <h2>Summary Statistics</h2>
            <div class="stats">
                <div class="stat">
                    <h3>${entries.length}</h3>
                    <p>Total Entries</p>
                </div>
                <div class="stat">
                    <h3>${averageMood.toFixed(1)}</h3>
                    <p>Average Mood Score</p>
                </div>
                <div class="stat">
                    <h3>${totalWords}</h3>
                    <p>Total Words</p>
                </div>
            </div>
        </div>

        <div class="summary">
            <h2>Mood Distribution</h2>
            ${Object.entries(moodDistribution).map(([mood, count]) =>
              `<p><strong>${mood}:</strong> ${count} entries</p>`
            ).join('')}
        </div>

        ${includeInsights ? `
        <div class="insights">
            <h2>AI Insights</h2>
            <p>Based on your journal entries, here are some patterns we've identified:</p>
            <ul>
                <li>Your most common mood during this period was ${Object.entries(moodDistribution).sort(([,a], [,b]) => b - a)[0][0]}</li>
                <li>You wrote an average of ${(totalWords / entries.length).toFixed(0)} words per entry</li>
                <li>Consider maintaining this journaling habit for better mood tracking</li>
            </ul>
        </div>
        ` : ''}

        <h2>Journal Entries</h2>
        ${entries.map(entry => `
            <div class="entry">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <strong>${new Date(entry.created_at).toLocaleDateString()}</strong>
                    <span class="mood-${getMoodCategory(entry.mood)}">${entry.mood} (${getMoodScore(entry.mood)})</span>
                </div>
                <p>${entry.content.replace(/\n/g, '<br>')}</p>
                <small style="color: #6b7280;">${entry.content.split(' ').length} words</small>
            </div>
        `).join('')}

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #6b7280;">
            <p>This report was generated by Mood Journal AI</p>
            <p>Keep journaling to gain deeper insights into your emotional patterns!</p>
        </div>
    </body>
    </html>
  `;
}

function getMoodScore(mood: string): number {
  const moodScores: { [key: string]: number } = {
    'very-happy': 5,
    'happy': 4,
    'neutral': 3,
    'sad': 2,
    'very-sad': 1,
    'angry': 1,
    'anxious': 2,
    'excited': 5
  };
  return moodScores[mood] || 3;
}

function getMoodCategory(mood: string): string {
  const score = getMoodScore(mood);
  if (score >= 4) return 'positive';
  if (score <= 2) return 'negative';
  return 'neutral';
}

function calculateAverageMood(entries: any[]): number {
  if (entries.length === 0) return 0;
  const total = entries.reduce((sum, entry) => sum + getMoodScore(entry.mood), 0);
  return total / entries.length;
}

function calculateMoodDistribution(entries: any[]): { [key: string]: number } {
  return entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});
}

function calculateStreakInfo(entries: any[]) {
  if (entries.length === 0) return { currentStreak: 0, longestStreak: 0 };

  // Sort entries by date
  const sortedEntries = entries.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (let i = 0; i < sortedEntries.length; i++) {
    const entryDate = new Date(sortedEntries[i].created_at).toDateString();
    const prevDate = i > 0 ? new Date(sortedEntries[i - 1].created_at).toDateString() : null;

    if (prevDate && entryDate !== prevDate) {
      // Check if dates are consecutive
      const diffTime = Math.abs(new Date(entryDate).getTime() - new Date(prevDate).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    } else if (!prevDate) {
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, tempStreak);
  currentStreak = tempStreak;

  return { currentStreak, longestStreak };
}

async function generateInsightsSummary(entries: any[]) {
  // This would integrate with the AI for more detailed insights
  // For now, return basic insights
  return {
    patterns: [
      "Consistent journaling shows commitment to mental wellness",
      "Mood fluctuations are normal and provide valuable insights",
      "Regular reflection can help identify triggers and coping strategies"
    ],
    recommendations: [
      "Continue journaling to maintain your streak",
      "Consider reviewing past entries during challenging times",
      "Share insights with trusted friends or professionals when appropriate"
    ]
  };
}
