interface GameHeaderProps {
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
}

export function GameHeader({ correctCount, incorrectCount, accuracy }: GameHeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Learn Inches.com</h1>
              <p className="text-sm text-slate-600">Learn 1/16" measurements through interactive practice</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="bg-green-50 border border-green-200 px-3 py-2 rounded-lg">
              <div className="text-xs text-green-600 font-medium">Correct</div>
              <div className="text-lg font-bold text-green-800">{correctCount}</div>
            </div>
            <div className="bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              <div className="text-xs text-red-600 font-medium">Incorrect</div>
              <div className="text-lg font-bold text-red-800">{incorrectCount}</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg">
              <div className="text-xs text-blue-600 font-medium">Accuracy</div>
              <div className="text-lg font-bold text-blue-800">{accuracy}%</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
