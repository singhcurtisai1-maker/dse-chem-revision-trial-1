import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, Bot, User, Loader2, Brain, Target, TrendingUp, BookOpen, RefreshCw } from 'lucide-react';

const TOPICS = [
  "Topic 1 - Planet Earth",
  "Topic 2 - Microscopic World (I)",
  "Topic 3 - Metals",
  "Topic 4 - Acids and Bases",
  "Topic 5 - Fossil Fuels and Carbon Compounds",
  "Topic 6 - Microscopic World (II)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis",
  "Topic 8 - Chemical Reactions and Energy",
  "Topic 9 - Rate of Reaction",
  "Topic 10 - Chemical Equilibrium",
  "Topic 11 - Chemistry of Carbon Compounds",
  "Topic 12 - Patterns in the Chemical World"
];

export default function AITutor({ gameResults = [], questionMastery = {} }) {
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI Chemistry Tutor. Ask me anything about chemistry, or check your Performance Analysis for personalized study recommendations!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analyzingPerformance, setAnalyzingPerformance] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState([]);
  const [loadingPractice, setLoadingPractice] = useState(false);

  // Calculate performance stats
  const performanceStats = React.useMemo(() => {
    const topicStats = {};
    
    TOPICS.forEach(topic => {
      const games = gameResults.filter(r => r.unitChosen === topic);
      const wins = games.filter(r => r.outcome === 'Win').length;
      const totalMistakes = games.reduce((sum, g) => sum + (g.mistakeCount || 0), 0);
      const avgMistakes = games.length > 0 ? totalMistakes / games.length : 0;
      
      topicStats[topic] = {
        games: games.length,
        wins,
        winRate: games.length > 0 ? (wins / games.length) * 100 : 0,
        avgMistakes,
        lastPlayed: games.length > 0 ? games[0].created_date : null
      };
    });

    // Identify weak and strong areas
    const weakAreas = TOPICS.filter(t => 
      topicStats[t].games > 0 && topicStats[t].winRate < 50
    );
    const strongAreas = TOPICS.filter(t => 
      topicStats[t].games >= 3 && topicStats[t].winRate >= 80
    );
    const neverPlayed = TOPICS.filter(t => topicStats[t].games === 0);

    return { topicStats, weakAreas, strongAreas, neverPlayed };
  }, [gameResults]);

  // Analyze performance with AI
  const analyzePerformance = async () => {
    setAnalyzingPerformance(true);
    try {
      const statsText = TOPICS.map(t => {
        const s = performanceStats.topicStats[t];
        return `${t}: ${s.games} games, ${s.winRate.toFixed(0)}% win rate, avg ${s.avgMistakes.toFixed(1)} mistakes`;
      }).join('\n');

      const response = await base44.integrations.Core.InvokeLLM({
        model: 'gemini-3-pro',
        prompt: `You are an expert chemistry tutor analyzing a student's DSE Chemistry performance.

Student Performance Data:
${statsText}

Weak Areas (below 50% win rate): ${performanceStats.weakAreas.join(', ') || 'None'}
Strong Areas (80%+ win rate): ${performanceStats.strongAreas.join(', ') || 'None'}
Never Played: ${performanceStats.neverPlayed.join(', ') || 'None'}

Provide a detailed, personalized analysis:
1. Overall Assessment (2-3 sentences)
2. Top 3 Priority Topics to Focus On (with specific reasons why)
3. Specific Concepts to Review in Each Weak Area
4. Study Strategy Recommendations (3-4 actionable tips)
5. Encouragement based on their progress

Be specific, encouraging, and actionable. Use bullet points for clarity.`,
        response_json_schema: {
          type: "object",
          properties: {
            overallAssessment: { type: "string" },
            priorityTopics: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  topic: { type: "string" },
                  reason: { type: "string" },
                  conceptsToReview: { type: "array", items: { type: "string" } }
                }
              }
            },
            studyStrategies: { type: "array", items: { type: "string" } },
            encouragement: { type: "string" }
          }
        }
      });

      setAnalysis(response);
    } catch (error) {
      console.error("Analysis Error:", error);
    } finally {
      setAnalyzingPerformance(false);
    }
  };

  // Generate practice questions for weak areas
  const generatePracticeQuestions = async () => {
    if (performanceStats.weakAreas.length === 0) return;
    setLoadingPractice(true);
    try {
      const weakTopic = performanceStats.weakAreas[0];
      const response = await base44.integrations.Core.InvokeLLM({
        model: 'gemini-3-pro',
        prompt: `Generate 5 targeted practice questions for DSE Chemistry on "${weakTopic}".
Focus on common misconceptions and challenging concepts.
Each question should test a different aspect of the topic.
Provide clear explanations for each answer.`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correctIndex: { type: "number" },
                  explanation: { type: "string" },
                  concept: { type: "string" }
                }
              }
            }
          }
        }
      });
      setPracticeQuestions(response.questions || []);
    } catch (error) {
      console.error("Practice generation error:", error);
    } finally {
      setLoadingPractice(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Fetch all uploaded teacher files
      const teacherFiles = await base44.entities.TeacherFile.filter({ type: 'file' });
      const fileContents = teacherFiles.map(f => f.content).filter(Boolean).join('\n\n');
      
      if (!fileContents) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: '抱歉，目前沒有可用的學習資料。請向老師尋求幫助或等待老師上傳相關文件。\n\nSorry, there are no learning materials available. Please ask your teacher for help or wait for them to upload relevant documents.' 
        }]);
        setIsLoading(false);
        return;
      }

      const conversation = messages.slice(-6).map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`).join('\n');
      const prompt = `You are a chemistry tutor for HKDSE Chemistry students. You can ONLY answer questions based on the uploaded learning materials below.

