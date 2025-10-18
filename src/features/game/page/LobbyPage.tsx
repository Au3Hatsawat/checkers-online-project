import { Search, Users, Clock, Trophy, Swords, RefreshCw, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/useAuth";
import { useNavigate } from "react-router-dom";
import { connectSocket, socket } from "../../../services/socket";

interface Room {
    id: string;
    host: string;
    rating: number;
    timeControl: string;
    players: number;
    maxPlayers: number;
    status: "waiting" | "playing";
}

const LobbyPage = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "waiting" | "playing">("all");
    const [isSearching, setIsSearching] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        connectSocket();

        // Event: เมื่อจับคู่เจอคู่แล้ว
        socket.on("matchFound", ({ roomId }) => {
            navigate(`/play/${roomId}`);
        });

        // Event: ถ้าไม่มีคู่ รอผู้เล่นอื่น
        socket.on("waitingForOpponent", () => {
            console.log("รอผู้เล่นอีกคนเข้าห้อง...");
        });

        return () => {
            socket.off("matchFound");
            socket.off("waitingForOpponent");
        };
    }, []);


    // Mock data
    const [rooms] = useState<Room[]>([
        { id: "1", host: "PlayerOne", rating: 1200, timeControl: "10+0", players: 1, maxPlayers: 2, status: "waiting" },
        { id: "2", host: "ChessKing", rating: 1450, timeControl: "5+3", players: 2, maxPlayers: 2, status: "playing" },
        { id: "3", host: "Rookie99", rating: 950, timeControl: "15+10", players: 1, maxPlayers: 2, status: "waiting" },
        { id: "4", host: "ProGamer", rating: 1650, timeControl: "3+2", players: 1, maxPlayers: 2, status: "waiting" },
        { id: "5", host: "Newbie", rating: 800, timeControl: "10+0", players: 1, maxPlayers: 2, status: "waiting" },
        { id: "6", host: "MasterMind", rating: 1800, timeControl: "5+0", players: 2, maxPlayers: 2, status: "playing" },
    ]);

    const filteredRooms = rooms.filter(room => {
        const matchesSearch = room.host.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterMode === "all" || room.status === filterMode;
        return matchesSearch && matchesFilter;
    });

    const handleQuickMatch = () => {
        setIsSearching(true);
        if (!user) return;
        socket.emit("quickMatch", user.id);
        setTimeout(() => {
            setIsSearching(false);
            // Navigate to game or show match found
        }, 2000);
    };

    return (
        <div className="flex flex-col flex-1 p-8 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 right-20 w-96 h-96 bg-[#769656] rounded-full opacity-5 blur-3xl"></div>
                <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#81b64c] rounded-full opacity-5 blur-3xl"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-xl flex items-center justify-center shadow-lg">
                            <Swords className="w-7 h-7 text-yellow-300" />
                        </div>
                        <h1 className="text-4xl font-bold text-white">ห้องรอ</h1>
                    </div>
                    <p className="text-gray-400 text-lg">ค้นหาคู่ต่อสู้และเริ่มเกม</p>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {/* Quick Match */}
                    <button
                        onClick={handleQuickMatch}
                        disabled={isSearching}
                        className="group relative bg-gradient-to-br from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white p-6 rounded-2xl transition-all hover:scale-105 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                                {isSearching ? (
                                    <RefreshCw className="w-8 h-8 animate-spin" />
                                ) : (
                                    <Swords className="w-8 h-8" />
                                )}
                            </div>
                            <div className="text-left">
                                <h3 className="text-xl font-bold mb-1">
                                    {isSearching ? "กำลังค้นหา..." : "แมทช์เร็ว"}
                                </h3>
                                <p className="text-white/80 text-sm">จับคู่อัตโนมัติตาม Rating</p>
                            </div>
                        </div>
                    </button>

                    {/* Create Room */}
                    <button className="group relative bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656] text-white p-6 rounded-2xl transition-all hover:scale-105 shadow-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-[#3d3935] rounded-xl flex items-center justify-center group-hover:bg-[#769656]/20 transition-colors">
                                <Users className="w-8 h-8 text-[#769656]" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-xl font-bold mb-1">สร้างห้อง</h3>
                                <p className="text-gray-400 text-sm">กำหนดกฎและรอผู้เล่น</p>
                            </div>
                        </div>
                    </button>
                </div>

                {/* Search and Filter Bar */}
                <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-4 mb-6 shadow-xl">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="ค้นหาผู้เล่น..."
                                className="w-full pl-12 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                            />
                        </div>

                        {/* Filter */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => setFilterMode("all")}
                                className={`px-4 py-3 rounded-xl font-medium transition-all ${filterMode === "all"
                                    ? "bg-[#769656] text-white"
                                    : "bg-[#3d3935] text-gray-400 hover:bg-[#4a4541]"
                                    }`}
                            >
                                ทั้งหมด
                            </button>
                            <button
                                onClick={() => setFilterMode("waiting")}
                                className={`px-4 py-3 rounded-xl font-medium transition-all ${filterMode === "waiting"
                                    ? "bg-[#769656] text-white"
                                    : "bg-[#3d3935] text-gray-400 hover:bg-[#4a4541]"
                                    }`}
                            >
                                รอผู้เล่น
                            </button>
                            <button
                                onClick={() => setFilterMode("playing")}
                                className={`px-4 py-3 rounded-xl font-medium transition-all ${filterMode === "playing"
                                    ? "bg-[#769656] text-white"
                                    : "bg-[#3d3935] text-gray-400 hover:bg-[#4a4541]"
                                    }`}
                            >
                                กำลังเล่น
                            </button>
                        </div>
                    </div>
                </div>

                {/* Room List */}
                <div className="space-y-3">
                    {filteredRooms.length === 0 ? (
                        <div className="bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-12 text-center">
                            <div className="w-20 h-20 bg-[#3d3935] rounded-full flex items-center justify-center mx-auto mb-4">
                                <Search className="w-10 h-10 text-gray-600" />
                            </div>
                            <h3 className="text-white text-xl font-bold mb-2">ไม่พบห้อง</h3>
                            <p className="text-gray-500">ลองเปลี่ยนคำค้นหาหรือสร้างห้องใหม่</p>
                        </div>
                    ) : (
                        filteredRooms.map((room) => (
                            <div
                                key={room.id}
                                className="group bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656] rounded-2xl p-5 transition-all hover:scale-[1.02] shadow-lg cursor-pointer"
                            >
                                <div className="flex items-center justify-between">
                                    {/* Host Info */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-xl flex items-center justify-center shadow-lg">
                                            <Crown className="w-7 h-7 text-yellow-300" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-lg mb-1">{room.host}</h3>
                                            <div className="flex items-center gap-3 text-sm text-gray-400">
                                                <div className="flex items-center gap-1">
                                                    <Trophy className="w-4 h-4 text-yellow-500" />
                                                    <span>{room.rating}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4 text-[#81b64c]" />
                                                    <span>{room.timeControl}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users className="w-4 h-4 text-blue-400" />
                                                    <span>{room.players}/{room.maxPlayers}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status and Join Button */}
                                    <div className="flex items-center gap-4">
                                        <div className={`px-4 py-2 rounded-lg text-sm font-medium ${room.status === "waiting"
                                            ? "bg-green-900/30 border border-green-700 text-green-400"
                                            : "bg-orange-900/30 border border-orange-700 text-orange-400"
                                            }`}>
                                            {room.status === "waiting" ? "รอผู้เล่น" : "กำลังเล่น"}
                                        </div>
                                        {room.status === "waiting" && (
                                            <button className="bg-gradient-to-r from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white px-6 py-2 rounded-xl font-bold transition-all hover:scale-105 shadow-lg">
                                                เข้าร่วม
                                            </button>
                                        )}
                                        {room.status === "playing" && (
                                            <button className="bg-[#3d3935] hover:bg-[#4a4541] text-gray-400 px-6 py-2 rounded-xl font-bold transition-all">
                                                ดูเกม
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default LobbyPage;