interface RulerProps {
  onRulerClick: (pixelX: number) => void;
  selectionPosition: number | null;
  showCorrectAnswer: boolean;
  correctAnswerPosition: number;
  currentPrompt: string;
}

export function Ruler({ onRulerClick, selectionPosition, showCorrectAnswer, correctAnswerPosition, currentPrompt }: RulerProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left - 16; // Account for padding
    
    // Snap to the nearest 1/16" mark
    const sixteenths = Math.round(clickX / 12.5);
    const snappedPosition = Math.max(0, Math.min(96, sixteenths)) * 12.5;
    
    onRulerClick(snappedPosition);
  };

  // Generate ruler marks
  const generateMarks = () => {
    const marks = [];
    const rulerWidth = 1200; // 6 inches * 200px per inch
    
    // Generate all sixteenth marks
    for (let i = 0; i <= 96; i++) { // 6 inches * 16 sixteenths
      const position = (i / 16) * 200; // 200px per inch
      const inch = Math.floor(i / 16);
      const sixteenth = i % 16;
      
      let height = 6; // Default height for 1/16" marks
      let color = "bg-slate-400";
      let showLabel = false;
      let label = "";
      
      if (sixteenth === 0) {
        // Whole inch marks
        height = 20;
        color = "bg-slate-800";
        showLabel = true;
        label = `${inch}"`;
      } else if (sixteenth === 8) {
        // Half inch marks
        height = 16;
        color = "bg-slate-700";
      } else if (sixteenth % 4 === 0) {
        // Quarter inch marks
        height = 12;
        color = "bg-slate-600";
      } else if (sixteenth % 2 === 0) {
        // Eighth inch marks
        height = 8;
        color = "bg-slate-500";
      }
      
      marks.push(
        <div
          key={i}
          className="absolute bottom-0"
          style={{ left: `${position}px` }}
        >
          <div className={`w-px ${color} relative`} style={{ height: `${height * 4}px` }}>
            {showLabel && (
              <span className="absolute -bottom-6 -left-2 text-sm font-semibold text-slate-800">
                {label}
              </span>
            )}
          </div>
        </div>
      );
    }
    
    return marks;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
      <div className="ruler-container relative overflow-x-auto">
        <div 
          className="relative bg-ruler-yellow border-2 border-ruler-brown rounded-lg p-4 cursor-crosshair"
          style={{ width: '1232px', minWidth: '1232px' }} // 1200px + 32px padding
          onClick={handleClick}
        >
          <div className="relative" style={{ width: '1200px', height: '120px' }}>
            {generateMarks()}
            
            {/* User selection indicator */}
            {selectionPosition !== null && (
              <div 
                className="absolute bottom-0 z-10"
                style={{ left: `${selectionPosition}px` }}
              >
                <div className="w-1 bg-blue-500 h-24 relative animate-pulse">
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Correct answer highlight */}
            {showCorrectAnswer && (
              <div 
                className="absolute bottom-0 z-20"
                style={{ left: `${correctAnswerPosition}px` }}
              >
                <div className="w-1 bg-green-500 h-24 relative">
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                    {currentPrompt}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
