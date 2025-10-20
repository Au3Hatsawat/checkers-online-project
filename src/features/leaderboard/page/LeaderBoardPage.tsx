import { useState, useEffect } from "react";
import { Trophy, Crown, Medal, TrendingUp, User, Loader2 } from "lucide-react";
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
                // เรียงลำดับตาม rating สูงสุด
                console.log(data);
                const sortedUsers = Array.isArray(data) 
                    ? data.sort((a, b) => b.rating - a.rating)
                    : [];
                console.log(sortedUsers);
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
                return <Crown className="w-6 h-6 text-yellow-400" />;
            case 2:
                return <Medal className="w-6 h-6 text-gray-400" />;
            case 3:
                return <Medal className="w-6 h-6 text-orange-600" />;
            default:
                return null;
        }
    };

    const getRankBgColor = (rank: number) => {
        switch (rank) {
            case 1:
                return "from-yellow-500/20 to-yellow-600/10 border-yellow-500/50";
            case 2:
                return "from-gray-400/20 to-gray-500/10 border-gray-400/50";
            case 3:
                return "from-orange-500/20 to-orange-600/10 border-orange-500/50";
            default:
                return "from-[#262421] to-[#1a1816] border-[#3d3935]";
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

    const formatRating = (rating: number) => {
        return Math.floor(rating);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#1a1816] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#81b64c] animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-1 bg-[#1a1816] text-white p-6">
            <div className="max-w-5xl mx-auto w-full">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <Trophy className="w-10 h-10 text-[#81b64c]" />
                        <h1 className="text-4xl font-bold text-white">กระดานผู้นำ</h1>
                    </div>
                    <p className="text-gray-400">ผู้เล่นที่มี Rating สูงสุด</p>
                </div>

                {/* Top 3 Podium */}
                {users.length >= 3 && (
                    <div className="grid grid-cols-3 gap-4 mb-8 items-end">
                        {/* 2nd Place */}
                        <div className="text-center">
                            <div className="bg-gradient-to-br from-gray-400/20 to-gray-500/10 border-2 border-gray-400/50 rounded-2xl p-6 mb-3">
                                <div className="flex justify-center mb-3">
                                    <Medal className="w-12 h-12 text-gray-400" />
                                </div>
                                <div className="w-16 h-16 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-full flex items-center justify-center mx-auto mb-3">
                                    <User className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-1">{users[1].username}</h3>
                                <p className={`text-2xl font-bold ${getRatingColor(users[1].rating)}`}>
                                    {formatRating(users[1].rating)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{getRatingTier(users[1].rating)}</p>
                            </div>
                            <div className="bg-gray-500/30 rounded-t-xl py-3 font-bold text-gray-300">
                                #2
                            </div>
                        </div>

                        {/* 1st Place */}
                        <div className="text-center">
                            <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-2 border-yellow-500/50 rounded-2xl p-6 mb-3 transform scale-105">
                                <div className="flex justify-center mb-3">
                                    <Crown className="w-14 h-14 text-yellow-400" />
                                </div>
                                <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                                    <User className="w-10 h-10 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-1">{users[0].username}</h3>
                                <p className={`text-3xl font-bold ${getRatingColor(users[0].rating)}`}>
                                    {formatRating(users[0].rating)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{getRatingTier(users[0].rating)}</p>
                            </div>
                            <div className="bg-yellow-500/30 rounded-t-xl py-4 font-bold text-yellow-300">
                                #1
                            </div>
                        </div>

                        {/* 3rd Place */}
                        <div className="text-center">
                            <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/10 border-2 border-orange-500/50 rounded-2xl p-6 mb-3">
                                <div className="flex justify-center mb-3">
                                    <Medal className="w-12 h-12 text-orange-600" />
                                </div>
                                <div className="w-16 h-16 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-full flex items-center justify-center mx-auto mb-3">
                                    <User className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-1">{users[2].username}</h3>
                                <p className={`text-2xl font-bold ${getRatingColor(users[2].rating)}`}>
                                    {formatRating(users[2].rating)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{getRatingTier(users[2].rating)}</p>
                            </div>
                            <div className="bg-orange-600/30 rounded-t-xl py-3 font-bold text-orange-400">
                                #3
                            </div>
                        </div>
                    </div>
                )}

                {/* Leaderboard List */}
                <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-[#81b64c]" />
                        การจัดอันดับทั้งหมด
                    </h2>

                    {users.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>ยังไม่มีผู้เล่นในระบบ</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {users.map((user, index) => {
                                const rank = index + 1;
                                const isCurrentUser = currentUser?.id === user.id;

                                return (
                                    <div
                                        key={user.id}
                                        className={`bg-gradient-to-br ${getRankBgColor(rank)} border-2 rounded-xl p-4 hover:border-[#81b64c] transition-all ${
                                            isCurrentUser ? 'ring-2 ring-[#81b64c] ring-offset-2 ring-offset-[#1a1816]' : ''
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                {/* Rank */}
                                                <div className="w-12 flex items-center justify-center">
                                                    {rank <= 3 ? (
                                                        getRankIcon(rank)
                                                    ) : (
                                                        <span className="text-xl font-bold text-gray-500">
                                                            #{rank}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Avatar */}
                                                <div className={`w-12 h-12 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center ${
                                                    rank === 1 ? 'ring-2 ring-yellow-400' :
                                                    rank === 2 ? 'ring-2 ring-gray-400' :
                                                    rank === 3 ? 'ring-2 ring-orange-600' : ''
                                                }`}>
                                                    <User className="w-6 h-6 text-white" />
                                                </div>

                                                {/* User Info */}
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-white font-bold">
                                                            {user.username}
                                                        </span>
                                                        {isCurrentUser && (
                                                            <span className="text-xs bg-[#81b64c] text-white px-2 py-0.5 rounded-full">
                                                                คุณ
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className={`text-xs font-medium ${getRatingColor(user.rating)}`}>
                                                        {getRatingTier(user.rating)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Rating */}
                                            <div className="text-right">
                                                <div className="text-xs text-gray-400 mb-1">Rating</div>
                                                <div className={`text-2xl font-bold ${getRatingColor(user.rating)}`}>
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
    );
};

export default LeaderBoardPage;