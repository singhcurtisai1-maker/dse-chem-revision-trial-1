import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from 'lucide-react';

export default function DialogueBox({ text, onNext, showNextArrow = true }) {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSummarize = async (e) => {
    e.stopPropagation(); // Prevent triggering next
    setIsLoading(true);
    try {
      const contentToSummarize = typeof text === 'object' ? text.explanation : text;
      const correctAnswer = typeof text === 'object' ? text.correctOption : '';
      const wasCorrect = typeof text === 'object' ? text.isCorrect : true;
      
      const res = await base44.integrations.Core.InvokeLLM({
        model: 'gemini-3-pro',
        prompt: `You are a chemistry tutor helping a student understand why an answer is correct or incorrect.

The student ${wasCorrect ? 'answered correctly' : 'answered incorrectly'}.
${correctAnswer ? `The correct answer is: ${correctAnswer}` : ''}

Original explanation: "${contentToSummarize}"

Please explain in simple terms:
1. Why the correct answer is right
2. The key chemistry concept being tested
3. A simple memory tip or analogy to remember this

Keep it concise (3-4 bullet points). Use HTML <sub> and <sup> tags for chemical formulas (e.g. H<sub>2</sub>O, Fe<sup>3+</sup>). Respond in the same language as the explanation (Chinese or English).`
      });
      setSummary(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  // Text can be a string (HTML) or an object { isCorrect, explanation, correctOption }
  
  const renderContent = () => {
    if (typeof text === 'string') {
      return <div dangerouslySetInnerHTML={{ __html: text }} />;
    }
    
    if (text && typeof text === 'object') {
      return (
        <div>
          <div className={`text-2xl font-black mb-2 ${text.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
            {text.isCorrect ? "Correct!" : "Incorrect!"}
          </div>
          

          
          {!text.isCorrect && (
            <div className="mb-3">
              正確答案：<span className="font-bold bg-yellow-100 px-1" dangerouslySetInnerHTML={{ __html: text.correctOption }} />
            </div>
          )}
          <div className="text-base md:text-lg text-slate-700">
            {typeof text.explanation === 'string' ? (
              <div dangerouslySetInnerHTML={{ __html: text.explanation }} />
            ) : (
              text.explanation
            )}
          </div>

          {/* AI Summary Button */}
          <div className="mt-4 flex flex-col items-start gap-2">
            {!summary && !isLoading && (
              <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  onClick={handleSummarize}
              >
                  <Sparkles className="w-4 h-4 mr-2" /> AI Summary
              </Button>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-purple-500">
                  <Loader2 className="w-4 h-4 animate-spin" /> Summarizing...
              </div>
            )}

            {summary && (
              <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-purple-50 p-3 rounded-lg border border-purple-200 text-sm text-purple-900 w-full"
              >
                  <div className="font-bold mb-1 flex items-center gap-2">
                      <Sparkles className="w-3 h-3" /> Key Takeaways
                  </div>
                  <div className="whitespace-pre-line" dangerouslySetInnerHTML={{ __html: summary }} />
              </motion.div>
            )}
          </div>
          </div>
          );
          }
          return null;
          };

  return (
    <div 
      className="w-full h-full bg-white border-4 border-slate-700 rounded-lg p-4 md:p-6 shadow-xl cursor-pointer relative min-h-[120px] overflow-y-auto"
      onClick={onNext}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        {renderContent()}
      </motion.div>
      
      {showNextArrow && (
        <motion.div 
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="absolute bottom-4 right-4 text-red-500 text-2xl"
        >
          ▼
        </motion.div>
      )}
    </div>
  );
}