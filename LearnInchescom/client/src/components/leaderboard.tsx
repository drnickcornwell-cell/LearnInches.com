import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GameScore } from "@shared/schema";

interface LeaderboardProps {
  onClose: () => void;
  currentPlayerScore?: GameScore;
}

export function Leaderboard({ onClose, currentPlayerScore }: LeaderboardProps) {
  const { data: leaderboard = [], isLoading } = useQuery<GameScore[]>({
    queryKey: ['/api/leaderboard'],
  });

  const { data: stats } = useQuery<{
    totalGames: number;
    totalAttempts: number;
    averageAccuracy: number;
    highestStreak: number;
  }>({
    queryKey: ['/api/stats'],
  });

  const handleShareScore = (score: GameScore) => {
    const text = `🎯 I just scored ${score.totalScore} points on Learn Inches.com! ⚡ ${score.correctCount}/${score.totalAttempts} correct with a ${score.bestStreak} streak! Can you beat my time? Play at ${window.location.origin}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Learn Inches.com Score',
        text: text,
        url: window.location.origin,
      });
    } else {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(text).then(() => {
        alert('Score copied to clipboard! You can paste it anywhere to share.');
      });
    }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return "🥇";
      case 1:
        return "🥈";
      case 2:
        return "🥉";
      default:
        return `#${index + 1}`;
    }
  };

  const formatResponseTime = (milliseconds: number) => {
    return (milliseconds / 1000).toFixed(1) + 's';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-slate-900">🏆 Leaderboard</CardTitle>
              <CardDescription>Top players and their amazing scores</CardDescription>
            </div>
            <Button variant="outline" onClick={onClose}>
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Close
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Game Statistics */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-blue-800">{stats.totalGames}</div>
                <div className="text-xs text-blue-600">Total Games</div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-green-800">{stats.totalAttempts}</div>
                <div className="text-xs text-green-600">Total Attempts</div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-purple-800">{stats.averageAccuracy.toFixed(1)}%</div>
                <div className="text-xs text-purple-600">Avg Accuracy</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-amber-800">{stats.highestStreak}</div>
                <div className="text-xs text-amber-600">Best Streak</div>
              </div>
            </div>
          )}

          {/* Current Player Highlight */}
          {currentPlayerScore && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">🎉 Your Latest Score</h3>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="font-semibold">{currentPlayerScore.playerName}</span>
                    <Badge variant="secondary">{currentPlayerScore.totalScore} points</Badge>
                    <span className="text-slate-600">{currentPlayerScore.correctCount}/{currentPlayerScore.totalAttempts} correct</span>
                    <span className="text-slate-600">⚡ {formatResponseTime(currentPlayerScore.averageResponseTime)} avg</span>
                  </div>
                </div>
                <Button 
                  onClick={() => handleShareScore(currentPlayerScore)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  📱 Share Score
                </Button>
              </div>
            </div>
          )}

          {/* Leaderboard List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-slate-600 mt-2">Loading leaderboard...</p>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🎯</div>
                <p className="text-slate-600">No scores yet! Be the first to play and claim the top spot!</p>
              </div>
            ) : (
              leaderboard.map((score, index) => (
                <div 
                  key={score.id} 
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                    index < 3 
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' 
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl font-bold w-12 text-center">
                      {getRankIcon(index)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{score.playerName}</div>
                      <div className="flex items-center space-x-3 text-sm text-slate-600">
                        <span>{score.correctCount}/{score.totalAttempts} correct</span>
                        <span>🔥 {score.bestStreak} streak</span>
                        <span>⚡ {formatResponseTime(score.averageResponseTime)} avg</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-slate-900">{score.totalScore}</div>
                    <div className="text-xs text-slate-600">points</div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Social Share Instructions */}
          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <svg className="w-5 h-5 text-slate-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
              </svg>
              <span className="font-medium text-slate-800">Share Your Success</span>
            </div>
            <p className="text-slate-600 text-sm">
              Achieved a high score? Click "Share Score" to post your achievement on social media and challenge your friends!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}