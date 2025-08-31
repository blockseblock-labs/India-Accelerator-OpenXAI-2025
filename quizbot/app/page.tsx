"use client"

import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, CheckCircle, XCircle, Loader, Zap, Trophy, Target, Clock, Star, Lightbulb, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';

type MCQ = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  difficulty?: string;
  explanation?: string;
};

// Floating Animation Component
function FloatingElement({ children, delay = 0, className = "" }: { 
  children: React.ReactNode; 
  delay?: number; 
  className?: string; 
}) {
  return (
    <div 
      className={`animate-bounce ${className}`}
      style={{ 
        animationDelay: `${delay}s`,
        animationDuration: '3s'
      }}
    >
      {children}
    </div>
  );
}

// Animated Loader Component
function QuizLoader() {
  const [dots, setDots] = useState('');
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);
  
  const tips = [
    "🧠 AI is analyzing your topic...",
    "📚 Generating thoughtful questions...",
    "🎯 Crafting multiple choice options...",
    "✨ Adding explanations and difficulty levels...",
    "🚀 Almost ready for your quiz!"
  ];
  
  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    
    const progressInterval = setInterval(() => {
      setProgress(prev => prev >= 100 ? 0 : prev + 1.5);
    }, 80);
    
    const tipInterval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % tips.length);
    }, 2000);
    
    return () => {
      clearInterval(dotInterval);
      clearInterval(progressInterval);
      clearInterval(tipInterval);
    };
  }, []);

  return (
    <Card className="mx-auto max-w-md">
      <CardContent className="pt-8 pb-8">
        <div className="flex flex-col items-center space-y-6">
          {/* Animated Brain with Floating Elements */}
          <div className="relative">
            <div className="absolute inset-0 animate-pulse">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-20 animate-ping"></div>
            </div>
            <FloatingElement>
              <Brain className="w-16 h-16 text-purple-600" />
            </FloatingElement>
            <FloatingElement delay={0.5} className="absolute -top-2 -right-2">
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </FloatingElement>
            <FloatingElement delay={1} className="absolute -bottom-1 -left-2">
              <Lightbulb className="w-5 h-5 text-orange-400" />
            </FloatingElement>
            <FloatingElement delay={1.5} className="absolute top-0 left-0">
              <Star className="w-4 h-4 text-blue-400" />
            </FloatingElement>
          </div>
          
          {/* Loading Text */}
          <div className="text-center space-y-3">
            <h3 className="text-xl font-semibold text-gray-800">
              Crafting your quiz{dots}
            </h3>
            <div className="h-6 flex items-center justify-center">
              <p className="text-gray-600 text-sm transition-all duration-500 ease-in-out">
                {tips[currentTip]}
              </p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Processing...</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
          
          {/* Animated Icons */}
          <div className="flex space-x-4">
            {([Clock, Target, Trophy] as const).map((Icon, idx) => (
              <FloatingElement key={idx} delay={idx * 0.3}>
                <Icon className="w-5 h-5 text-purple-400 opacity-60" />
              </FloatingElement>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Stats Component
function QuizStats({ score, total, percentage }: { 
  score: number; 
  total: number; 
  percentage: number; 
}) {
  return (
    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 rounded-full">
              <Trophy className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Quiz Complete!</h3>
              <p className="text-gray-600">You scored {score} out of {total} questions</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-purple-600">
              {percentage}%
            </div>
            <Badge variant={percentage >= 80 ? "default" : percentage >= 60 ? "secondary" : "destructive"}>
              {percentage >= 80 ? "Excellent!" : percentage >= 60 ? "Good Job!" : "Keep Learning!"}
            </Badge>
          </div>
        </div>
        <div className="mt-4">
          <Progress value={percentage} className="h-3" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function HomePage() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<MCQ[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, number>>({});

  async function handleGenerate() {
    setError(null);
    setQuestions(null);
    setSelected({});
    setLoading(true);
    
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // CHANGED: Removed the 'model' property, as it's handled by the backend
        body: JSON.stringify({ prompt: topic, count: 5 })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to generate');
      } else {
        setQuestions(data.questions || []);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }

  function chooseOption(qid: string, idx: number) {
    setSelected(prev => ({ ...prev, [qid]: idx }));
  }

  function calculateScore() {
    if (!questions) return { score: 0, percentage: 0 };
    const score = questions.reduce((acc, q) => {
      return acc + (selected[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    return { score, percentage: Math.round((score / questions.length) * 100) };
  }

  const { score, percentage } = calculateScore();
  const totalQuestions = questions?.length || 0;
  const allAnswered = questions && Object.keys(selected).length === questions.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-pink-200 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-20 w-28 h-28 bg-blue-200 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 right-10 w-36 h-36 bg-yellow-200 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-8">
        {/* Header with Enhanced Design */}
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                QuizCraft AI
              </h1>
              <div className="flex items-center justify-center gap-1 mt-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                ))}
              </div>
            </div>
          </div>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto leading-relaxed">
            Generate personalized multiple-choice quizzes on any topic using advanced AI technology
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-500 mt-4">
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              <span>AI-Powered</span>
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              <span>Instant Results</span>
            </div>
            <div className="flex items-center gap-1">
              <Lightbulb className="w-4 h-4" />
              <span>Any Topic</span>
            </div>
          </div>
        </div>

        {/* Enhanced Input Section */}
        <Card className="mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter any topic... (e.g., 'Photosynthesis', 'World War II', 'JavaScript')"
                    className="h-14 text-lg px-6 border-2 focus:border-purple-500 transition-all duration-300"
                    disabled={loading}
                    onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => {
                      if (e.key === 'Enter' && !loading && topic.trim()) {
                        handleGenerate();
                      }
                    }}
                  />
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  size="lg"
                  className="h-14 px-8 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate Quiz
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
              
              {/* Quick Topic Suggestions */}
              {!loading && !questions && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-sm text-gray-500 mr-2">Quick suggestions:</span>
                  {(['Python Programming', 'Ancient Rome', 'Climate Change', 'Human Anatomy', 'Space Exploration'] as const).map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      onClick={() => setTopic(suggestion)}
                      className="text-xs hover:bg-purple-50 hover:border-purple-300 transition-all duration-200"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <Alert className="mb-8 border-red-200 bg-red-50">
            <XCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-700">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center mb-8">
            <QuizLoader />
          </div>
        )}

        {/* Results Summary */}
        {allAnswered && (
          <div className="mb-8">
            <QuizStats score={score} total={totalQuestions} percentage={percentage} />
          </div>
        )}

        {/* No Questions Message */}
        {questions && questions.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Brain className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No Questions Generated</h3>
              <p className="text-gray-500">Try a different topic or be more specific!</p>
            </CardContent>
          </Card>
        )}

        {/* Questions */}
        <div className="space-y-6">
          {questions?.map((q, i) => {
            const sel = selected[q.id];
            const isAnswered: boolean = sel !== undefined;
            const isCorrect: boolean = sel === q.correctIndex;
            
            return (
              <Card
                key={q.id}
                className="transition-all duration-300 hover:shadow-xl bg-white/90 backdrop-blur-sm border-0 shadow-lg"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-sm font-bold shadow-lg">
                        {i + 1}
                      </div>
                      {q.difficulty && (
                        <Badge 
                          variant={q.difficulty === 'easy' ? 'secondary' : q.difficulty === 'medium' ? 'default' : 'destructive'}
                          className="font-medium"
                        >
                          {q.difficulty}
                        </Badge>
                      )}
                    </div>
                    {isAnswered && (
                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Correct
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />
                            Incorrect
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <h3 className="text-lg font-semibold text-gray-800 mb-6 leading-relaxed">
                    {q.question}
                  </h3>

                  {/* Options */}
                  <div className="space-y-3 mb-6">
                    {q.options.map((opt: string, idx: number) => {
                      const isSelected: boolean = sel === idx;
                      const isCorrectOption: boolean = idx === q.correctIndex;
                      
                      let buttonClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 group relative ";
                      
                      if (!isAnswered) {
                        buttonClass += isSelected 
                          ? "border-purple-500 bg-purple-50 text-purple-700 shadow-md"
                          : "border-gray-200 hover:border-purple-300 hover:shadow-md bg-white hover:bg-purple-50/50";
                      } else {
                        if (isCorrectOption) {
                          buttonClass += "border-green-500 bg-green-50 text-green-700 shadow-md";
                        } else if (isSelected && !isCorrectOption) {
                          buttonClass += "border-red-500 bg-red-50 text-red-700 shadow-md";
                        } else {
                          buttonClass += "border-gray-200 bg-gray-50 text-gray-600";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => chooseOption(q.id, idx)}
                          disabled={isAnswered}
                          className={buttonClass}
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-current text-sm font-bold shadow-sm">
                              {String.fromCharCode(65 + idx)}
                            </div>
                            <span className="flex-1 font-medium">{opt}</span>
                            <div className="flex items-center gap-2">
                              {isAnswered && isCorrectOption && (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                              )}
                              {isAnswered && isSelected && !isCorrectOption && (
                                <XCircle className="w-5 h-5 text-red-500" />
                              )}
                              {!isAnswered && (
                                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-50 transition-opacity duration-200" />
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {isAnswered && q.explanation && (
                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                      <div className="flex items-start gap-3">
                        <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold text-blue-800 mb-1">Explanation</h4>
                          <p className="text-blue-700 text-sm leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Enhanced Footer */}
        {questions && questions.length > 0 && (
          <Card className="mt-12 bg-gradient-to-r from-gray-50 to-gray-100 border-0">
            <CardContent className="text-center py-8">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Brain className="w-5 h-5 text-purple-600" />
                {/* CHANGED: Updated the branding to Gemma AI */}
                <span className="text-gray-600 font-medium">Powered by Gemma AI</span>
              </div>
              <p className="text-gray-500 text-sm">
                Made with ❤️ for learning • Generate unlimited quizzes on any topic
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}