import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Bell, Clock, Calendar, Target, Brain, Save, AlertTriangle } from 'lucide-react';
import { base44 } from "@/api/base44Client";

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

export default function StudyReminders({ userData, gameResults, onUpdate }) {
  const [settings, setSettings] = useState({
    enabled: false,
    frequency: 'daily',
    time: '18:00',
    topics: [],
    examDate: '',
    notifyWeakAreas: true,
    emailNotifications: true
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load existing settings
  useEffect(() => {
    if (userData?.studyReminders) {
      setSettings(prev => ({ ...prev, ...userData.studyReminders }));
    }
  }, [userData]);

  // Calculate weak areas from game performance
  const weakAreas = React.useMemo(() => {
    const topicStats = {};
    TOPICS.forEach(topic => {
      const games = gameResults?.filter(r => r.unitChosen === topic) || [];
      const wins = games.filter(r => r.outcome === 'Win').length;
      const winRate = games.length > 0 ? (wins / games.length) * 100 : 0;
      topicStats[topic] = { games: games.length, winRate };
    });

    // Topics with <50% win rate or never played
    return TOPICS.filter(topic => 
      topicStats[topic].games === 0 || topicStats[topic].winRate < 50
    );
  }, [gameResults]);

  const handleSave = async () => {
    if (!userData?.id) return;
    setSaving(true);
    try {
      await base44.entities.UserPokemon.update(userData.id, {
        studyReminders: settings
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      if (onUpdate) onUpdate();
    } catch (e) {
      console.error('Failed to save reminders:', e);
    }
    setSaving(false);
  };

  const toggleTopic = (topic) => {
    setSettings(prev => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter(t => t !== topic)
        : [...prev.topics, topic]
    }));
  };

  const selectAllWeakAreas = () => {
    setSettings(prev => ({
      ...prev,
      topics: [...new Set([...prev.topics, ...weakAreas])]
    }));
  };

  // Calculate days until exam
  const daysUntilExam = settings.examDate 
    ? Math.ceil((new Date(settings.examDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="space-y-6">
      {/* Main Toggle Card */}
      <Card className={settings.enabled ? 'border-blue-200 bg-blue-50/30' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5" /> Study Reminders
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enabled: checked }))}
            />
          </CardTitle>
        </CardHeader>
        {settings.enabled && (
          <CardContent className="space-y-6">
            {/* Frequency & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4" /> Reminder Frequency
                </Label>
                <Select
                  value={settings.frequency}
                  onValueChange={(v) => setSettings(prev => ({ ...prev, frequency: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="every_other_day">Every Other Day</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="before_exam">Before Exam Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4" /> Preferred Time
                </Label>
                <Input
                  type="time"
                  value={settings.time}
                  onChange={(e) => setSettings(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>

            {/* Exam Date */}
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" /> Upcoming Exam Date (Optional)
              </Label>
              <Input
                type="date"
                value={settings.examDate}
                onChange={(e) => setSettings(prev => ({ ...prev, examDate: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
              />
              {daysUntilExam !== null && daysUntilExam > 0 && (
                <p className="text-sm text-orange-600 mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  {daysUntilExam} days until exam! Reminders will intensify as the date approaches.
                </p>
              )}
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <div>
                <div className="font-medium">Email Notifications</div>
                <div className="text-sm text-slate-500">Receive reminders via email</div>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
              />
            </div>

            {/* Auto-detect weak areas */}
            <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <div>
                <div className="font-medium flex items-center gap-2">
                  <Brain className="w-4 h-4" /> Focus on Weak Areas
                </div>
                <div className="text-sm text-slate-500">AI will prioritize topics you struggle with</div>
              </div>
              <Switch
                checked={settings.notifyWeakAreas}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, notifyWeakAreas: checked }))}
              />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Topic Selection */}
      {settings.enabled && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5" /> Topics to Review
              </div>
              <Button size="sm" variant="outline" onClick={selectAllWeakAreas}>
                + Add Weak Areas ({weakAreas.length})
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {TOPICS.map(topic => {
                const isWeak = weakAreas.includes(topic);
                const isSelected = settings.topics.includes(topic);
                return (
                  <div
                    key={topic}
                    onClick={() => toggleTopic(topic)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-300' 
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Checkbox checked={isSelected} />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{topic.split(' - ')[0]}</div>
                      <div className="text-xs text-slate-500">{topic.split(' - ')[1]}</div>
                    </div>
                    {isWeak && (
                      <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
                        WEAK
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {settings.topics.length === 0 && (
              <p className="text-sm text-slate-400 text-center mt-4">
                Select topics you want to be reminded to practice
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Weak Areas Summary */}
      {settings.enabled && weakAreas.length > 0 && (
        <Card className="border-orange-200 bg-orange-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <AlertTriangle className="w-5 h-5" /> Areas Needing Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {weakAreas.map(topic => (
                <span 
                  key={topic} 
                  className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full"
                >
                  {topic.split(' - ')[0]}
                </span>
              ))}
            </div>
            <p className="text-sm text-orange-600 mt-3">
              Based on your game history, these topics need more practice.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <Button 
        onClick={handleSave} 
        disabled={saving}
        className={`w-full ${saved ? 'bg-green-500 hover:bg-green-600' : ''}`}
      >
        {saving ? (
          'Saving...'
        ) : saved ? (
          <><Save className="w-4 h-4 mr-2" /> Saved!</>
        ) : (
          <><Save className="w-4 h-4 mr-2" /> Save Reminder Settings</>
        )}
      </Button>
    </div>
  );
}