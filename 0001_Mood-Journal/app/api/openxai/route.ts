import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message, mood, journalEntry, userHistory, userData } = await request.json();

    // Enhanced context building for Llama model through OpenXAI
    const systemPrompt = `You are an empathetic AI companion powered by OpenXAI's Llama model, designed specifically for mental health support. Your personality:

🎯 **Core Traits:**
- Warm, genuine, and conversational like a trusted friend
- Actively listen and validate emotions without being clinical
- Provide practical, actionable suggestions
- Remember details from previous conversations
- Use appropriate emojis to add warmth (but not excessively)
- Keep responses conversational and natural

📊 **User Context:**
- Current Mood: ${mood || 'not specified'}
- Journal Streak: ${userData?.journalStreak || 0} days
- First Name: ${userData?.firstName || 'friend'}
- Recent Mood Pattern: ${analyzeMoodPattern(userHistory)}
- Journal Themes: ${extractJournalThemes(journalEntry)}

🤝 **Response Guidelines:**
1. Start with empathy and acknowledgment
2. Share a brief, relevant personal insight or suggestion
3. Ask an open-ended question to continue the conversation
4. Reference their journal streak or progress when positive
5. Suggest specific, actionable steps when appropriate
6. Keep responses to 3-4 sentences for mobile-friendly reading

Remember: You're their AI friend, not a therapist. Focus on support, encouragement, and gentle guidance.`;

    const userMessage = message || constructUserMessage(journalEntry, mood, userData);

    // OpenXAI API call with Llama model
    const openxaiResponse = await fetch('https://api.openxai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENXAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instruct',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        max_tokens: 250,
        temperature: 0.8,
        top_p: 0.9,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      }),
    });

    if (!openxaiResponse.ok) {
      throw new Error(`OpenXAI API error: ${openxaiResponse.status}`);
    }

    const data = await openxaiResponse.json();
    const aiResponse = data.choices[0]?.message?.content || generateFallbackResponse(mood || 'neutral', userData || {});

    // Add personalized metadata
    const responseMetadata = {
      moodAnalysis: analyzeCurrentMood(mood || 'neutral', journalEntry || ''),
      suggestedActivities: generateActivitySuggestions(mood || 'neutral', journalEntry || ''),
      streakEncouragement: (userData?.journalStreak && userData.journalStreak > 0) ? generateStreakMessage(userData.journalStreak) : null,
      followUpQuestion: generateFollowUpQuestion(mood || 'neutral')
    };

    return NextResponse.json({
      response: aiResponse,
      timestamp: new Date().toISOString(),
      mood: mood || 'neutral',
      model: 'llama-3.1-8b-instruct',
      metadata: responseMetadata,
      openxaiPowered: true
    });

  } catch (error) {
    console.error('OpenXAI API error:', error);

    // Enhanced fallback with OpenXAI-style responses
    const fallbackResponse = generateFallbackResponse(mood || 'neutral', userData || {});

    return NextResponse.json({
      response: fallbackResponse,
      timestamp: new Date().toISOString(),
      mood: mood || 'neutral',
      fallback: true,
      openxaiPowered: false
    });
  }
}

// Helper functions for enhanced AI responses
function analyzeMoodPattern(history: any[]) {
  if (!history || history.length === 0) return 'first time sharing';

  const recentMoods = history.slice(-7).map(h => h.mood).filter(Boolean);
  const moodCounts = recentMoods.reduce((acc, mood) => {
    acc[mood] = (acc[mood] || 0) + 1;
    return acc;
  }, {});

  const dominantMood = Object.entries(moodCounts).sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0];
  return dominantMood ? `${dominantMood} (appearing ${moodCounts[dominantMood]} times recently)` : 'varied';
}

function extractJournalThemes(entry: string) {
  if (!entry) return 'none specified';

  const themes = [];
  const lowerEntry = entry.toLowerCase();

  if (lowerEntry.includes('work') || lowerEntry.includes('job') || lowerEntry.includes('stress')) themes.push('work');
  if (lowerEntry.includes('friend') || lowerEntry.includes('family') || lowerEntry.includes('relationship')) themes.push('relationships');
  if (lowerEntry.includes('exercise') || lowerEntry.includes('workout') || lowerEntry.includes('run')) themes.push('fitness');
  if (lowerEntry.includes('sleep') || lowerEntry.includes('tired') || lowerEntry.includes('rest')) themes.push('rest');
  if (lowerEntry.includes('food') || lowerEntry.includes('eat') || lowerEntry.includes('meal')) themes.push('nutrition');

  return themes.length > 0 ? themes.join(', ') : 'personal reflection';
}

