import { useState, useEffect } from "react";
import { User, Trophy, Calendar, Mail, Crown, TrendingUp, Target, Loader2 } from "lucide-react";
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
    ratingChange: number;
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
                
                // รวมเกมทั้งหมด
                const allGames = [...(user.gamesAsRed || []), ...(user.gamesAsBlack || [])];
                
                // กรองเฉพาะเกมที่จบแล้ว
                const finishedGames = allGames.filter(game => 
                    game.status === 'finished' && game.winnerColor
                );

                // คำนวณสถิติ
                const totalGames = finishedGames.length;
                const wins = finishedGames.filter(game => {
                    const myColor = game.playerRedId === user.id ? 'red' : 'black';
                    return game.winnerColor === myColor;
                }).length;
                const losses = totalGames - wins;
                const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0;

                setStats({ totalGames, wins, losses, winRate });

                // จัดเรียงเกมตามวันที่ล่าสุด
                const sortedGames = finishedGames
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 10);

                // จัดรูปแบบข้อมูลเกมล่าสุด
                const recentGamesData: RecentGame[] = sortedGames.map(game => {
                    const myColor = game.playerRedId === user.id ? 'red' : 'black';
                    const opponent = myColor === 'red' ? game.playerBlack : game.playerRed;
                    const opponentName = opponent?.username || 'Unknown';
                    const isWin = game.winnerColor === myColor;
                    
                    // คำนวณ rating change (ตัวอย่าง - ควรใช้ค่าจริงจาก backend)
                    const ratingChange = isWin ? Math.floor(Math.random() * 8) + 8 : -(Math.floor(Math.random() * 8) + 5);

                    return {
                        id: game.id,
                        opponentName,
                        result: isWin ? 'win' as const : 'loss' as const,
                        ratingChange,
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
            <div className="min-h-screen bg-[#1a1816] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#81b64c] animate-spin" />
            </div>
        );
    }

    return (
        <div className="bg-[#1a1816] text-white flex w-full">
            {/* Left Panel - Stats & Activity */}
            <div className="flex-1 p-6 overflow-y-auto w-full">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">โปรไฟล์</h1>
                        <p className="text-gray-400">ข้อมูลและสถิติการเล่นของคุณ</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        {/* Total Games */}
                        <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-5 hover:border-[#769656] transition-all">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <Target className="w-5 h-5 text-blue-400" />
                                </div>
                                <div className="text-gray-400 text-sm">เกมทั้งหมด</div>
                            </div>
                            <div className="text-3xl font-bold text-white">{stats.totalGames}</div>
                        </div>

                        {/* Wins */}
                        <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-5 hover:border-[#81b64c] transition-all">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                                    <Trophy className="w-5 h-5 text-green-400" />
                                </div>
                                <div className="text-gray-400 text-sm">ชนะ</div>
                            </div>
                            <div className="text-3xl font-bold text-green-400">{stats.wins}</div>
                        </div>

                        {/* Losses */}
                        <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-5 hover:border-red-500 transition-all">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                                    <Target className="w-5 h-5 text-red-400" />
                                </div>
                                <div className="text-gray-400 text-sm">แพ้</div>
                            </div>
                            <div className="text-3xl font-bold text-red-400">{stats.losses}</div>
                        </div>

                        {/* Win Rate */}
                        <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-5 hover:border-yellow-500 transition-all">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-yellow-400" />
                                </div>
                                <div className="text-gray-400 text-sm">อัตราชนะ</div>
                            </div>
                            <div className="text-3xl font-bold text-yellow-400">
                                {stats.totalGames > 0 ? stats.winRate.toFixed(1) : 0}%
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-6 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-[#81b64c]" />
                            กิจกรรมล่าสุด
                        </h3>
                        
                        {recentGames.length === 0 ? (
                            <div className="text-center py-8 text-gray-400">
                                <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>ยังไม่มีประวัติการเล่น</p>
                                <p className="text-sm mt-1">เริ่มเล่นเกมแรกของคุณเลย!</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recentGames.map((game) => (
                                    <div 
                                        key={game.id}
                                        className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-4 hover:border-[#769656] transition-all"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 ${game.result === 'win' ? 'bg-green-500/20' : 'bg-red-500/20'} rounded-lg flex items-center justify-center`}>
                                                    {game.result === 'win' ? (
                                                        <Trophy className="w-4 h-4 text-green-400" />
                                                    ) : (
                                                        <Target className="w-4 h-4 text-red-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="text-white font-medium text-sm">
                                                        {game.result === 'win' ? 'ชนะ' : 'แพ้'} vs {game.opponentName}
                                                    </div>
                                                    <div className="text-gray-400 text-xs">
                                                        {formatDate(game.createdAt)} • เล่นฝั่ง {game.myColor === 'red' ? 'แดง' : 'ดำ'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className={`font-bold ${game.result === 'win' ? 'text-green-400' : 'text-red-400'}`}>
                                                {game.ratingChange > 0 ? '+' : ''}{game.ratingChange}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Panel - Profile Card */}
            <div className="w-[420px] bg-[#262421] border-l border-[#3d3935] p-6">
                <div className="sticky top-6 bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-6 shadow-2xl">
                    {/* Avatar */}
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className="w-32 h-32 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-2xl flex items-center justify-center shadow-lg">
                                <User className="w-16 h-16 text-white" />
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-[#262421] border-2 border-[#3d3935] rounded-full px-3 py-1.5">
                                <Crown className="w-5 h-5 text-yellow-400" />
                            </div>
                        </div>
                    </div>

                    {/* User Info */}
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-white mb-2">{user?.username}</h2>
                        <span className={`inline-block px-4 py-1.5 rounded-lg text-sm font-bold bg-[#1a1816] border border-[#3d3935] ${getRatingColor(user?.rating || 1200)}`}>
                            {getRatingTier(user?.rating || 1200)}
                        </span>
                    </div>

                    {/* Rating Badge */}
                    <div className="bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl p-6 text-center mb-6 shadow-lg">
                        <div className="text-gray-200 text-sm font-medium mb-2">Rating</div>
                        <div className="text-5xl font-bold text-white">{user?.rating || 1200}</div>
                    </div>

                    {/* Details */}
                    <div className="space-y-4">
                        <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-4">
                            <div className="flex items-center gap-3 text-gray-300">
                                <Mail className="w-5 h-5 text-[#81b64c]" />
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 mb-1">อีเมล</div>
                                    <div className="text-sm font-medium">{user?.email}</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-4">
                            <div className="flex items-center gap-3 text-gray-300">
                                <Calendar className="w-5 h-5 text-[#81b64c]" />
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 mb-1">สมัครเมื่อ</div>
                                    <div className="text-sm font-medium">
                                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('th-TH', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        }) : 'N/A'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;