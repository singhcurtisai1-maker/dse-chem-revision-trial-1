import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Target, Lightbulb, BookOpen } from 'lucide-react';

const CAMPAIGN_ORDER = [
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

export default function LearningDashboard({ gameResults }) {
  // Calculate performance per topic
  const topicPerformance = CAMPAIGN_ORDER.map(topic => {
    const topicGames = gameResults.filter(r => r.unitChosen === topic);
    const wins = topicGames.filter(r => r.outcome === 'Win').length;
    const totalQuestions = topicGames.reduce((sum, game) => {
      return sum + (game.questionLog?.length || 0);
    }, 0);
    const correctAnswers = topicGames.reduce((sum, game) => {
      return sum + (game.questionLog?.filter(q => q.isCorrect).length || 0);
    }, 0);
    
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const winRate = topicGames.length > 0 ? (wins / topicGames.length) * 100 : 0;
    
    return {
      topic: topic.split(' - ')[0], // Shortened name
      fullTopic: topic,
      games: topicGames.length,
      accuracy: Math.round(accuracy),
      winRate: Math.round(winRate),
      score: Math.round((accuracy + winRate) / 2), // Combined score
      totalQuestions,
      correctAnswers
    };
  }).filter(t => t.games > 0); // Only show topics that have been attempted

  // Strengths & Weaknesses - ensure NO overlap
  const sortedByScore = [...topicPerformance].sort((a, b) => b.score - a.score);
  
  let strongTopics = [];
  let weakTopics = [];
  
  if (sortedByScore.length >= 6) {
    // 6+ topics: top 3 and bottom 3 (no overlap)
    strongTopics = sortedByScore.slice(0, 3);
    weakTopics = sortedByScore.slice(-3).reverse();
  } else if (sortedByScore.length === 5) {
    // 5 topics: top 2 and bottom 3
    strongTopics = sortedByScore.slice(0, 2);
    weakTopics = sortedByScore.slice(-3).reverse();
  } else if (sortedByScore.length === 4) {
    // 4 topics: top 2 and bottom 2
    strongTopics = sortedByScore.slice(0, 2);
    weakTopics = sortedByScore.slice(-2).reverse();
  } else if (sortedByScore.length === 3) {
    // 3 topics: top 1 and bottom 2
    strongTopics = sortedByScore.slice(0, 1);
    weakTopics = sortedByScore.slice(-2).reverse();
  } else if (sortedByScore.length === 2) {
    // 2 topics: top 1 and bottom 1
    strongTopics = sortedByScore.slice(0, 1);
    weakTopics = sortedByScore.slice(-1);
  } else if (sortedByScore.length === 1) {
    // 1 topic: classify by score (>= 60% is strength)
    if (sortedByScore[0].score >= 60) {
      strongTopics = sortedByScore;
      weakTopics = [];
    } else {
      strongTopics = [];
      weakTopics = sortedByScore;
    }
  }

  // Prepare data for radar chart
  const radarData = topicPerformance.map(t => ({
    topic: t.topic,
    score: t.score
  }));

  // Prepare data for bar chart - sort by campaign order
  const barData = topicPerformance.sort((a, b) => {
    const indexA = CAMPAIGN_ORDER.indexOf(a.fullTopic);
    const indexB = CAMPAIGN_ORDER.indexOf(b.fullTopic);
    return indexA - indexB;
  });

  // Generate insights
  const avgAccuracy = topicPerformance.length > 0 
    ? Math.round(topicPerformance.reduce((sum, t) => sum + t.accuracy, 0) / topicPerformance.length)
    : 0;
  
  const avgWinRate = topicPerformance.length > 0
    ? Math.round(topicPerformance.reduce((sum, t) => sum + t.winRate, 0) / topicPerformance.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-3xl font-black text-slate-800">{avgAccuracy}%</div>
            <div className="text-sm text-slate-500">Avg Accuracy</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-3xl font-black text-green-600">{avgWinRate}%</div>
            <div className="text-sm text-slate-500">Avg Win Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <BookOpen className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="text-3xl font-black text-slate-800">{topicPerformance.length}</div>
            <div className="text-sm text-slate-500">Topics Attempted</div>
          </CardContent>
        </Card>
      </div>

      {/* Ability Distribution - Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🎯 Ability Distribution
          </CardTitle>
          <p className="text-sm text-slate-500">Visual representation of your performance across all topics</p>
        </CardHeader>
        <CardContent>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="topic" tick={{ fontSize: 11, fill: '#64748b' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Performance Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value) => [`${value}%`, 'Score']}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-slate-400">
              No data yet. Start playing to see your ability distribution!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance by Topic - Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📊 Performance by Topic
          </CardTitle>
          <p className="text-sm text-slate-500">Detailed breakdown of your scores (Accuracy + Win Rate combined)</p>
        </CardHeader>
        <CardContent>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="topic" tick={{ fontSize: 11, fill: '#64748b' }} angle={-45} textAnchor="end" height={100} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value, name, props) => {
                    const data = props.payload;
                    return [
                      <div key="tooltip">
                        <div>Score: {value}%</div>
                        <div className="text-xs text-slate-500">Accuracy: {data.accuracy}%</div>
                        <div className="text-xs text-slate-500">Win Rate: {data.winRate}%</div>
                        <div className="text-xs text-slate-500">Games: {data.games}</div>
                      </div>,
                      ''
                    ];
                  }}
                />
                <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-slate-400">
              No data yet. Complete some battles to see your topic performance!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card className="border-2 border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <TrendingUp className="w-5 h-5" /> 💪 Your Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            {strongTopics.length > 0 ? (
              <div className="space-y-3">
                {strongTopics.map((topic, idx) => (
                  <div key={topic.fullTopic} className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{['🥇', '🥈', '🥉'][idx]}</span>
                      <span className="font-bold text-sm">{topic.fullTopic}</span>
                    </div>
                    <div className="text-xs text-slate-600 ml-7">
                      • Score: <span className="font-bold text-green-600">{topic.score}%</span> (Accuracy: {topic.accuracy}%, Win Rate: {topic.winRate}%)
                    </div>
                    <div className="text-xs text-slate-600 ml-7">
                      • Played {topic.games} games, answered {topic.correctAnswers}/{topic.totalQuestions} questions correctly
                    </div>
                  </div>
                ))}
                <div className="bg-white rounded-lg p-3 mt-3 border-l-4 border-green-500">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">✨</span>
                    <div className="flex-1">
                      <div className="font-bold text-sm text-green-700 mb-1">Keep up the great work!</div>
                      <ul className="text-xs text-slate-600 space-y-1">
                        <li>• 📚 Maintain your knowledge by reviewing these topics regularly</li>
                        <li>• 🎓 Challenge yourself with harder questions in these areas</li>
                        <li>• 👥 Help others by explaining these concepts to classmates</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                Complete more topics to see your strengths!
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weaknesses */}
        <Card className="border-2 border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <TrendingDown className="w-5 h-5" /> 🎯 Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weakTopics.length > 0 ? (
              <div className="space-y-3">
                {weakTopics.map((topic) => (
                  <div key={topic.fullTopic} className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">⚠️</span>
                      <span className="font-bold text-sm">{topic.fullTopic}</span>
                    </div>
                    <div className="text-xs text-slate-600 ml-7">
                      • Score: <span className="font-bold text-orange-600">{topic.score}%</span> (Accuracy: {topic.accuracy}%, Win Rate: {topic.winRate}%)
                    </div>
                    <div className="text-xs text-slate-600 ml-7">
                      • Played {topic.games} games, needs more practice
                    </div>
                  </div>
                ))}
                <div className="bg-white rounded-lg p-3 mt-3 border-l-4 border-orange-500">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="font-bold text-sm text-orange-700 mb-1">Study Tips for Improvement</div>
                      <ul className="text-xs text-slate-600 space-y-1">
                        <li>• 📖 Review fundamental concepts in these topics</li>
                        <li>• 🔁 Practice with spaced repetition for better retention</li>
                        <li>• 📝 Make summary notes highlighting key formulas and concepts</li>
                        <li>• 🎥 Watch video tutorials for visual explanations</li>
                        <li>• 💡 Use the AI Tutor to get personalized help</li>
                        <li>• ⏰ Set study reminders for consistent practice</li>
                        <li>• 🤝 Form study groups to discuss difficult concepts</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                Complete more topics to identify improvement areas!
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Topic Table */}
      <Card>
        <CardHeader>
          <CardTitle>📋 Detailed Topic Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          {topicPerformance.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Topic</th>
                    <th className="text-center p-2">Games</th>
                    <th className="text-center p-2">Accuracy</th>
                    <th className="text-center p-2">Win Rate</th>
                    <th className="text-center p-2">Overall Score</th>
                  </tr>
                </thead>
                <tbody>
                  {barData.map((topic) => (
                    <tr key={topic.fullTopic} className="border-b hover:bg-slate-50">
                      <td className="p-2 font-medium">{topic.fullTopic}</td>
                      <td className="text-center p-2">{topic.games}</td>
                      <td className="text-center p-2">
                        <span className={`font-bold ${topic.accuracy >= 70 ? 'text-green-600' : topic.accuracy >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {topic.accuracy}%
                        </span>
                      </td>
                      <td className="text-center p-2">
                        <span className={`font-bold ${topic.winRate >= 70 ? 'text-green-600' : topic.winRate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {topic.winRate}%
                        </span>
                      </td>
                      <td className="text-center p-2">
                        <span className={`font-bold ${topic.score >= 70 ? 'text-green-600' : topic.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {topic.score}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              No statistics available yet. Start playing to track your progress!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}