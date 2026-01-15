import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function AutoSizeOption({ html, minSize = 9, maxSize = 14 }) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [fontSize, setFontSize] = useState(maxSize);

  useEffect(() => {
    if (!containerRef.current || !textRef.current) return;
    
    setFontSize(maxSize);
    
    requestAnimationFrame(() => {
      if (!containerRef.current || !textRef.current) return;
      
      const container = containerRef.current;
      const text = textRef.current;
      
      let currentSize = maxSize;
      
      while (currentSize > minSize) {
        text.style.fontSize = `${currentSize}px`;
        
        if (text.scrollHeight <= container.clientHeight) {
          break;
        }
        currentSize -= 1;
      }
      
      setFontSize(currentSize);
    });
  }, [html, minSize, maxSize]);

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden min-w-0">
      <div 
        ref={textRef}
        className="font-bold text-slate-700 option-content"
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.3 }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export default function MovesMenu({ options, onSelect, removedIndices = [] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full bg-slate-100 p-2 border-4 border-slate-700 rounded-lg h-full">
      {options.map((option, index) => {
        const isRemoved = removedIndices.includes(index);
        return (
            <motion.button
              key={index}
              disabled={isRemoved}
              whileHover={!isRemoved ? { scale: 1.02, backgroundColor: "#f0f9ff" } : {}}
              whileTap={!isRemoved ? { scale: 0.98 } : {}}
              className={`bg-white border-2 rounded-lg p-2 text-left transition-colors relative group flex items-center h-full
                  ${isRemoved ? 'opacity-30 cursor-not-allowed border-slate-200' : 'border-slate-400 hover:border-sky-500 hover:text-sky-700'}`}
              onClick={() => !isRemoved && onSelect(index)}
            >
              <span className="flex-shrink-0 text-slate-300 font-black text-lg group-hover:text-sky-200 mr-2 w-6">
                {String.fromCharCode(65 + index)}
              </span>
              <AutoSizeOption html={option} />
            </motion.button>
        );
      })}
    </div>
  );
}