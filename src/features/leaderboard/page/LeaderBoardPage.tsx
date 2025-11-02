import { useState, useEffect } from "react";
import { Trophy, Crown, Medal, TrendingUp, User, Loader2, Star, Zap, Award, Sparkles } from "lucide-react";
import { fetchAllUser } from "../../../services/user";
import type { User as UserType } from "../../../types/user";
import { useAuth } from "../../../contexts/useAuth";

const LeaderBoardPage = () => {
    const [users, setUsers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useAuth();

    useEffect(() => {
        const loadLeaderboard = async () => {
            try {
                setLoading(true);
                const data = await fetchAllUser();
                const sortedUsers = Array.isArray(data) 
                    ? data.sort((a, b) => b.rating - a.rating)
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

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1:
                return <Crown className="w-7 h-7 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.6)]" />;
            case 2:
                return <Medal className="w-7 h-7 text-gray-300 drop-shadow-[0_0_10px_rgba(209,213,219,0.4)]" />;
            case 3:
                return <Medal className="w-7 h-7 text-orange-500 drop-shadow-[0_0_10px_rgba(249,115,22,0.4)]" />;
            default:
                return null;
        }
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

    const formatRating = (rating: number) => {
        return Math.floor(rating);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#1a1816] via-[#262421] to-[#1a1816] flex items-center justify-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-[#769656] rounded-full blur-xl opacity-50 animate-pulse"></div>
                    <Loader2 className="relative w-12 h-12 text-[#81b64c] animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col bg-gradient-to-br from-[#1a1816] via-[#262421] to-[#1a1816] text-white overflow-hidden relative">
            
            {/* Animated Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-[700px] h-[700px] bg-[#769656] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:8s]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[800px] h-[800px] bg-[#a3d977] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:10s] [animation-delay:2s]"></div>
                <div className="absolute inset-0 opacity-[0.015]" 
                     style={{
                       backgroundImage: `repeating-linear-gradient(45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px),
                                        repeating-linear-gradient(-45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px)`
                     }}>
                </div>
                
                {/* Floating stars */}
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute"
                        style={{
                            left: `${5 + i * 6.5}%`,
                            top: `${10 + (i % 6) * 15}%`,
                            animation: `floatStar ${10 + i * 1.2}s ease-in-out infinite`,
                            animationDelay: `${i * 0.3}s`
                        }}
                    >
                        <Star className="w-2 h-2 text-[#a3d977] opacity-20 fill-[#a3d977]" />
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes floatStar {
                    0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 0.2; }
                    50% { transform: translate(15px, -25px) scale(1.2) rotate(180deg); opacity: 0.4; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes scaleIn {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }
            `}</style>

            {/* Main Content */}
            <div className="relative z-10 flex-1 overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto space-y-10">
                    
                    {/* Header */}
                    <div className="text-center" style={{ animation: 'slideUp 0.6s ease-out' }}>
                        <div className="inline-flex items-center justify-center gap-4 mb-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl flex items-center justify-center shadow-2xl">
                                <Trophy className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-6xl font-black text-white tracking-tight">
                                กระดานผู้นำ
                            </h1>
                            <div className="w-16 h-16 bg-gradient-to-br from-[#81b64c] to-[#769656] rounded-2xl flex items-center justify-center shadow-2xl">
                                <Crown className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <p className="text-xl text-gray-400 flex items-center justify-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#a3d977]" />
                            ผู้เล่นที่มี Rating สูงสุด
                            <Sparkles className="w-5 h-5 text-[#a3d977]" />
                        </p>
                    </div>

                    {/* Top 3 Podium */}
                    {users.length >= 3 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-5xl mx-auto" style={{ animation: 'slideUp 0.6s ease-out 0.2s backwards' }}>
                            
                            {/* 2nd Place */}
                            <div className="flex flex-col items-center order-2 md:order-1">
                                <div className="relative group w-full">
                                    {/* Glow effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-gray-400 to-gray-500 rounded-3xl blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                                    
                                    {/* Card */}
                                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-3 border-gray-400/50 rounded-3xl p-8 shadow-2xl transform group-hover:scale-105 transition-all duration-300">
                                        {/* Rank badge */}
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center shadow-xl border-4 border-[#1a1816]">
                                            <span className="text-xl font-black text-white">2</span>
                                        </div>
                                        
                                        {/* Medal icon */}
                                        <div className="flex justify-center mb-4">
                                            <Medal className="w-14 h-14 text-gray-300 drop-shadow-[0_0_15px_rgba(209,213,219,0.5)] animate-pulse" />
                                        </div>
                                        
                                        {/* Avatar */}
                                        <div className="relative mb-4">
                                            <div className="absolute inset-0 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl blur-xl opacity-50"></div>
                                            <div className="relative w-20 h-20 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl flex items-center justify-center mx-auto shadow-xl ring-4 ring-gray-400/30">
                                                <User className="w-10 h-10 text-white" />
                                            </div>
                                        </div>
                                        
                                        {/* User info */}
                                        <h3 className="text-2xl font-black text-white text-center mb-2 truncate">
                                            {users[1].username}
                                        </h3>
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-gradient-to-r ${getRatingBadgeGradient(users[1].rating)} text-white text-xs font-bold mx-auto mb-3`}>
                                            <Award className="w-3 h-3" />
                                            {getRatingTier(users[1].rating)}
                                        </div>
                                        <div className={`text-4xl font-black text-center ${getRatingColor(users[1].rating)} drop-shadow-lg`}>
                                            {formatRating(users[1].rating)}
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Podium */}
                                <div className="w-full bg-gradient-to-t from-gray-500/40 to-gray-400/30 rounded-t-2xl py-4 mt-4 border-t-4 border-gray-400">
                                    <div className="text-center text-gray-200 font-black text-lg">#2</div>
                                </div>
                            </div>

                            {/* 1st Place */}
                            <div className="flex flex-col items-center order-1 md:order-2">
                                <div className="relative group w-full transform scale-110">
                                    {/* Glow effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-3xl blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-500 animate-pulse"></div>
                                    
                                    {/* Card */}
                                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-4 border-yellow-500/60 rounded-3xl p-8 shadow-2xl transform group-hover:scale-105 transition-all duration-300">
                                        {/* Rank badge with sparkles */}
                                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-[#1a1816] animate-pulse">
                                            <span className="text-2xl font-black text-white">1</span>
                                        </div>
                                        <div className="absolute -top-2 -left-2">
                                            <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
                                        </div>
                                        <div className="absolute -top-2 -right-2">
                                            <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse [animation-delay:0.5s]" />
                                        </div>
                                        
                                        {/* Crown icon */}
                                        <div className="flex justify-center mb-4">
                                            <Crown className="w-16 h-16 text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.7)] animate-pulse" />
                                        </div>
                                        
                                        {/* Avatar */}
                                        <div className="relative mb-4">
                                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-3xl blur-2xl opacity-60 animate-pulse"></div>
                                            <div className="relative w-28 h-28 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl ring-4 ring-yellow-400/50">
                                                <User className="w-14 h-14 text-white" />
                                            </div>
                                            <div className="absolute -top-2 -right-2 w-10 h-10 bg-gradient-to-br from-[#a3d977] to-[#81b64c] rounded-full flex items-center justify-center shadow-xl border-2 border-[#1a1816]">
                                                <Star className="w-5 h-5 text-white fill-white" />
                                            </div>
                                        </div>
                                        
                                        {/* User info */}
                                        <h3 className="text-3xl font-black text-white text-center mb-3 truncate">
                                            {users[0].username}
                                        </h3>
                                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gradient-to-r ${getRatingBadgeGradient(users[0].rating)} text-white text-sm font-bold mx-auto mb-4 shadow-lg`}>
                                            <Crown className="w-4 h-4" />
                                            {getRatingTier(users[0].rating)}
                                        </div>
                                        <div className={`text-5xl font-black text-center ${getRatingColor(users[0].rating)} drop-shadow-lg`}>
                                            {formatRating(users[0].rating)}
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Podium */}
                                <div className="w-full bg-gradient-to-t from-yellow-600/40 to-yellow-500/30 rounded-t-2xl py-6 mt-4 border-t-4 border-yellow-400">
                                    <div className="text-center text-yellow-200 font-black text-2xl">#1</div>
                                </div>
                            </div>

                            {/* 3rd Place */}
                            <div className="flex flex-col items-center order-3">
                                <div className="relative group w-full">
                                    {/* Glow effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                                    
                                    {/* Card */}
                                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-3 border-orange-500/50 rounded-3xl p-8 shadow-2xl transform group-hover:scale-105 transition-all duration-300">
                                        {/* Rank badge */}
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-xl border-4 border-[#1a1816]">
                                            <span className="text-xl font-black text-white">3</span>
                                        </div>
                                        
                                        {/* Medal icon */}
                                        <div className="flex justify-center mb-4">
                                            <Medal className="w-14 h-14 text-orange-500 drop-shadow-[0_0_15px_rgba(249,115,22,0.5)] animate-pulse" />
                                        </div>
                                        
                                        {/* Avatar */}
                                        <div className="relative mb-4">
                                            <div className="absolute inset-0 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl blur-xl opacity-50"></div>
                                            <div className="relative w-20 h-20 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl flex items-center justify-center mx-auto shadow-xl ring-4 ring-orange-500/30">
                                                <User className="w-10 h-10 text-white" />
                                            </div>
                                        </div>
                                        
                                        {/* User info */}
                                        <h3 className="text-2xl font-black text-white text-center mb-2 truncate">
                                            {users[2].username}
                                        </h3>
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-gradient-to-r ${getRatingBadgeGradient(users[2].rating)} text-white text-xs font-bold mx-auto mb-3`}>
                                            <Award className="w-3 h-3" />
                                            {getRatingTier(users[2].rating)}
                                        </div>
                                        <div className={`text-4xl font-black text-center ${getRatingColor(users[2].rating)} drop-shadow-lg`}>
                                            {formatRating(users[2].rating)}
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Podium */}
                                <div className="w-full bg-gradient-to-t from-orange-600/40 to-orange-500/30 rounded-t-2xl py-4 mt-4 border-t-4 border-orange-500">
                                    <div className="text-center text-orange-200 font-black text-lg">#3</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* All Rankings */}
                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-3xl p-8 shadow-2xl" style={{ animation: 'slideUp 0.6s ease-out 0.4s backwards' }}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-lg">
                                <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-tight">การจัดอันดับทั้งหมด</h2>
                            <div className="ml-auto px-4 py-2 bg-[#1a1816] border border-[#3d3935] rounded-xl">
                                <span className="text-sm text-gray-400">{users.length} ผู้เล่น</span>
                            </div>
                        </div>

                        {users.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-24 h-24 bg-[#3d3935] rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <Trophy className="w-12 h-12 text-gray-600" />
                                </div>
                                <p className="text-xl font-bold text-gray-400">ยังไม่มีผู้เล่นในระบบ</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {users.map((user, index) => {
                                    const rank = index + 1;
                                    const isCurrentUser = currentUser?.id === user.id;
                                    const isTopThree = rank <= 3;

                                    return (
                                        <div
                                            key={user.id}
                                            className={`group relative bg-gradient-to-r from-[#1a1816] to-[#262421] border-2 rounded-2xl p-5 transition-all duration-300 hover:scale-[1.01] ${
                                                rank === 1 ? 'border-yellow-500/40 hover:border-yellow-500/60' :
                                                rank === 2 ? 'border-gray-400/40 hover:border-gray-400/60' :
                                                rank === 3 ? 'border-orange-500/40 hover:border-orange-500/60' :
                                                'border-[#3d3935] hover:border-[#769656]/50'
                                            } ${isCurrentUser ? 'ring-2 ring-[#81b64c] ring-offset-2 ring-offset-[#1a1816]' : ''}`}
                                            style={{ animation: `scaleIn 0.3s ease-out ${0.5 + index * 0.02}s backwards` }}
                                        >
                                            {/* Rank glow for top 3 */}
                                            {isTopThree && (
                                                <div className={`absolute -top-2 -left-2 w-12 h-12 rounded-full blur-lg opacity-30 ${
                                                    rank === 1 ? 'bg-yellow-400' :
                                                    rank === 2 ? 'bg-gray-300' :
                                                    'bg-orange-500'
                                                }`}></div>
                                            )}

                                            <div className="relative flex items-center gap-5">
                                                {/* Rank */}
                                                <div className="w-14 flex items-center justify-center shrink-0">
                                                    {isTopThree ? (
                                                        <div className="relative">
                                                            {getRankIcon(rank)}
                                                        </div>
                                                    ) : (
                                                        <span className="text-2xl font-black text-gray-600">
                                                            #{rank}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Avatar */}
                                                <div className="relative shrink-0">
                                                    {isTopThree && (
                                                        <div className={`absolute inset-0 rounded-xl blur-md opacity-40 ${
                                                            rank === 1 ? 'bg-yellow-400 animate-pulse [animation-duration:2s]' :
                                                            rank === 2 ? 'bg-gray-300 animate-pulse [animation-duration:2.5s]' :
                                                            'bg-orange-500 animate-pulse [animation-duration:3s]'
                                                        }`}></div>
                                                    )}
                                                    <div className={`relative w-16 h-16 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-xl ${
                                                        rank === 1 ? 'ring-4 ring-yellow-400/50' :
                                                        rank === 2 ? 'ring-4 ring-gray-300/50' :
                                                        rank === 3 ? 'ring-4 ring-orange-500/50' : ''
                                                    }`}>
                                                        <User className="w-8 h-8 text-white" />
                                                    </div>
                                                </div>

                                                {/* User Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xl font-black text-white truncate">
                                                            {user.username}
                                                        </span>
                                                        {isCurrentUser && (
                                                            <span className="shrink-0 px-3 py-1 text-xs bg-gradient-to-r from-[#769656] to-[#81b64c] text-white rounded-full font-bold">
                                                                YOU
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r ${getRatingBadgeGradient(user.rating)} text-white text-xs font-bold`}>
                                                        <Zap className="w-3 h-3" />
                                                        {getRatingTier(user.rating)}
                                                    </div>
                                                </div>

                                                {/* Rating */}
                                                <div className="text-right shrink-0">
                                                    <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Rating</div>
                                                    <div className={`text-4xl font-black ${getRatingColor(user.rating)} drop-shadow-lg`}>
                                                        {formatRating(user.rating)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeaderBoardPage;