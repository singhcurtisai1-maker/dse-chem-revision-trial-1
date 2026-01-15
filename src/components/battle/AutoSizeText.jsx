import React, { useRef, useEffect, useState } from 'react';

export default function AutoSizeText({ 
  html, 
  className = "", 
  minFontSize = 10, 
  maxFontSize = 16,
  containerClassName = ""
}) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [fontSize, setFontSize] = useState(maxFontSize);

  useEffect(() => {
    if (!containerRef.current || !textRef.current) return;
    
    // Reset to max size first
    setFontSize(maxFontSize);
    
    // Use requestAnimationFrame to wait for render
    requestAnimationFrame(() => {
      if (!containerRef.current || !textRef.current) return;
      
      const container = containerRef.current;
      const text = textRef.current;
      
      let currentSize = maxFontSize;
      
      // Check if content overflows
      while (currentSize > minFontSize) {
        text.style.fontSize = `${currentSize}px`;
        
        if (text.scrollHeight <= container.clientHeight && 
            text.scrollWidth <= container.clientWidth) {
          break;
        }
        currentSize -= 1;
      }
      
      setFontSize(currentSize);
    });
  }, [html, minFontSize, maxFontSize]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${containerClassName}`}>
      <div 
        ref={textRef}
        className={className}
        style={{ fontSize: `${fontSize}px` }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}