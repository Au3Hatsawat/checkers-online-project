import { useState, useEffect } from "react";
import { User, Trophy, Calendar, Mail, Crown, TrendingUp, Target, Loader2, Star, Zap, Activity, Sparkles } from "lucide-react";
import { useAuth } from "../../../contexts/useAuth";

interface GameStats {
    totalGames: number;
    wins: number;
    losses: number;
    winRate: number;
}

interface RecentGame {
    id: number;
    opponentName: string;
    result: "win" | "loss";
    createdAt: string;
    myColor: "red" | "black";
}

const ProfilePage = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<GameStats>({
        totalGames: 0,
        wins: 0,
        losses: 0,
        winRate: 0
    });
    const [recentGames, setRecentGames] = useState<RecentGame[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const calculateStats = () => {
            if (!user) return;

            try {
                setLoading(true);
                const allGames = [...(user.gamesAsRed || []), ...(user.gamesAsBlack || [])];
                const finishedGames = allGames.filter(game =>
                    game.status === 'finished' && game.winnerColor
                );

                const totalGames = finishedGames.length;
                const wins = finishedGames.filter(game => {
                    const myColor = game.playerRedId === user.id ? 'red' : 'black';
                    return game.winnerColor === myColor;
                }).length;
                const losses = totalGames - wins;
                const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0;

                setStats({ totalGames, wins, losses, winRate });

                const sortedGames = finishedGames
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 10);

                const recentGamesData: RecentGame[] = sortedGames.map(game => {
                    const myColor = game.playerRedId === user.id ? 'red' : 'black';
                    const opponent = myColor === 'red' ? game.playerBlack : game.playerRed;
                    const opponentName = opponent?.username || 'Unknown';
                    const isWin = game.winnerColor === myColor;

                    return {
                        id: game.id,
                        opponentName,
                        result: isWin ? 'win' as const : 'loss' as const,
                        createdAt: game.createdAt.toString(),
                        myColor
                    };
                });

                setRecentGames(recentGamesData);
            } catch (error) {
                console.error("Error calculating stats:", error);
            } finally {
                setLoading(false);
            }
        };

        calculateStats();
    }, [user]);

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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMs = now.getTime() - date.getTime();
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInHours < 1) return "เมื่อสักครู่";
        if (diffInHours < 24) return `${diffInHours} ชั่วโมงที่แล้ว`;
        if (diffInDays === 1) return "เมื่อวาน";
        if (diffInDays < 7) return `${diffInDays} วันที่แล้ว`;

        return date.toLocaleDateString('th-TH', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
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
                <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#769656] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:8s]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-[#a3d977] rounded-full opacity-5 blur-3xl animate-pulse [animation-duration:10s] [animation-delay:2s]"></div>
                <div className="absolute inset-0 opacity-[0.015]"
                    style={{
                        backgroundImage: `repeating-linear-gradient(45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px),
                                        repeating-linear-gradient(-45deg, #769656 0, #769656 40px, transparent 40px, transparent 80px)`
                    }}>
                </div>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>

            {/* Main Content */}
            <div className="relative z-10 flex-1 overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto space-y-8">

                    {/* Hero Section with Profile */}
                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-3xl overflow-hidden shadow-2xl" style={{ animation: 'slideUp 0.6s ease-out' }}>
                        {/* Background Pattern */}
                        <div className="absolute inset-0 opacity-5">
                            <div className="absolute inset-0" style={{
                                backgroundImage: `radial-gradient(circle at 2px 2px, #769656 1px, transparent 0)`,
                                backgroundSize: '40px 40px'
                            }}></div>
                        </div>

                        <div className="relative p-10">
                            <div className="flex flex-col lg:flex-row items-center gap-8">
                                {/* Avatar Section */}
                                <div className="relative shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#a3d977] to-[#769656] rounded-3xl blur-3xl opacity-60 animate-pulse"></div>
                                    <div className="relative">
                                        <div className="w-40 h-40 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-3xl flex items-center justify-center shadow-2xl ring-4 ring-[#3d3935]">
                                            <User className="w-20 h-20 text-white" />
                                        </div>
                                        <div className="absolute -top-3 -right-3 w-14 h-14 bg-gradient-to-br from-[#a3d977] to-[#81b64c] rounded-full flex items-center justify-center shadow-xl border-4 border-[#1a1816]">
                                            <Crown className="w-7 h-7 text-white" />
                                        </div>
                                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#1a1816] border-2 border-[#3d3935] rounded-full px-5 py-2 shadow-lg">
                                            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                        </div>
                                    </div>
                                </div>

                                {/* Profile Info */}
                                <div className="flex-1 text-center lg:text-left">
                                    <h1 className="text-5xl font-black text-white mb-3 tracking-tight">
                                        {user?.username}
                                    </h1>
                                    <div className="flex items-center justify-center lg:justify-start gap-3 mb-6 flex-wrap">
                                        <span className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold bg-gradient-to-r ${getRatingBadgeGradient(user?.rating || 1200)} shadow-lg`}>
                                            <Target className="w-4 h-4" />
                                            {getRatingTier(user?.rating || 1200)}
                                        </span>
                                        <div className="flex items-center gap-2 px-4 py-2 bg-[#1a1816] border border-[#3d3935] rounded-xl">
                                            <Zap className="w-4 h-4 text-[#a3d977]" />
                                            <span className="text-sm font-bold text-gray-300">
                                                Rating: <span className="text-[#a3d977]">{user?.rating || 1200}</span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* User Details */}
                                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6">
                                        <div className="flex items-center gap-3 px-4 py-2 bg-[#1a1816]/60 border border-[#3d3935] rounded-xl backdrop-blur-sm">
                                            <Mail className="w-5 h-5 text-[#81b64c]" />
                                            <span className="text-sm text-gray-300">{user?.email}</span>
                                        </div>
                                        <div className="flex items-center gap-3 px-4 py-2 bg-[#1a1816]/60 border border-[#3d3935] rounded-xl backdrop-blur-sm">
                                            <Calendar className="w-5 h-5 text-[#81b64c]" />
                                            <span className="text-sm text-gray-300">
                                                สมัครเมื่อ {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('th-TH', {
                                                    year: 'numeric',
                                                    month: 'short'
                                                }) : 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Rating Display */}
                                <div className="relative shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#a3d977] to-[#769656] rounded-3xl blur-2xl opacity-50"></div>
                                    <div className="relative bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-3xl px-10 py-8 shadow-2xl text-center">
                                        <div className="text-[#d4c5a9] text-xs font-bold mb-3 uppercase tracking-wider flex items-center justify-center gap-2">
                                            <Sparkles className="w-4 h-4" />
                                            Current Rating
                                        </div>
                                        <div className="text-6xl font-black text-white drop-shadow-lg mb-2">
                                            {user?.rating || 1200}
                                        </div>
                                        <div className="text-xs text-gray-300">
                                            {user?.rating && user.rating >= 1600 ? "MAX LEVEL!" :
                                                user?.rating && user.rating >= 1400 ? `${1600 - user.rating} to Master` :
                                                    user?.rating && user.rating >= 1200 ? `${1400 - user.rating} to Expert` :
                                                        `${1200 - (user?.rating || 1200)} to Advanced`}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" style={{ animation: 'slideUp 0.6s ease-out 0.1s backwards' }}>
                        {[
                            { label: 'เกมทั้งหมด', value: stats.totalGames, icon: Target, gradient: 'from-blue-500 to-cyan-500', bgColor: 'bg-blue-500/10', iconColor: 'text-blue-400' },
                            { label: 'ชนะ', value: stats.wins, icon: Trophy, gradient: 'from-green-500 to-emerald-500', bgColor: 'bg-green-500/10', iconColor: 'text-green-400' },
                            { label: 'แพ้', value: stats.losses, icon: Activity, gradient: 'from-red-500 to-rose-500', bgColor: 'bg-red-500/10', iconColor: 'text-red-400' },
                            { label: 'อัตราชนะ', value: stats.totalGames > 0 ? `${stats.winRate.toFixed(1)}%` : '0%', icon: TrendingUp, gradient: 'from-yellow-500 to-orange-500', bgColor: 'bg-yellow-500/10', iconColor: 'text-yellow-400' }
                        ].map((stat, index) => (
                            <div key={index} className="group relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656]/50 rounded-2xl p-6 shadow-xl transition-all duration-300 hover:scale-105 overflow-hidden">
                                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                                <div className="relative">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`w-14 h-14 ${stat.bgColor} rounded-xl flex items-center justify-center shadow-lg`}>
                                            <stat.icon className={`w-7 h-7 ${stat.iconColor}`} />
                                        </div>
                                        <div className={`px-3 py-1 rounded-lg bg-gradient-to-r ${stat.gradient} text-white text-xs font-bold opacity-80`}>
                                            STAT
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-400 font-medium mb-2">{stat.label}</div>
                                    <div className="text-4xl font-black text-white">{stat.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Activity */}
                    <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-3xl p-8 shadow-2xl" style={{ animation: 'slideUp 0.6s ease-out 0.2s backwards' }}>
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-lg">
                                    <Activity className="w-6 h-6 text-white" />
                                </div>
                                <h3 className="text-3xl font-black text-white tracking-tight">กิจกรรมล่าสุด</h3>
                            </div>
                            <div className="px-4 py-2 bg-[#1a1816] border border-[#3d3935] rounded-xl">
                                <span className="text-sm text-gray-400">
                                    {recentGames.length} เกมล่าสุด
                                </span>
                            </div>
                        </div>

                        {recentGames.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-24 h-24 bg-[#3d3935] rounded-3xl flex items-center justify-center mx-auto mb-6 relative">
                                    <div className="absolute inset-0 bg-[#769656] rounded-3xl blur-xl opacity-10"></div>
                                    <Target className="relative w-12 h-12 text-gray-600" />
                                </div>
                                <p className="text-xl font-bold text-gray-400 mb-2">ยังไม่มีประวัติการเล่น</p>
                                <p className="text-sm text-gray-500">เริ่มเล่นเกมแรกของคุณเลย!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {recentGames.map((game, index) => (
                                    <div
                                        key={game.id}
                                        className="group relative bg-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656]/50 rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] overflow-hidden"
                                        style={{ animation: `fadeIn 0.4s ease-out ${0.3 + index * 0.05}s backwards` }}
                                    >
                                        <div className={`absolute inset-0 ${game.result === 'win' ? 'bg-green-500' : 'bg-red-500'} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

                                        <div className="relative flex items-center justify-between">
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <div className={`w-14 h-14 ${game.result === 'win' ? 'bg-green-500/20' : 'bg-red-500/20'} rounded-xl flex items-center justify-center shrink-0 shadow-lg`}>
                                                    {game.result === 'win' ? (
                                                        <Trophy className="w-7 h-7 text-green-400" />
                                                    ) : (
                                                        <Target className="w-7 h-7 text-red-400" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-white font-bold text-lg mb-1 truncate">
                                                        {game.result === 'win' ? '🎉 ชนะ' : '💔 แพ้'} vs {game.opponentName}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                                        <Calendar className="w-3 h-3" />
                                                        <span>{formatDate(game.createdAt)}</span>
                                                        <span>•</span>
                                                        <div className={`w-3 h-3 rounded-full ${game.myColor === 'red' ? 'bg-red-500' : 'bg-gray-800 border border-gray-600'}`}></div>
                                                        <span>ฝั่ง{game.myColor === 'red' ? 'แดง' : 'ดำ'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProfilePage;