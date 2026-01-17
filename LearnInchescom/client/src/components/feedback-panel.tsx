interface FeedbackPanelProps {
  type: 'success' | 'error';
  difference: number;
  selectedMeasurement: string;
  correctMeasurement: string;
  onNextChallenge: () => void;
  onTryAgain: () => void;
}

export function FeedbackPanel({ 
  type, 
  difference, 
  selectedMeasurement, 
  correctMeasurement, 
  onNextChallenge, 
  onTryAgain 
}: FeedbackPanelProps) {
  if (type === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
        <div className="flex items-center mb-3">
          <div className="bg-green-500 text-white p-2 rounded-full mr-3">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-green-800">Excellent!</h3>
        </div>
        <p className="text-green-700 mb-3">You correctly identified {correctMeasurement} on the ruler!</p>
        <div className="flex items-center justify-between">
          <div className="text-sm text-green-600">
            <span className="font-medium">Tip:</span> {correctMeasurement} is a precise measurement - great job!
          </div>
          <button 
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            onClick={onNextChallenge}
          >
            Next Challenge
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
      <div className="flex items-center mb-3">
        <div className="bg-red-500 text-white p-2 rounded-full mr-3">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-red-800">Not quite right</h3>
      </div>
      <p className="text-red-700 mb-3">
        {selectedMeasurement === "Time's up!" 
          ? `⏰ Time's up! The correct answer was ${correctMeasurement}.`
          : `You selected ${selectedMeasurement}, but the correct answer is ${correctMeasurement}.`
        }
      </p>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
        <div className="flex items-center mb-2">
          <svg className="w-5 h-5 text-amber-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span className="font-medium text-amber-800">Smart Hint:</span>
        </div>
        <p className="text-amber-700 text-sm">
          {difference === 999 
            ? "Remember to answer quickly! You have 15 seconds per question. Faster correct answers earn bonus points!"
            : `You were ${difference} sixteenth${difference !== 1 ? 's' : ''} away from the correct answer. ${difference > 1 ? ` That's ${(difference / 16).toFixed(2)}" off target.` : ''}`
          }
        </p>
      </div>
      <div className="flex items-center justify-between">
        <button 
          className="text-blue-600 hover:text-blue-700 font-medium"
          onClick={() => alert(`The correct measurement ${correctMeasurement} is located ${difference} marks ${difference > 0 ? 'to the right' : 'to the left'} of your selection.`)}
        >
          Show detailed explanation
        </button>
        <button 
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          onClick={onTryAgain}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
