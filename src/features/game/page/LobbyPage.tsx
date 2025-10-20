import { Swords, RefreshCw, Trophy, X, Crown, Medal, User as UserIcon, TrendingUp } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../../contexts/useAuth";
import { useNavigate } from "react-router-dom";
import { connectSocket, socket } from "../../../services/socket";
import { fetchAllUser } from "../../../services/user";
import type { User } from "../../../types/user";

const LobbyPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Connect socket
  connectSocket();

  // Load leaderboard
  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        setLoading(true);
        const data = await fetchAllUser();
        const sortedUsers = Array.isArray(data) 
          ? data.sort((a, b) => b.rating - a.rating).slice(0, 5)
          : [];
        setUsers(sortedUsers);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  // Calculate user stats
  const userStats = user ? {
    totalGames: [...(user.gamesAsRed || []), ...(user.gamesAsBlack || [])].filter(g => g.status === 'finished').length,
    wins: [...(user.gamesAsRed || []), ...(user.gamesAsBlack || [])].filter(game => {
      if (game.status !== 'finished' || !game.winnerColor) return false;
      const myColor = game.playerRedId === user.id ? 'red' : 'black';
      return game.winnerColor === myColor;
    }).length
  } : { totalGames: 0, wins: 0 };

  const startSearching = () => {
    if (!user) return;
    setIsSearching(true);
    setElapsedTime(0);

    timerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    socket.emit("quickMatch", user.id);
  };

  const stopSearching = useCallback(() => {
    setIsSearching(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setElapsedTime(0);
    if (user) socket.emit("cancelQueue", user.id);
  }, [user]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 1600) return "text-purple-400";
    if (rating >= 1400) return "text-yellow-400";
    if (rating >= 1200) return "text-blue-400";
    return "text-gray-400";
  };

  const getRatingTier = (rating: number) => {
    if (rating >= 1600) return "Master";
    if (rating >= 1400) return "Expert";
    if (rating >= 1200) return "Advanced";
    return "Beginner";
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-5 h-5 text-yellow-400" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Medal className="w-5 h-5 text-orange-600" />;
      default: return null;
    }
  };

  useEffect(() => {
    socket.on("matchFound", ({ roomId }) => {
      stopSearching();
      navigate(`/play/${roomId}`);
    });

    return () => {
      socket.off("matchFound");
    };
  }, [navigate, stopSearching]);

  return (
    <div className="flex flex-1 bg-[#1a1816] text-white overflow-hidden">
      {/* Left Panel - Profile & Quick Play */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-[#769656] rounded-full opacity-10 blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#81b64c] rounded-full opacity-10 blur-3xl"></div>
        </div>

        <div className="relative z-10 w-full max-w-xl space-y-6">
          {/* User Profile Card */}
          {user && (
            <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-lg">
                  <UserIcon className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-1">{user.username}</h2>
                  <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold bg-[#1a1816] border border-[#3d3935] ${getRatingColor(user.rating)}`}>
                    {getRatingTier(user.rating)}
                  </span>
                </div>
                <div className="text-center bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl px-6 py-4 shadow-lg">
                  <div className="text-gray-200 text-xs font-medium mb-1">Rating</div>
                  <div className="text-3xl font-bold text-white">{user.rating}</div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-1">เกมทั้งหมด</div>
                  <div className="text-2xl font-bold text-white">{userStats.totalGames}</div>
                </div>
                <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-1">ชนะ</div>
                  <div className="text-2xl font-bold text-green-400">{userStats.wins}</div>
                </div>
                <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-1">อัตราชนะ</div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {userStats.totalGames > 0 ? Math.round((userStats.wins / userStats.totalGames) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Play Section */}
          <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center justify-center gap-3">
              <Swords className="w-8 h-8 text-[#81b64c]" />
              Quick Play
            </h2>

            {!isSearching ? (
              <button
                onClick={startSearching}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-br from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white py-5 rounded-xl text-xl font-bold shadow-xl transition-all transform hover:scale-105"
              >
                <Swords className="w-6 h-6" />
                เริ่มจับคู่
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4 bg-gradient-to-br from-[#769656] to-[#5a7542] py-5 rounded-xl shadow-xl">
                  <RefreshCw className="w-6 h-6 text-white animate-spin" />
                  <span className="text-xl font-bold text-white">
                    กำลังค้นหา... {formatTime(elapsedTime)}
                  </span>
                </div>
                <button
                  onClick={stopSearching}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition-all"
                >
                  <X className="w-5 h-5" />
                  ยกเลิก
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel - Top 5 Leaderboard */}
      <div className="w-[420px] bg-[#262421] border-l border-[#3d3935] p-6 overflow-y-auto">
        <div className="sticky top-0">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-6 h-6 text-[#81b64c]" />
            <h3 className="text-2xl font-bold text-white">Top 5 Players</h3>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-8 h-8 text-[#81b64c] animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>ยังไม่มีผู้เล่นในระบบ</p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((player, index) => {
                const rank = index + 1;
                const isCurrentUser = user?.id === player.id;

                return (
                  <div
                    key={player.id}
                    className={`bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 ${
                      rank === 1 ? 'border-yellow-500/50' :
                      rank === 2 ? 'border-gray-400/50' :
                      rank === 3 ? 'border-orange-500/50' :
                      'border-[#3d3935]'
                    } rounded-xl p-4 hover:border-[#81b64c] transition-all ${
                      isCurrentUser ? 'ring-2 ring-[#81b64c]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank */}
                      <div className="w-10 flex items-center justify-center">
                        {rank <= 3 ? (
                          getRankIcon(rank)
                        ) : (
                          <span className="text-lg font-bold text-gray-500">
                            #{rank}
                          </span>
                        )}
                      </div>

                      {/* Avatar */}
                      <div className={`w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-lg flex items-center justify-center ${
                        rank === 1 ? 'ring-2 ring-yellow-400' :
                        rank === 2 ? 'ring-2 ring-gray-400' :
                        rank === 3 ? 'ring-2 ring-orange-600' : ''
                      }`}>
                        <UserIcon className="w-6 h-6 text-white" />
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-bold">
                            {player.username}
                          </span>
                          {isCurrentUser && (
                            <span className="text-xs bg-[#81b64c] text-white px-2 py-0.5 rounded-full">
                              คุณ
                            </span>
                          )}
                        </div>
                        <span className={`text-xs font-medium ${getRatingColor(player.rating)}`}>
                          {getRatingTier(player.rating)}
                        </span>
                      </div>

                      {/* Rating */}
                      <div className={`text-2xl font-bold ${getRatingColor(player.rating)}`}>
                        {Math.floor(player.rating)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* View All Button */}
          {users.length > 0 && (
            <button
              onClick={() => navigate('/leaderboard')}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#81b64c] text-white py-3 rounded-xl font-bold transition-all"
            >
              <TrendingUp className="w-5 h-5" />
              ดูทั้งหมด
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LobbyPage;