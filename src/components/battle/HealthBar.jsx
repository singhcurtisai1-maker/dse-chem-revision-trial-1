import React from 'react';
import { motion } from 'framer-motion';

export default function HealthBar({ current, max, label, color = "bg-green-500", isPlayer }) {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  return (
    <div className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'} w-full max-w-md`}>
      <div className="flex justify-between w-full mb-1 px-1">
        <span className="font-bold text-slate-700 text-lg">{label}</span>
        <span className="font-mono font-bold text-slate-600">{current}/{max} HP</span>
      </div>
      <div className="w-full h-6 bg-slate-200 rounded-full overflow-hidden border-2 border-slate-300 shadow-inner">
        <motion.div 
          className={`h-full ${color} shadow-md`}
          initial={{ width: "100%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
        />
      </div>
    </div>
  );
}