import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function QuestionCard({ 
  questionData, 
  onAnswer, 
  feedback, 
  onNext 
}) {
  if (!questionData) return null;

  const isAnswered = feedback !== null;

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white/90 backdrop-blur-sm border-2 border-sky-200 shadow-xl rounded-2xl overflow-hidden mt-4">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold px-2 py-1 bg-sky-100 text-sky-700 rounded-full uppercase tracking-wider">
            {questionData.difficulty}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {questionData.unit}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-6 leading-snug">
          {questionData.question}
        </h3>

        <div className="grid gap-3">
          {questionData.options.map((option, index) => {
            let buttonStyle = "bg-white hover:bg-sky-50 border-2 border-slate-200 text-slate-700 hover:border-sky-300";
            let icon = null;

            if (isAnswered) {
              if (index === questionData.correctIndex) {
                buttonStyle = "bg-green-100 border-2 border-green-500 text-green-800";
                icon = <CheckCircle2 className="w-5 h-5 text-green-600" />;
              } else if (index === feedback.selectedIndex) {
                buttonStyle = "bg-red-100 border-2 border-red-500 text-red-800";
                icon = <XCircle className="w-5 h-5 text-red-600" />;
              } else {
                buttonStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
              }
            }

            return (
              <motion.button
                key={index}
                whileHover={!isAnswered ? { scale: 1.01 } : {}}
                whileTap={!isAnswered ? { scale: 0.98 } : {}}
                className={`relative w-full p-4 rounded-xl text-left font-medium transition-all duration-200 flex justify-between items-center ${buttonStyle}`}
                onClick={() => !isAnswered && onAnswer(index)}
                disabled={isAnswered}
              >
                <span>{option}</span>
                {icon}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {isAnswered && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 bg-sky-50 rounded-xl p-4 border border-sky-100"
            >
              <div className="flex items-start gap-3">
                <div className="bg-sky-200 p-2 rounded-full">
                  <div className="text-xl">💡</div>
                </div>
                <div>
                  <h4 className="font-bold text-sky-800 mb-1">Explanation</h4>
                  <p className="text-sky-700 text-sm leading-relaxed">
                    {questionData.explanation}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={onNext}
                  className="bg-sky-500 hover:bg-sky-600 text-white rounded-full px-6"
                >
                  Next Question <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}