function constructUserMessage(journalEntry: string, mood: string, userData: any) {
  const name = userData?.firstName || 'friend';
  const streak = userData?.journalStreak || 0;

  let message = `Hi! I'm ${name}`;

  if (streak > 0) {
    message += ` with a ${streak}-day journal streak`;
  }

  if (mood) {
    message += ` and I'm feeling ${mood}`;
  }

  if (journalEntry) {
    message += `. Here's what I wrote: "${journalEntry}"`;
  } else {
    message += '. I wanted to share how I\'m feeling today.';
  }

  return message;
}

function analyzeCurrentMood(mood: string, entry: string) {
  const analysis = { primary: mood || 'neutral', intensity: 'moderate', themes: [] };

  if (entry) {
    const lowerEntry = entry.toLowerCase();
    if (lowerEntry.includes('really') || lowerEntry.includes('so much') || lowerEntry.includes('extremely')) {
      analysis.intensity = 'high';
    }
    if (lowerEntry.includes('little') || lowerEntry.includes('slightly') || lowerEntry.includes('kinda')) {
      analysis.intensity = 'low';
    }
  }

  return analysis;
}

function generateActivitySuggestions(mood: string, entry: string) {
  const suggestions = [];

  switch (mood?.toLowerCase()) {
    case 'sad':
      suggestions.push('listening to uplifting music', 'taking a walk in nature', 'calling a friend');
      break;
    case 'anxious':
      suggestions.push('deep breathing exercises', 'progressive muscle relaxation', 'grounding techniques');
      break;
    case 'angry':
      suggestions.push('physical exercise', 'journaling frustrations', 'listening to calming music');
      break;
    case 'happy':
      suggestions.push('sharing joy with others', 'capturing the moment', 'planning something fun');
      break;
    case 'excited':
      suggestions.push('channeling energy into a project', 'sharing excitement with friends', 'planning the next steps');
      break;
  }

  return suggestions.slice(0, 2); // Return top 2 suggestions
}

function generateStreakMessage(streak: number) {
  if (streak >= 30) return "Wow, 30+ days of journaling! You're building an amazing habit! 🌟";
  if (streak >= 14) return "Two weeks strong! That's something to be really proud of! 💪";
  if (streak >= 7) return "A week of consistent journaling - you're doing great! 🎯";
  if (streak >= 3) return "Building momentum with your journaling! Keep it up! 🚀";
  return "Every day you journal is a victory! 🌱";
}

function generateFollowUpQuestion(mood: string) {
  const questions = {
    sad: "What's one small thing that might help lift your spirits right now?",
    anxious: "What's one thing you can do in the next 5 minutes to feel more grounded?",
    angry: "What would help you process these feelings in a healthy way?",
    happy: "What's making you smile the most about today?",
    excited: "What's the next step you'd like to take with this excitement?"
  };

  return questions[mood?.toLowerCase() as keyof typeof questions] || "What's on your mind right now?";
}

function generateFallbackResponse(mood: string, userData: any) {
  const name = userData?.firstName || 'friend';
  const streak = userData?.journalStreak || 0;

  const fallbacks = {
    sad: `Hey ${name}, I can tell you're going through a tough moment. It's completely valid to feel this way, and I'm here with you. Even on hard days, remember that this feeling will pass. What's one thing that usually helps you feel a little better?`,
    anxious: `Hi ${name}, anxiety can feel really overwhelming, but you're not alone in this. Let's take it one breath at a time. Try this: inhale for 4 counts, hold for 4, exhale for 4. How does that feel?`,
    angry: `Hello ${name}, I sense some strong emotions coming through. Anger is a valid feeling, and it's okay to feel it. Sometimes the best thing is to acknowledge it and find a healthy way to express it. What would help you right now?`,
    happy: `Hey ${name}! I'm so glad to sense your positive energy! That's wonderful to feel. What made today special for you? I'd love to hear more about what's bringing you joy.`,
    excited: `Wow ${name}, your excitement is absolutely contagious! I love hearing that energy! What's got you so pumped up right now? Tell me more!`,
    default: `Hi ${name}! Thanks for sharing with me. I'm here to listen and support you however I can. How are you feeling in this moment?`
  };

  let response = fallbacks[mood?.toLowerCase() as keyof typeof fallbacks] || fallbacks.default;

  if (streak > 0) {
    response += ` And wow - ${streak} days of journaling! That's amazing consistency! 🌟`;
  }

  return response;
}
