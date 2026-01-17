import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { GameHeader } from "@/components/game-header";
import { Ruler } from "@/components/ruler";
import { FeedbackPanel } from "@/components/feedback-panel";
import { GameControls } from "@/components/game-controls";
import { PlayerSetup } from "@/components/player-setup";
import { Timer } from "@/components/timer";
import { Leaderboard } from "@/components/leaderboard";
import { generateRandomFraction, convertFractionToSixteenths, calculateMeasurementFromPosition, formatFraction } from "@/lib/ruler-utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { GameScore } from "@shared/schema";

interface GameState {
  currentPrompt: string;
  correctCount: number;
  incorrectCount: number;
  currentStreak: number;
  bestStreak: number;
  totalAttempts: number;
  isGameActive: boolean;
  lastSelection: number | null;
  showFeedback: boolean;
  feedbackType: 'success' | 'error' | null;
  difference: number;
  selectedMeasurement: string;
  correctMeasurement: string;
  questionStartTime: number;
  responseTimes: number[];
  totalScore: number;
}

interface PlayerData {
  name: string;
  email: string;
}

export default function Game() {
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lastSavedScore, setLastSavedScore] = useState<GameScore | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    currentPrompt: generateRandomFraction(),
    correctCount: 0,
    incorrectCount: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalAttempts: 0,
    isGameActive: true,
    lastSelection: null,
    showFeedback: false,
    feedbackType: null,
    difference: 0,
    selectedMeasurement: "",
    correctMeasurement: "",
    questionStartTime: Date.now(),
    responseTimes: [],
    totalScore: 0,
  });

  const [showInstructions, setShowInstructions] = useState(true);

  // Query for game scores (could be used for leaderboard or persistence)
  const { data: scores } = useQuery<GameScore[]>({
    queryKey: ['/api/scores'],
    enabled: false, // Disabled for now since we're using local state
  });

  // Mutation for saving scores
  const saveScoreMutation = useMutation({
    mutationFn: async (score: Omit<GameScore, 'id' | 'createdAt'>) => {
      const response = await apiRequest('POST', '/api/scores', score);
      return response.json();
    },
    onSuccess: (savedScore: GameScore) => {
      setLastSavedScore(savedScore);
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
  });

  // Calculate score based on accuracy and speed
  const calculateScore = (isCorrect: boolean, responseTime: number): number => {
    if (!isCorrect) return 0;
    
    // Base points for correct answer
    let points = 100;
    
    // Speed bonus (faster = more points)
    const maxTimeBonus = 50;
    const speedBonus = Math.max(0, maxTimeBonus * (15000 - responseTime) / 15000);
    
    return Math.round(points + speedBonus);
  };

  const handleRulerClick = (pixelX: number) => {
    if (!gameState.isGameActive || gameState.showFeedback) return;

    const responseTime = Date.now() - gameState.questionStartTime;
    const selectedSixteenths = calculateMeasurementFromPosition(pixelX);
    const targetSixteenths = convertFractionToSixteenths(gameState.currentPrompt);
    const difference = Math.abs(selectedSixteenths - targetSixteenths);
    const isCorrect = difference === 0;
    
    const selectedMeasurement = formatFraction(selectedSixteenths);
    const correctMeasurement = gameState.currentPrompt;
    const roundScore = calculateScore(isCorrect, responseTime);

    setGameState(prev => {
      const newResponseTimes = [...prev.responseTimes, responseTime];
      const newCorrectCount = isCorrect ? prev.correctCount + 1 : prev.correctCount;
      const newCurrentStreak = isCorrect ? prev.currentStreak + 1 : 0;
      const newBestStreak = isCorrect ? Math.max(prev.bestStreak, newCurrentStreak) : prev.bestStreak;
      
      return {
        ...prev,
        lastSelection: pixelX,
        showFeedback: true,
        difference,
        selectedMeasurement,
        correctMeasurement,
        feedbackType: isCorrect ? 'success' : 'error',
        totalAttempts: prev.totalAttempts + 1,
        correctCount: newCorrectCount,
        incorrectCount: isCorrect ? prev.incorrectCount : prev.incorrectCount + 1,
        currentStreak: newCurrentStreak,
        bestStreak: newBestStreak,
        responseTimes: newResponseTimes,
        totalScore: prev.totalScore + roundScore,
        isGameActive: false, // Stop the timer
      };
    });
  };

  const handleTimeUp = () => {
    if (gameState.showFeedback) return;
    
    const responseTime = 15000; // Max time
    const targetSixteenths = convertFractionToSixteenths(gameState.currentPrompt);
    const correctMeasurement = gameState.currentPrompt;

    setGameState(prev => {
      const newResponseTimes = [...prev.responseTimes, responseTime];
      
      return {
        ...prev,
        showFeedback: true,
        feedbackType: 'error',
        difference: 999, // Indicate timeout
        selectedMeasurement: "Time's up!",
        correctMeasurement,
        totalAttempts: prev.totalAttempts + 1,
        incorrectCount: prev.incorrectCount + 1,
        currentStreak: 0,
        responseTimes: newResponseTimes,
        isGameActive: false,
      };
    });
  };

  const nextChallenge = () => {
    setGameState(prev => ({
      ...prev,
      currentPrompt: generateRandomFraction(),
      lastSelection: null,
      showFeedback: false,
      feedbackType: null,
      difference: 0,
      selectedMeasurement: "",
      correctMeasurement: "",
      isGameActive: true,
      questionStartTime: Date.now(),
    }));
  };

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      correctCount: 0,
      incorrectCount: 0,
      currentStreak: 0,
      totalAttempts: 0,
      totalScore: 0,
      responseTimes: [],
      currentPrompt: generateRandomFraction(),
      lastSelection: null,
      showFeedback: false,
      feedbackType: null,
      difference: 0,
      selectedMeasurement: "",
      correctMeasurement: "",
      isGameActive: true,
      questionStartTime: Date.now(),
    }));
  };

  const saveGameScore = () => {
    if (!playerData) return;
    
    const averageResponseTime = gameState.responseTimes.length > 0 
      ? Math.round(gameState.responseTimes.reduce((a, b) => a + b, 0) / gameState.responseTimes.length)
      : 0;

    const scoreData = {
      userId: null,
      playerName: playerData.name,
      playerEmail: playerData.email || null,
      correctCount: gameState.correctCount,
      incorrectCount: gameState.incorrectCount,
      bestStreak: gameState.bestStreak,
      currentStreak: gameState.currentStreak,
      totalAttempts: gameState.totalAttempts,
      averageResponseTime,
      totalScore: gameState.totalScore,
    };

    saveScoreMutation.mutate(scoreData);
  };

  const showHint = () => {
    alert(`Hint: Look for the ${gameState.currentPrompt} mark. Count the small lines carefully from the nearest major mark!`);
  };

  // Show player setup if no player data
  if (!playerData) {
    return <PlayerSetup onPlayerReady={setPlayerData} />;
  }

  // Show leaderboard
  if (showLeaderboard) {
    return (
      <Leaderboard 
        onClose={() => setShowLeaderboard(false)}
        currentPlayerScore={lastSavedScore ?? undefined}
      />
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <GameHeader 
        correctCount={gameState.correctCount}
        incorrectCount={gameState.incorrectCount}
        accuracy={gameState.totalAttempts > 0 ? Math.round((gameState.correctCount / gameState.totalAttempts) * 100) : 0}
      />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Player Info and Score */}
        <div className="flex items-center justify-between mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="text-sm text-slate-600">Playing as</div>
            <div className="font-semibold text-slate-900">{playerData.name}</div>
            <div className="text-lg font-bold text-blue-600">{gameState.totalScore} points</div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={saveGameScore}
              disabled={gameState.totalAttempts === 0 || saveScoreMutation.isPending}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveScoreMutation.isPending ? 'Saving...' : 'Save Score'}
            </button>
            <button 
              onClick={() => setShowLeaderboard(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              🏆 Leaderboard
            </button>
          </div>
        </div>

        {/* Timer */}
        <Timer 
          timeLimit={15}
          isActive={gameState.isGameActive && !gameState.showFeedback}
          onTimeUp={handleTimeUp}
        />

        {/* Game Prompt */}
        <div className="text-center mb-8">
          <div className="bg-blue-600 text-white py-4 px-6 rounded-xl shadow-lg inline-block">
            <h2 className="text-xl font-semibold mb-2">Find this measurement on the ruler:</h2>
            <div className="text-4xl font-bold">{gameState.currentPrompt}</div>
            <p className="text-blue-100 text-sm mt-2">Click on the ruler where you think this measurement is located</p>
            <div className="text-blue-200 text-xs mt-1">⏱️ You have 15 seconds - faster answers score more points!</div>
          </div>
        </div>

        {/* Ruler Component */}
        <Ruler 
          onRulerClick={handleRulerClick}
          selectionPosition={gameState.lastSelection}
          showCorrectAnswer={gameState.feedbackType === 'error'}
          correctAnswerPosition={convertFractionToSixteenths(gameState.currentPrompt) * 12.5}
          currentPrompt={gameState.currentPrompt}
        />

        {/* Feedback Panel */}
        {gameState.showFeedback && (
          <FeedbackPanel
            type={gameState.feedbackType!}
            difference={gameState.difference}
            selectedMeasurement={gameState.selectedMeasurement}
            correctMeasurement={gameState.correctMeasurement}
            onNextChallenge={nextChallenge}
            onTryAgain={() => setGameState(prev => ({ ...prev, showFeedback: false, lastSelection: null }))}
          />
        )}

        {/* Game Controls */}
        <GameControls
          onResetGame={resetGame}
          onSkipChallenge={nextChallenge}
          onShowHint={showHint}
        />

        {/* Progress Tracker */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-slate-900">{gameState.totalAttempts}</div>
              <div className="text-sm text-slate-600">Total Attempts</div>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-slate-900">{gameState.currentStreak}</div>
              <div className="text-sm text-slate-600">Current Streak</div>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-slate-900">{gameState.bestStreak}</div>
              <div className="text-sm text-slate-600">Best Streak</div>
            </div>
          </div>
        </div>

        {/* Instructions Modal */}
        {showInstructions && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl mx-4 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">How to Play</h2>
                <button 
                  className="text-slate-400 hover:text-slate-600"
                  onClick={() => setShowInstructions(false)}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4 text-slate-700">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Read the Prompt</h3>
                    <p className="text-sm">Look at the blue box to see which measurement you need to find (like 7/16").</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Click on the Ruler</h3>
                    <p className="text-sm">Click exactly where you think that measurement is located on the ruler.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Get Instant Feedback</h3>
                    <p className="text-sm">See if you're correct! If not, get helpful hints about how close you were.</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-6">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-amber-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold text-amber-800">Learning Tip</span>
                </div>
                <p className="text-amber-700 text-sm">Remember: there are 16 sixteenths in one inch. Count the small marks carefully!</p>
              </div>
              
              <button 
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors mt-6"
                onClick={() => setShowInstructions(false)}
              >
                Start Playing!
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
