import { Flag, Clock, Trophy, Target, Activity, TrendingUp } from "lucide-react";
import type { Board, Game, GameHistory } from "../../../types/game";
import { getSquareNumber } from "../utils/getSquareNumber";

interface GameStatusProps {
    board: Board;
    history: GameHistory;
    game: Game | undefined;
    onSurrender?: () => void;
}

const GameStatus = ({
    board,
    history,
    game,
    onSurrender,
}: GameStatusProps) => {
    const redCount = board.flat().filter(p => p && p.player === "red").length;
    const blackCount = board.flat().filter(p => p && p.player === "black").length;
    const totalMoves = history.length;
    const currentTurn = Math.ceil(totalMoves / 2);

    // คำนวณ capture rate
    const redCaptures = history.filter(h => h.player === "red" && h.move.capture).length;
    const blackCaptures = history.filter(h => h.player === "black" && h.move.capture).length;

    return (
        <div className="h-full flex flex-col gap-4">
            
            {/* Game Info Card */}
            <div className="relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl p-5 shadow-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#769656]/5 to-transparent"></div>
                
                <div className="relative space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-xl flex items-center justify-center shadow-lg">
                            <Activity className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-white font-black text-lg tracking-tight">Game Stats</h3>
                            <p className="text-gray-500 text-xs font-medium">สถิติการแข่งขัน</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-3">
                            <div className="flex items-center gap-2 mb-1">
                                <Target className="w-3.5 h-3.5 text-[#a3d977]" />
                                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Turn</span>
                            </div>
                            <div className="text-2xl font-black text-white">{currentTurn}</div>
                        </div>
                        
                        <div className="bg-[#1a1816] border border-[#3d3935] rounded-xl p-3">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingUp className="w-3.5 h-3.5 text-[#a3d977]" />
                                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Moves</span>
                            </div>
                            <div className="text-2xl font-black text-white">{totalMoves}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Players Score Cards */}
            <div className="space-y-3">
                {/* Red Player */}
                <div className="group relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] hover:border-red-600/30 rounded-2xl p-4 shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-red-800 rounded-xl blur-lg opacity-50"></div>
                                <div className="relative w-12 h-12 bg-gradient-to-br from-red-600 to-red-800 rounded-xl flex items-center justify-center shadow-lg">
                                    <Trophy className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div>
                                <div className="text-white font-bold text-sm">{game?.playerRed?.username || "Player 1"}</div>
                                <div className="text-gray-500 text-xs font-medium">{redCaptures} captures</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-black text-red-500">{redCount}</div>
                            <div className="text-gray-500 text-xs font-bold uppercase tracking-wider">Pieces</div>
                        </div>
                    </div>
                </div>

                {/* Black Player */}
                <div className="group relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] hover:border-gray-600/30 rounded-2xl p-4 shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-700/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 rounded-xl blur-lg opacity-50"></div>
                                <div className="relative w-12 h-12 bg-gradient-to-br from-gray-700 to-gray-900 rounded-xl flex items-center justify-center shadow-lg">
                                    <Trophy className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div>
                                <div className="text-white font-bold text-sm">{game?.playerBlack?.username || "Player 2"}</div>
                                <div className="text-gray-500 text-xs font-medium">{blackCaptures} captures</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-black text-gray-300">{blackCount}</div>
                            <div className="text-gray-500 text-xs font-bold uppercase tracking-wider">Pieces</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Move History */}
            <div className="flex-1 relative bg-gradient-to-br from-[#2a2724] to-[#1a1816] border-2 border-[#3d3935] rounded-2xl shadow-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#769656]/5 to-transparent"></div>
                
                {/* Header */}
                <div className="relative border-b border-[#3d3935] bg-[#1a1816]/50 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#81b64c]" />
                        <span className="font-black text-sm text-white tracking-tight">Move History</span>
                    </div>
                </div>

                {/* Content */}
                <div className="relative h-[calc(100%-48px)] overflow-y-auto p-3">
                    {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <div className="relative mb-4">
                                <div className="absolute inset-0 bg-[#769656] rounded-2xl blur-xl opacity-20 animate-pulse"></div>
                                <div className="relative w-16 h-16 bg-gradient-to-br from-[#3d3935] to-[#262421] rounded-2xl flex items-center justify-center">
                                    <Clock className="w-8 h-8 text-gray-600" />
                                </div>
                            </div>
                            <p className="text-gray-500 text-sm font-bold">ยังไม่มีการเดิน</p>
                            <p className="text-gray-600 text-xs mt-1">เริ่มเกมเพื่อดูประวัติ</p>
                        </div>
                    ) : (
                        <div className="space-y-2 h-[48px]">
                            {Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => {
                                const redMove = history[i * 2];
                                const blackMove = history[i * 2 + 1];
                                return (
                                    <div
                                        key={i}
                                        className="group bg-[#1a1816]/60 hover:bg-[#1a1816] border border-[#3d3935] rounded-xl p-3 transition-all duration-200"
                                    >
                                        <div className="flex items-center gap-3">
                                            {/* Turn Number */}
                                            <div className="shrink-0 w-8 h-8 bg-gradient-to-br from-[#769656] to-[#81b64c] rounded-lg flex items-center justify-center shadow-lg">
                                                <span className="text-white font-black text-xs">{i + 1}</span>
                                            </div>

                                            {/* Moves */}
                                            <div className="flex-1 grid grid-cols-2 gap-2">
                                                {/* Red Move */}
                                                <div>
                                                    {redMove ? (
                                                        <div className="flex items-center gap-1.5 bg-red-900/20 border border-red-900/30 px-2.5 py-1.5 rounded-lg">
                                                            <span className="font-mono font-bold text-white text-xs">
                                                                {getSquareNumber(redMove.move.row, redMove.move.col)}
                                                            </span>
                                                            {redMove.move.capture && (
                                                                <span className="text-orange-400 font-black text-sm">×</span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="h-7"></div>
                                                    )}
                                                </div>

                                                {/* Black Move */}
                                                <div>
                                                    {blackMove ? (
                                                        <div className="flex items-center gap-1.5 bg-gray-800/40 border border-gray-700/40 px-2.5 py-1.5 rounded-lg">
                                                            <span className="font-mono font-bold text-white text-xs">
                                                                {getSquareNumber(blackMove.move.row, blackMove.move.col)}
                                                            </span>
                                                            {blackMove.move.capture && (
                                                                <span className="text-orange-400 font-black text-sm">×</span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="h-7"></div>
                                                    )}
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

            {/* Surrender Button */}
            <button
                onClick={onSurrender}
                className="group relative overflow-hidden rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02]"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 transition-transform duration-300 group-hover:scale-105"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center gap-3 py-4 text-white">
                    <Flag className="w-5 h-5" />
                    <span className="text-lg font-black tracking-wide">ยอมแพ้</span>
                </div>
            </button>

            <style>{`
                .overflow-y-auto::-webkit-scrollbar {
                    width: 6px;
                }
                .overflow-y-auto::-webkit-scrollbar-track {
                    background: #1a1816;
                    border-radius: 10px;
                }
                .overflow-y-auto::-webkit-scrollbar-thumb {
                    background: #3d3935;
                    border-radius: 10px;
                }
                .overflow-y-auto::-webkit-scrollbar-thumb:hover {
                    background: #4d4945;
                }
            `}</style>
        </div>
    );
};

export default GameStatus;