LEARNING MATERIALS:
${fileContents}

IMPORTANT RULES:
1. ONLY answer if the question is related to the learning materials above
2. If the question is NOT related to the materials, respond with: "抱歉，這個問題超出了上傳的學習資料範圍。請向老師尋求幫助。\n\nSorry, this question is beyond the uploaded learning materials. Please ask your teacher for help."
3. Use chemical formulas with proper subscripts where needed
4. Provide clear, helpful answers based ONLY on the provided materials

Recent Conversation:
${conversation}
Student: ${input}
Tutor:`;

      const response = await base44.integrations.Core.InvokeLLM({
        model: 'gemini-3-pro',
        prompt: prompt
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick question suggestions based on weak areas
  const quickQuestions = [
    "What are my weak areas?",
    "Explain redox reactions simply",
    "How do I balance equations?",
    "Tips for memorizing the periodic table",
    "What is Le Chatelier's principle?"
  ];

  return (
    <Card className="h-full flex flex-col border-4 border-slate-200 shadow-lg">
      <CardHeader className="bg-indigo-600 text-white py-3">
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-6 h-6" /> AI Chemistry Tutor
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid grid-cols-3 m-2">
            <TabsTrigger value="chat" className="text-xs"><Bot className="w-3 h-3 mr-1" /> Chat</TabsTrigger>
            <TabsTrigger value="analysis" className="text-xs"><Brain className="w-3 h-3 mr-1" /> Analysis</TabsTrigger>
            <TabsTrigger value="practice" className="text-xs"><Target className="w-3 h-3 mr-1" /> Practice</TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat" className="flex-1 flex flex-col p-2 pt-0 overflow-hidden m-0">
            <ScrollArea className="pr-2 mb-2 flex-shrink min-h-0" style={{ maxHeight: '350px' }}>
              <div className="space-y-3">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex gap-2 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-slate-700' : 'bg-indigo-600'}`}>
                        {m.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                      </div>
                      <div className={`p-2.5 rounded-lg text-sm ${
                        m.role === 'user' 
                          ? 'bg-slate-700 text-white rounded-tr-none' 
                          : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                      }`}>
                        <div className="whitespace-pre-wrap">{m.content}</div>
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 p-2 rounded-lg rounded-tl-none shadow-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      <span className="text-xs text-slate-500">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            {/* Quick Questions */}
            <div className="flex gap-1 flex-wrap mb-2">
              {quickQuestions.slice(0, 3).map((q, i) => (
                <Button 
                  key={i} 
                  size="sm" 
                  variant="outline" 
                  className="text-[10px] h-6 px-2"
                  onClick={() => setInput(q)}
                >
                  {q}
                </Button>
              ))}
            </div>

            <div className="flex gap-2">
              <Input 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question..."
                disabled={isLoading}
                className="border-2 border-slate-300 focus-visible:ring-indigo-500 text-sm"
              />
              <Button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-indigo-600 hover:bg-indigo-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="flex-1 overflow-y-auto p-3 pt-0 m-0">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-green-50 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-green-600">{performanceStats.strongAreas.length}</div>
                <div className="text-[10px] text-green-700">Strong Topics</div>
              </div>
              <div className="bg-red-50 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-red-600">{performanceStats.weakAreas.length}</div>
                <div className="text-[10px] text-red-700">Weak Topics</div>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-slate-600">{performanceStats.neverPlayed.length}</div>
                <div className="text-[10px] text-slate-700">Not Tried</div>
              </div>
            </div>

            {/* Analyze Button */}
            <Button 
              onClick={analyzePerformance} 
              disabled={analyzingPerformance}
              className="w-full mb-3 bg-indigo-600 hover:bg-indigo-700"
            >
              {analyzingPerformance ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
              ) : (
                <><Brain className="w-4 h-4 mr-2" /> Get AI Performance Analysis</>
              )}
            </Button>

            {/* Analysis Results */}
            {analysis && (
              <div className="space-y-3">
                <div className="bg-indigo-50 p-3 rounded-lg">
                  <div className="font-bold text-indigo-800 text-sm mb-1 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" /> Overall Assessment
                  </div>
                  <p className="text-sm text-indigo-900">{analysis.overallAssessment}</p>
                </div>

                <div className="bg-orange-50 p-3 rounded-lg">
                  <div className="font-bold text-orange-800 text-sm mb-2 flex items-center gap-1">
                    <Target className="w-4 h-4" /> Priority Topics
                  </div>
                  {analysis.priorityTopics?.map((t, i) => (
                    <div key={i} className="mb-2 last:mb-0">
                      <div className="font-medium text-sm text-orange-900">{i + 1}. {t.topic}</div>
                      <div className="text-xs text-orange-700">{t.reason}</div>
                      {t.conceptsToReview?.length > 0 && (
                        <div className="text-xs text-orange-600 mt-1">
                          Review: {t.conceptsToReview.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="font-bold text-blue-800 text-sm mb-2 flex items-center gap-1">
                    <BookOpen className="w-4 h-4" /> Study Strategies
                  </div>
                  <ul className="space-y-1">
                    {analysis.studyStrategies?.map((s, i) => (
                      <li key={i} className="text-xs text-blue-900 flex gap-2">
                        <span>•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-sm text-green-800">{analysis.encouragement}</div>
                </div>
              </div>
            )}

            {/* Topic Performance List */}
            {!analysis && (
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-500 mb-2">Topic Performance</div>
                {TOPICS.map(topic => {
                  const stats = performanceStats.topicStats[topic];
                  const isWeak = performanceStats.weakAreas.includes(topic);
                  const isStrong = performanceStats.strongAreas.includes(topic);
                  return (
                    <div 
                      key={topic} 
                      className={`flex items-center justify-between p-2 rounded text-xs ${
                        isWeak ? 'bg-red-50' : isStrong ? 'bg-green-50' : 'bg-slate-50'
                      }`}
                    >
                      <span className="truncate flex-1">{topic.split(' - ')[0]}</span>
                      <span className={`font-bold ${isWeak ? 'text-red-600' : isStrong ? 'text-green-600' : 'text-slate-600'}`}>
                        {stats.games > 0 ? `${stats.winRate.toFixed(0)}%` : '-'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Practice Tab */}
          <TabsContent value="practice" className="flex-1 overflow-y-auto p-3 pt-0 m-0">
            {performanceStats.weakAreas.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No weak areas detected!</p>
                <p className="text-xs">Keep practicing to maintain your skills.</p>
              </div>
            ) : (
              <>
                <div className="bg-orange-50 p-3 rounded-lg mb-3">
                  <div className="font-bold text-orange-800 text-sm mb-1">Focus Area</div>
                  <div className="text-orange-700 text-sm">{performanceStats.weakAreas[0]}</div>
                </div>

                <Button 
                  onClick={generatePracticeQuestions} 
                  disabled={loadingPractice}
                  className="w-full mb-3"
                  variant="outline"
                >
                  {loadingPractice ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
                  ) : (
                    <><RefreshCw className="w-4 h-4 mr-2" /> Generate Practice Questions</>
                  )}
                </Button>

                {practiceQuestions.length > 0 && (
                  <div className="space-y-3">
                    {practiceQuestions.map((q, i) => (
                      <PracticeQuestion key={i} question={q} index={i} />
                    ))}
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Practice Question Component
function PracticeQuestion({ question, index }) {
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="bg-white border rounded-lg p-3">
      <div className="text-xs font-bold text-slate-500 mb-1">Q{index + 1}: {question.concept}</div>
      <div className="text-sm mb-2">{question.question}</div>
      <div className="space-y-1">
        {question.options?.map((opt, i) => (
          <button
            key={i}
            onClick={() => { setSelected(i); setRevealed(true); }}
            disabled={revealed}
            className={`w-full text-left p-2 rounded text-xs transition-all ${
              revealed
                ? i === question.correctIndex
                  ? 'bg-green-100 border-green-300 border'
                  : i === selected
                    ? 'bg-red-100 border-red-300 border'
                    : 'bg-slate-50'
                : selected === i
                  ? 'bg-blue-100 border-blue-300 border'
                  : 'bg-slate-50 hover:bg-slate-100'
            }`}
          >
            {String.fromCharCode(65 + i)}. {opt}
          </button>
        ))}
      </div>
      {revealed && (
        <div className={`mt-2 p-2 rounded text-xs ${selected === question.correctIndex ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {question.explanation}
        </div>
      )}
    </div>
  );
}