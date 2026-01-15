import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Sparkles, RotateCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from "framer-motion";

export default function FlashcardGenerator() {
  const [topic, setTopic] = useState('');
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const generateCards = async () => {
    if (!topic) return;
    setIsLoading(true);
    setCards([]);
    setCurrentIndex(0);
    setIsFlipped(false);

    try {
      const res = await base44.integrations.Core.InvokeLLM({
        model: 'gemini-3-pro',
        prompt: `Generate 5 chemistry flashcards about "${topic}". 
        Return ONLY a JSON object with a "flashcards" array, where each item has "front" (question/term) and "back" (answer/definition).
        Example: { "flashcards": [{ "front": "Symbol for Gold", "back": "Au" }] }`,
        response_json_schema: {
          type: "object",
          properties: {
            flashcards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  front: { type: "string" },
                  back: { type: "string" }
                },
                required: ["front", "back"]
              }
            }
          },
          required: ["flashcards"]
        }
      });

      if (res && res.flashcards) {
        setCards(res.flashcards);
      }
    } catch (error) {
      console.error("Generation Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <Card className="h-full flex flex-col border-4 border-slate-200 shadow-lg">
      <CardHeader className="bg-purple-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-6 h-6" /> AI Flashcard Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-6 bg-slate-50 overflow-hidden">
        <div className="flex gap-2 mb-6">
          <Select onValueChange={setTopic}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Select a Topic" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Atomic Structure">Atomic Structure</SelectItem>
              <SelectItem value="Periodic Table">Periodic Table</SelectItem>
              <SelectItem value="Ionic Bonding">Ionic Bonding</SelectItem>
              <SelectItem value="Covalent Bonding">Covalent Bonding</SelectItem>
              <SelectItem value="Acids and Bases">Acids and Bases</SelectItem>
              <SelectItem value="Redox Reactions">Redox Reactions</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={generateCards} 
            disabled={isLoading || !topic}
            className="bg-purple-600 hover:bg-purple-700 min-w-[120px]"
          >
            {isLoading ? <RotateCw className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4 mr-2" /> Generate</>}
          </Button>
        </div>

        {cards.length > 0 ? (
          <div className="flex-1 w-full flex flex-col items-center overflow-hidden">
            <div className="w-full flex-1 min-h-[200px] perspective-1000 cursor-pointer mb-4" onClick={() => setIsFlipped(!isFlipped)}>
              <motion.div 
                className="w-full h-full relative preserve-3d transition-transform duration-500"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Front */}
                <div 
                  className="absolute w-full h-full bg-white border-4 border-purple-200 rounded-xl flex items-center justify-center p-8 text-center shadow-md"
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                   <div className="space-y-4">
                     <div className="text-xs font-bold text-purple-500 uppercase tracking-wider">Question</div>
                     <div className="text-2xl font-bold text-slate-800">{cards[currentIndex].front}</div>
                     <div className="text-xs text-slate-400 mt-8">(Click to flip)</div>
                   </div>
                </div>

                {/* Back */}
                <div 
                  className="absolute w-full h-full bg-purple-100 border-4 border-purple-300 rounded-xl flex items-center justify-center p-8 text-center shadow-md"
                  style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                   <div className="space-y-4">
                     <div className="text-xs font-bold text-purple-600 uppercase tracking-wider">Answer</div>
                     <div className="text-xl font-medium text-slate-800">{cards[currentIndex].back}</div>
                   </div>
                </div>
              </motion.div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={prevCard} size="icon">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-bold text-slate-500">
                {currentIndex + 1} / {cards.length}
              </span>
              <Button variant="outline" onClick={nextCard} size="icon">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400 border-2 border-dashed border-slate-300 rounded-lg">
            <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Select a topic and generate cards to start studying!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}