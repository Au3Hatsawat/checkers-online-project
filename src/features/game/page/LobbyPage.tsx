import { Swords, RefreshCw, Trophy, X, Crown, Medal, User as UserIcon, TrendingUp, Sparkles, Target, Zap, Star, Activity } from "lucide-react";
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
          ? data.sort((a, b) => b.rating - a.rating).slice(0, 10)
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

  const getRatingBadgeGradient = (rating: number) => {
    if (rating >= 1600) return "from-purple-500 to-pink-500";
    if (rating >= 1400) return "from-yellow-500 to-orange-500";
    if (rating >= 1200) return "from-blue-500 to-cyan-500";
    return "from-gray-500 to-gray-600";
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-5 h-5 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" />;
      case 2: return <Medal className="w-5 h-5 text-gray-300 drop-shadow-[0_0_8px_rgba(209,213,219,0.4)]" />;
      case 3: return <Medal className="w-5 h-5 text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.4)]" />;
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
    <div className="flex flex-1 flex-col bg-gradient-to-br from-[#1a1816] via-[#262421] to-[#1a1816] text-white overflow-hidden relative">
      
      {/* Animated Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Glowing orbs */}
        <div className="absolute top-20 left-1/4 w-[600px] h-[600px] bg-[#769656] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:8s]"></div>
        <div className="absolute bottom-20 right-1/4 w-[700px] h-[700px] bg-[#a3d977] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:10s] [animation-delay:2s]"></div>
        
        {/* Checkered pattern overlay */}
        <div className="absolute inset-0 opacity-[0.015]" 
             style={{
               backgroundImage: `repeating-linear-gradient(45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px),
                                repeating-linear-gradient(-45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px)`
             }}>
        </div>

        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[#a3d977] rounded-full opacity-30"
            style={{
              left: `${5 + i * 8}%`,
              top: `${15 + (i % 5) * 15}%`,
              animation: `floatParticle ${8 + i * 1.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes floatParticle {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.2; }
          50% { transform: translate(25px, -35px) scale(1.3); opacity: 0.5; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Main Content Container */}
      <div className="relative z-10 flex-1 flex flex-col p-6 gap-6 max-w-[1800px] mx-auto w-full">
        
        {/* Top Section - Profile & Stats */}
        {user && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ animation: 'slideDown 0.6s ease-out' }}>
            
            {/* Profile Card - Spans 2 columns */}
            <div className="lg:col-span-2 group relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656]/50 rounded-3xl p-8 shadow-2xl transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#769656]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative flex items-start gap-8">
                {/* Avatar Section */}
                <div className="relative shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#a3d977] to-[#769656] rounded-3xl blur-2xl opacity-50 animate-pulse"></div>
                  <div className="relative w-32 h-32 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-3xl flex items-center justify-center shadow-2xl ring-4 ring-[#3d3935] group-hover:ring-[#769656]/30 transition-all duration-300">
                    <UserIcon className="w-16 h-16 text-white drop-shadow-lg" />
                  </div>
                  <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-[#a3d977] to-[#81b64c] rounded-full flex items-center justify-center shadow-xl animate-pulse">
                    <Star className="w-5 h-5 text-white fill-white" />
                  </div>
                </div>

                {/* User Info & Stats */}
                <div className="flex-1 space-y-6">
                  <div>
                    <h2 className="text-4xl font-black text-white mb-3 tracking-tight">
                      {user.username}
                    </h2>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r ${getRatingBadgeGradient(user.rating)} shadow-lg`}>
                        <Target className="w-4 h-4" />
                        {getRatingTier(user.rating)}
                      </span>
                      <div className="flex items-center gap-2 px-4 py-2 bg-[#1a1816] border border-[#3d3935] rounded-xl">
                        <Activity className="w-4 h-4 text-[#a3d977]" />
                        <span className="text-sm font-bold text-gray-300">
                          Rating: <span className="text-[#a3d977]">{user.rating}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'เกมทั้งหมด', value: userStats.totalGames, icon: Target, gradient: 'from-blue-500 to-cyan-500' },
                      { label: 'ชนะ', value: userStats.wins, icon: Trophy, gradient: 'from-green-500 to-emerald-500' },
                      { label: 'อัตราชนะ', value: userStats.totalGames > 0 ? `${Math.round((userStats.wins / userStats.totalGames) * 100)}%` : '0%', icon: TrendingUp, gradient: 'from-yellow-500 to-orange-500' }
                    ].map((stat, index) => (
                      <div key={index} className="relative group/stat bg-[#1a1816]/60 backdrop-blur-sm border border-[#3d3935] rounded-2xl p-4 hover:border-[#769656]/30 transition-all duration-300 overflow-hidden">
                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover/stat:opacity-5 transition-opacity duration-300`}></div>
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`p-1.5 rounded-lg bg-gradient-to-br ${stat.gradient}`}>
                              <stat.icon className="w-3.5 h-3.5 text-white" />
                            </div>
                            <div className="text-xs text-gray-400 font-medium">{stat.label}</div>
                          </div>
                          <div className="text-3xl font-black text-white">
                            {stat.value}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Rating Card */}
            <div className="relative group bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656]/50 rounded-3xl p-8 shadow-2xl transition-all duration-300 overflow-hidden flex flex-col items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-[#a3d977]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl shadow-2xl">
                  <Zap className="w-10 h-10 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-2">Current Rating</div>
                  <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#a3d977] via-[#81b64c] to-[#769656]">
                    {user.rating}
                  </div>
                </div>
                <div className="pt-4 border-t border-[#3d3935]">
                  <div className="text-xs text-gray-500">ระดับถัดไป</div>
                  <div className="text-sm font-bold text-[#a3d977] mt-1">
                    {user.rating >= 1600 ? "MAX LEVEL!" : 
                     user.rating >= 1400 ? `Master (${1600 - user.rating} คะแนน)` :
                     user.rating >= 1200 ? `Expert (${1400 - user.rating} คะแนน)` :
                     `Advanced (${1200 - user.rating} คะแนน)`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Section - Quick Play & Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1" style={{ animation: 'slideDown 0.6s ease-out 0.2s backwards' }}>
          
          {/* Quick Play - Spans 2 columns */}
          <div className="lg:col-span-2 relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-3xl p-8 shadow-2xl overflow-hidden flex flex-col justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-[#769656]/5 to-transparent opacity-50"></div>
            
            <div className="relative space-y-8">
              <div className="text-center">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl flex items-center justify-center shadow-xl">
                    <Swords className="w-7 h-7 text-white" />
                  </div>
                  <h2 className="text-5xl font-black text-white tracking-tight">
                    Quick Play
                  </h2>
                  <div className="w-14 h-14 bg-gradient-to-br from-[#81b64c] to-[#769656] rounded-2xl flex items-center justify-center shadow-xl">
                    <Zap className="w-7 h-7 text-white" />
                  </div>
                </div>
                <p className="text-gray-400 text-sm">จับคู่อัตโนมัติกับผู้เล่นที่มีระดับใกล้เคียง</p>
              </div>

              {!isSearching ? (
                <button
                  onClick={startSearching}
                  className="group relative w-full overflow-hidden rounded-2xl shadow-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#769656] via-[#81b64c] to-[#a3d977] transition-transform duration-300 group-hover:scale-105"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#a3d977] to-[#769656] opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-300"></div>
                  <div className="relative flex items-center justify-center gap-4 py-8 text-white">
                    <Swords className="w-8 h-8" />
                    <span className="text-3xl font-black tracking-wide">เริ่มจับคู่</span>
                    <Sparkles className="w-8 h-8" />
                  </div>
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#769656] to-[#81b64c] p-8 shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]"></div>
                    <div className="relative flex flex-col items-center gap-4">
                      <RefreshCw className="w-12 h-12 text-white animate-spin" />
                      <div className="text-center">
                        <div className="text-3xl font-black text-white mb-2">กำลังค้นหา...</div>
                        <div className="text-2xl font-mono text-white/90">{formatTime(elapsedTime)}</div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={stopSearching}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-5 rounded-2xl text-xl font-bold shadow-xl transition-all transform hover:scale-105"
                  >
                    <X className="w-6 h-6" />
                    ยกเลิกการค้นหา
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Leaderboard - Spans 3 columns */}
          <div className="lg:col-span-3 relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-3xl p-8 shadow-2xl overflow-hidden">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-lg">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-3xl font-black text-white tracking-tight">Leaderboard</h3>
                </div>
                <button
                  onClick={() => navigate('/leaderboard')}
                  className="group flex items-center gap-2 px-4 py-2 bg-[#1a1816] border border-[#3d3935] hover:border-[#769656] rounded-xl transition-all duration-300"
                >
                  <span className="text-sm font-bold text-gray-300 group-hover:text-white">ดูทั้งหมด</span>
                  <TrendingUp className="w-4 h-4 text-[#769656]" />
                </button>
              </div>

              {/* Leaderboard Content */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="relative">
                      <div className="absolute inset-0 bg-[#769656] rounded-full blur-xl opacity-50 animate-pulse"></div>
                      <RefreshCw className="relative w-12 h-12 text-[#81b64c] animate-spin" />
                    </div>
                    <p className="mt-6 text-gray-400 font-medium">กำลังโหลด...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="w-20 h-20 bg-[#3d3935] rounded-2xl flex items-center justify-center mb-4">
                      <Trophy className="w-10 h-10 text-gray-600" />
                    </div>
                    <p className="text-gray-500 font-medium">ยังไม่มีผู้เล่นในระบบ</p>
                  </div>
                ) : (
                  users.map((player, index) => {
                    const rank = index + 1;
                    const isCurrentUser = user?.id === player.id;

                    return (
                      <div
                        key={player.id}
                        className={`group relative bg-gradient-to-r from-[#1a1816] to-[#262421] border-2 rounded-xl p-4 transition-all duration-300 hover:scale-[1.01] ${
                          rank === 1 ? 'border-yellow-500/40 hover:border-yellow-500/60' :
                          rank === 2 ? 'border-gray-400/40 hover:border-gray-400/60' :
                          rank === 3 ? 'border-orange-500/40 hover:border-orange-500/60' :
                          'border-[#3d3935] hover:border-[#769656]/40'
                        } ${isCurrentUser ? 'ring-2 ring-[#81b64c]' : ''}`}
                      >
                        <div className="flex items-center gap-4">
                          {/* Rank */}
                          <div className="w-10 flex items-center justify-center shrink-0">
                            {rank <= 3 ? (
                              getRankIcon(rank)
                            ) : (
                              <span className="text-lg font-black text-gray-600">
                                #{rank}
                              </span>
                            )}
                          </div>

                          {/* Avatar */}
                          <div className={`relative w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-lg flex items-center justify-center shadow-lg shrink-0 ${
                            rank === 1 ? 'ring-2 ring-yellow-400/50' :
                            rank === 2 ? 'ring-2 ring-gray-300/50' :
                            rank === 3 ? 'ring-2 ring-orange-500/50' : ''
                          }`}>
                            <UserIcon className="w-6 h-6 text-white" />
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-base font-bold text-white truncate">
                                {player.username}
                              </span>
                              {isCurrentUser && (
                                <span className="shrink-0 px-2 py-0.5 text-xs bg-gradient-to-r from-[#769656] to-[#81b64c] text-white rounded-full font-bold">
                                  YOU
                                </span>
                              )}
                            </div>
                            <span className={`text-xs font-bold ${getRatingColor(player.rating)}`}>
                              {getRatingTier(player.rating)}
                            </span>
                          </div>

                          {/* Rating */}
                          <div className={`text-2xl font-black ${getRatingColor(player.rating)} shrink-0`}>
                            {Math.floor(player.rating)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LobbyPage;