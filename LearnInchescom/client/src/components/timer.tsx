import { useEffect, useState } from "react";

interface TimerProps {
  timeLimit: number; // in seconds
  isActive: boolean;
  onTimeUp: () => void;
  onTimeUpdate?: (timeLeft: number) => void;
}

export function Timer({ timeLimit, isActive, onTimeUp, onTimeUpdate }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(timeLimit);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 0.1;
        if (onTimeUpdate) {
          onTimeUpdate(newTime);
        }
        if (newTime <= 0) {
          onTimeUp();
          return 0;
        }
        return newTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, timeLimit, onTimeUp, onTimeUpdate]);

  const percentage = (timeLeft / timeLimit) * 100;
  const isLowTime = timeLeft <= 3;

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <svg className="w-5 h-5 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L10 9.586V6z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium text-slate-700">Time Remaining</span>
        </div>
        <div className={`text-2xl font-bold ${isLowTime ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
          {Math.max(0, timeLeft).toFixed(1)}s
        </div>
      </div>
      
      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
        <div 
          className={`h-full transition-all duration-100 ease-linear ${
            isLowTime ? 'bg-red-500' : percentage > 50 ? 'bg-green-500' : 'bg-yellow-500'
          }`}
          style={{ width: `${Math.max(0, percentage)}%` }}
        />
      </div>
      
      {isLowTime && timeLeft > 0 && (
        <div className="text-center mt-2">
          <span className="text-red-600 text-sm font-medium animate-pulse">
            Hurry up! Time is running out!
          </span>
        </div>
      )}
    </div>
  );
}