import React from 'react';

export const LiFDiagram = () => (
  <div className="w-full flex justify-center my-4 p-4 bg-white rounded-lg border border-slate-200">
    <svg viewBox="0 0 300 150" width="300" height="150" className="overflow-visible">
        {/* Lithium Ion */}
        <g transform="translate(70, 75)">
        <circle cx="0" cy="0" r="40" fill="none" stroke="#334155" strokeWidth="2" />
        <text x="0" y="5" textAnchor="middle" className="font-bold text-xl" style={{fill: '#334155', fontFamily: 'sans-serif'}}>Li</text>
        <text x="50" y="-30" className="font-bold text-lg" style={{fill: '#334155', fontFamily: 'sans-serif'}}>+</text>
        {/* Inner Shell */}
        <circle cx="0" cy="-40" r="4" fill="#334155" />
        <circle cx="0" cy="40" r="4" fill="#334155" />
        <text x="0" y="60" textAnchor="middle" className="text-xs" style={{fill: '#64748b', fontFamily: 'sans-serif'}}>[2]⁺</text>
        </g>

        {/* Fluoride Ion */}
        <g transform="translate(230, 75)">
        <circle cx="0" cy="0" r="40" fill="none" stroke="#334155" strokeWidth="2" />
        <text x="0" y="5" textAnchor="middle" className="font-bold text-xl" style={{fill: '#334155', fontFamily: 'sans-serif'}}>F</text>
        <text x="50" y="-30" className="font-bold text-lg" style={{fill: '#334155', fontFamily: 'sans-serif'}}>-</text>
        {/* Outer Shell */}
        <circle cx="0" cy="-40" r="4" fill="#334155" />
        <circle cx="0" cy="40" r="4" fill="#334155" />
        <circle cx="-40" cy="0" r="4" fill="#334155" />
        <circle cx="40" cy="0" r="4" fill="none" stroke="#ef4444" strokeWidth="2" />
        <line x1="36" y1="-4" x2="44" y2="4" stroke="#ef4444" strokeWidth="2" />
        <line x1="36" y1="4" x2="44" y2="-4" stroke="#ef4444" strokeWidth="2" />
        
        <circle cx="28" cy="28" r="4" fill="#334155" />
        <circle cx="-28" cy="-28" r="4" fill="#334155" />
        <circle cx="28" cy="-28" r="4" fill="#334155" />
        <circle cx="-28" cy="28" r="4" fill="#334155" />
        
        <text x="0" y="60" textAnchor="middle" className="text-xs" style={{fill: '#64748b', fontFamily: 'sans-serif'}}>[2,8]⁻</text>
        </g>
        
        <text x="150" y="140" textAnchor="middle" className="text-sm font-bold" style={{fill: '#475569', fontFamily: 'sans-serif'}}>Li⁺ + F⁻</text>
    </svg>
  </div>
);

export const AtomDiagram = () => (
  <svg viewBox="0 0 200 200" className="w-32 h-32 mx-auto">
    <circle cx="100" cy="100" r="80" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeDasharray="5,5" />
    <circle cx="100" cy="100" r="50" stroke="#cbd5e1" strokeWidth="2" fill="none" />
    <circle cx="100" cy="100" r="20" fill="#64748b" />
    <circle cx="100" cy="50" r="6" fill="#ef4444" />
    <circle cx="100" cy="150" r="6" fill="#ef4444" />
  </svg>
);