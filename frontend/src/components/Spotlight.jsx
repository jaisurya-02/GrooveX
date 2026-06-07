import React from 'react';

const Spotlight = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Orange Stage Spotlight */}
      <div 
        className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-neon-orange/10 blur-[130px] animate-spotlight"
        style={{ animationDuration: '22s' }}
      />
      
      {/* Purple Stage Spotlight */}
      <div 
        className="absolute -bottom-[20%] -right-[10%] w-[70vw] h-[70vw] rounded-full bg-neon-purple/10 blur-[160px] animate-spotlight"
        style={{ animationDuration: '28s', animationDelay: '-4s' }}
      />

      {/* Cyan Center Highlight */}
      <div 
        className="absolute top-[30%] left-[40%] w-[40vw] h-[40vw] rounded-full bg-neon-cyan/5 blur-[120px] animate-spotlight"
        style={{ animationDuration: '18s', animationDelay: '-8s' }}
      />
    </div>
  );
};

export default Spotlight;
