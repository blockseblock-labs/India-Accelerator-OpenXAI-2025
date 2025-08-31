'use client';

import { useState, useEffect } from 'react';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, RefreshCw } from 'lucide-react';

interface InsightData {
  sentiment?: number;
  analysis?: string;
  indicators?: string[];
  triggers?: Array<{
    trigger: string;
    mood: string;
    frequency: number;
    correlation: number;
  }>;
  patterns?: string[];
  recommendations?: string[];
}

interface AIInsightsPanelProps {
  entryId?: string;
  onRefresh?: () => void;
}

export default function AIInsightsPanel({ entryId, onRefresh }: AIInsightsPanelProps) {
  const [activeTab, setActiveTab] = useState<'sentiment' | 'triggers' | 'patterns'>('sentiment');
  const [insights, setInsights] = useState<InsightData>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (entryId) {
      fetchInsights();
    }
  }, [entryId]);

  const fetchInsights = async () => {
    if (!entryId) return;

    setLoading(true);
    try {
      const [sentimentRes, triggersRes] = await Promise.all([
        fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'sentiment', entryId })
        }),
        fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'triggers' })
        })
      ]);

      const [sentimentData, triggersData] = await Promise.all([
        sentimentRes.json(),
        triggersRes.json()
      ]);

      setInsights({
        ...sentimentData,
        ...triggersData
      });
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.3) return 'text-green-600 bg-green-50 border-green-200';
    if (sentiment < -0.3) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  };

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment > 0.3) return 'Positive';
    if (sentiment < -0.3) return 'Negative';
    return 'Neutral';
  };

  const tabs = [
    { id: 'sentiment', label: 'Sentiment Analysis', icon: Brain },
    { id: 'triggers', label: 'Mood Triggers', icon: AlertTriangle },
    { id: 'patterns', label: 'Patterns', icon: TrendingUp }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="border-b border-gray-200">
        <div className="flex items-center justify-between px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
          <button
            onClick={() => {
              fetchInsights();
              onRefresh?.();
            }}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="Refresh insights"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        ) : (
          <>
            {activeTab === 'sentiment' && (
              <div className="space-y-4">
                {insights.sentiment !== undefined ? (
                  <>
                    <div className={`p-4 rounded-lg border ${getSentimentColor(insights.sentiment)}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Overall Sentiment</h4>
                        <span className="text-sm font-medium">
                          {getSentimentLabel(insights.sentiment)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-current h-2 rounded-full transition-all duration-300"
                          style={{ width: `${((insights.sentiment + 1) / 2) * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-sm opacity-80">
                        Sentiment Score: {insights.sentiment.toFixed(2)}
                      </p>
                    </div>

                    {insights.analysis && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Analysis</h4>
                        <p className="text-sm text-gray-700">{insights.analysis}</p>
                      </div>
                    )}

                    {insights.indicators && insights.indicators.length > 0 && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <h4 className="font-medium text-blue-900 mb-2">Emotional Indicators</h4>
                        <div className="flex flex-wrap gap-2">
                          {insights.indicators.map((indicator, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                            >
                              {indicator}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Select a journal entry to see sentiment analysis</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'triggers' && (
              <div className="space-y-4">
                {insights.triggers && insights.triggers.length > 0 ? (
                  <>
                    <div className="space-y-3">
                      {insights.triggers.map((trigger, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">"{trigger.trigger}"</h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              trigger.correlation > 0.7 ? 'bg-red-100 text-red-800' :
                              trigger.correlation > 0.4 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {Math.round(trigger.correlation * 100)}% correlation
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Often associated with <span className="font-medium">{trigger.mood}</span> mood
                            ({trigger.frequency} occurrences)
                          </p>
                        </div>
                      ))}
                    </div>

                    {insights.recommendations && insights.recommendations.length > 0 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <h4 className="font-medium text-amber-900 mb-2 flex items-center">
                          <Lightbulb className="w-4 h-4 mr-2" />
                          Recommendations
                        </h4>
                        <ul className="space-y-1">
                          {insights.recommendations.map((rec, index) => (
                            <li key={index} className="text-sm text-amber-800 flex items-start">
                              <span className="text-amber-600 mr-2">•</span>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No trigger patterns detected yet</p>
                    <p className="text-sm mt-1">Continue journaling to identify mood patterns</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'patterns' && (
              <div className="space-y-4">
                {insights.patterns && insights.patterns.length > 0 ? (
                  <div className="space-y-3">
                    {insights.patterns.map((pattern, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <TrendingUp className="w-5 h-5 text-indigo-600 mr-3 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-gray-700">{pattern}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No patterns detected yet</p>
                    <p className="text-sm mt-1">More journal entries needed for pattern analysis</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
