'use client';

import { useState, useEffect } from 'react';
import { Lightbulb, X, CheckCircle, Clock, Heart, Zap } from 'lucide-react';

interface Suggestion {
  id: string;
  text: string;
  type: 'stress' | 'low-mood' | 'positive' | 'general';
  priority: 'high' | 'medium' | 'low';
}

interface ContextualSuggestionsProps {
  entryId: string;
  mood: string;
  onDismiss?: (suggestionId: string) => void;
  onAction?: (suggestionId: string, action: string) => void;
}

export default function ContextualSuggestions({
  entryId,
  mood,
  onDismiss,
  onAction
}: ContextualSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (entryId) {
      fetchSuggestions();
    }
  }, [entryId, mood]);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'suggestions', entryId })
      });

      const data = await response.json();

      if (data.suggestions) {
        const formattedSuggestions = data.suggestions.map((suggestion: any, index: number) => ({
          id: `suggestion-${index}`,
          text: suggestion.text || suggestion,
          type: suggestion.type || getSuggestionType(suggestion.text || suggestion, mood),
          priority: suggestion.priority || 'medium'
        }));
        setSuggestions(formattedSuggestions);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      // Fallback suggestions based on mood
      setSuggestions(getFallbackSuggestions(mood));
    } finally {
      setLoading(false);
    }
  };

  const getSuggestionType = (text: string, mood: string): Suggestion['type'] => {
    const lowerText = text.toLowerCase();
    const lowerMood = mood.toLowerCase();

    if (lowerMood.includes('stress') || lowerMood.includes('anxious') || lowerText.includes('stress') || lowerText.includes('overwhelm')) {
      return 'stress';
    }
    if (lowerMood.includes('sad') || lowerMood.includes('low') || lowerText.includes('depress') || lowerText.includes('down')) {
      return 'low-mood';
    }
    if (lowerMood.includes('happy') || lowerMood.includes('excited') || lowerText.includes('grateful') || lowerText.includes('positive')) {
      return 'positive';
    }
    return 'general';
  };

  const getFallbackSuggestions = (mood: string): Suggestion[] => {
    const suggestions: Suggestion[] = [];

    switch (mood.toLowerCase()) {
      case 'happy':
      case 'excited':
      case 'very-happy':
        suggestions.push({
          id: 'fallback-positive-1',
          text: "What made you feel good today? Write down three things you're grateful for to reinforce this feeling.",
          type: 'positive',
          priority: 'medium'
        });
        break;
      case 'sad':
      case 'very-sad':
        suggestions.push({
          id: 'fallback-low-1',
          text: "Sometimes connecting with a loved one can make a difference. Is there a friend you could call?",
          type: 'low-mood',
          priority: 'high'
        });
        break;
      case 'anxious':
      case 'angry':
        suggestions.push({
          id: 'fallback-stress-1',
          text: "It seems like you're feeling overwhelmed. Taking a 5-minute break to stretch and breathe might help.",
          type: 'stress',
          priority: 'high'
        });
        break;
      default:
        suggestions.push({
          id: 'fallback-general-1',
          text: "Consider what small action you could take today to improve your mood or situation.",
          type: 'general',
          priority: 'medium'
        });
    }

    return suggestions;
  };

  const handleDismiss = (suggestionId: string) => {
    setDismissedSuggestions(prev => new Set([...prev, suggestionId]));
    onDismiss?.(suggestionId);
  };

  const handleAction = (suggestionId: string, action: string) => {
    onAction?.(suggestionId, action);
  };

  const getSuggestionIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'stress':
        return <Zap className="w-5 h-5 text-orange-600" />;
      case 'low-mood':
        return <Heart className="w-5 h-5 text-blue-600" />;
      case 'positive':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Lightbulb className="w-5 h-5 text-purple-600" />;
    }
  };

  const getSuggestionColor = (type: Suggestion['type']) => {
    switch (type) {
      case 'stress':
        return 'border-orange-200 bg-orange-50';
      case 'low-mood':
        return 'border-blue-200 bg-blue-50';
      case 'positive':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-purple-200 bg-purple-50';
    }
  };

  const visibleSuggestions = suggestions.filter(s => !dismissedSuggestions.has(s.id));

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (visibleSuggestions.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center">
          <Lightbulb className="w-5 h-5 text-indigo-600 mr-2" />
          <h3 className="text-sm font-medium text-gray-900">Personalized Suggestions</h3>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {visibleSuggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className={`p-4 ${getSuggestionColor(suggestion.type)} border-l-4 ${
              suggestion.type === 'stress' ? 'border-l-orange-400' :
              suggestion.type === 'low-mood' ? 'border-l-blue-400' :
              suggestion.type === 'positive' ? 'border-l-green-400' :
              'border-l-purple-400'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start flex-1">
                <div className="flex-shrink-0 mr-3">
                  {getSuggestionIcon(suggestion.type)}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {suggestion.text}
                  </p>
                  <div className="flex items-center mt-2 space-x-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      suggestion.priority === 'high' ? 'bg-red-100 text-red-800' :
                      suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {suggestion.priority === 'high' ? 'High Priority' :
                       suggestion.priority === 'medium' ? 'Medium Priority' :
                       'Low Priority'}
                    </span>
                    <span className="text-xs text-gray-500 capitalize">
                      {suggestion.type.replace('-', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => handleAction(suggestion.id, 'done')}
                  className="p-1 text-green-600 hover:text-green-800 transition-colors"
                  title="Mark as done"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDismiss(suggestion.id)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {visibleSuggestions.length > 0 && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>These suggestions are personalized based on your journal entry</span>
            <button
              onClick={() => {
                visibleSuggestions.forEach(suggestion => handleDismiss(suggestion.id));
              }}
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Dismiss all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
