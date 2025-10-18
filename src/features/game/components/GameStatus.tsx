import { RotateCcw, Settings, RefreshCcw, Copy, HelpCircle, Clock } from "lucide-react";
import type { Board, GameHistory } from "../../../types/game";
import { getSquareNumber } from "../utils/getSquareNumber";

interface GameStatusProps {
    board: Board;
    history: GameHistory;
    resetGame: () => void;
}

const GameStatus = ({ board, history, resetGame }: GameStatusProps) => {
    const redCount = board.flat().filter(p => p && p.player === "red").length;
    const blackCount = board.flat().filter(p => p && p.player === "black").length;

    return (
        <div className="h-full flex flex-col bg-gradient-to-br from-[#262421] to-[#1a1816] text-white rounded-2xl overflow-hidden shadow-xl">
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#3d3935] bg-gradient-to-r from-[#2a2724] to-[#262421]">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-[#81b64c]" />
                        <span className="font-bold text-lg">ประวัติการเดิน</span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="w-8 h-8 rounded-lg bg-[#3d3935] hover:bg-[#4b4743] flex items-center justify-center transition-all hover:scale-105"
                            title="คัดลอกการเดิน"
                        >
                            <Copy size={16} className="text-gray-400" />
                        </button>
                        <button
                            className="w-8 h-8 rounded-lg bg-[#3d3935] hover:bg-[#4b4743] flex items-center justify-center transition-all hover:scale-105"
                            title="ช่วยเหลือ"
                        >
                            <HelpCircle size={16} className="text-gray-400" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Move List */}
            <div className="flex-1 overflow-y-auto px-4 py-3 custom-scrollbar h-1.5">
                {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-16 h-16 bg-[#3d3935] rounded-full flex items-center justify-center mb-4">
                            <Clock className="w-8 h-8 text-gray-600" />
                        </div>
                        <p className="text-gray-500 text-sm">ยังไม่มีการเดิน</p>
                        <p className="text-gray-600 text-xs mt-1">เริ่มเกมเพื่อดูประวัติ</p>
                    </div>
                ) : (
                    <div className="h-64 overflow-y-auto rounded-lg border border-[#3d3935]/40">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-[#262421] z-10">
                                <tr className="text-gray-400 border-b border-[#3d3935]">
                                    <th className="w-12 font-semibold py-2 text-center">#</th>
                                    <th className="font-semibold py-2 text-left px-2">แดง</th>
                                    <th className="font-semibold py-2 text-left px-2">ดำ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => {
                                    const redMove = history[i * 2];
                                    const blackMove = history[i * 2 + 1];
                                    return (
                                        <tr
                                            key={i}
                                            className="hover:bg-[#3d3935]/50 transition-colors border-b border-[#3d3935]/30"
                                        >
                                            <td className="py-2.5 text-gray-500 text-center font-mono text-xs">{i + 1}</td>
                                            <td className="py-2.5 px-2">
                                                {redMove && (
                                                    <div className="flex items-center gap-1.5 bg-red-900/20 px-2 py-1 rounded-lg border border-red-900/30">
                                                        <span className="font-mono text-white">
                                                            {getSquareNumber(redMove.move.row, redMove.move.col)}
                                                        </span>
                                                        {redMove.move.capture && (
                                                            <span className="text-orange-400 font-bold">×</span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-2.5 px-2">
                                                {blackMove && (
                                                    <div className="flex items-center gap-1.5 bg-gray-800/40 px-2 py-1 rounded-lg border border-gray-700/40">
                                                        <span className="font-mono text-white">
                                                            {getSquareNumber(blackMove.move.row, blackMove.move.col)}
                                                        </span>
                                                        {blackMove.move.capture && (
                                                            <span className="text-orange-400 font-bold">×</span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                )}
            </div>

            {/* Stats Section */}
            <div className="border-t-2 border-[#3d3935] bg-gradient-to-br from-[#2a2724] to-[#1f1d1a] px-5 py-4">
                <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-red-900/20 border border-red-900/30 rounded-xl">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full shadow-lg shadow-red-500/50"></div>
                            <span className="text-gray-300 font-medium">ผู้เล่น 1</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-red-500">{redCount}</span>
                            <span className="text-gray-500 text-xs">หมาก</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-gray-800/40 border border-gray-700/40 rounded-xl">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-gray-300 rounded-full shadow-lg shadow-gray-300/50"></div>
                            <span className="text-gray-300 font-medium">คุณ</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-gray-300">{blackCount}</span>
                            <span className="text-gray-500 text-xs">หมาก</span>
                        </div>
                    </div>
                </div>

                {/* Game Info */}
                <div className="mt-4 pt-3 border-t border-[#3d3935] flex justify-between text-xs text-gray-500">
                    <span>รอบที่: {Math.ceil(history.length / 2)}</span>
                    <span>เดินไปแล้ว: {history.length}</span>
                </div>
            </div>

            {/* Control Bar */}
            <div className="border-t-2 border-[#3d3935] px-5 py-4 bg-[#1f1d1a]">
                <div className="flex items-center justify-center gap-3">
                    <button
                        onClick={resetGame}
                        className="group relative flex-1 bg-gradient-to-br from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white px-4 py-2.5 rounded-xl transition-all hover:scale-105 shadow-lg flex items-center justify-center gap-2 font-medium"
                        title="เริ่มเกมใหม่"
                    >
                        <RotateCcw size={18} />
                        <span>เริ่มใหม่</span>
                    </button>

                    <button
                        className="w-11 h-11 rounded-xl bg-[#3d3935] hover:bg-[#4b4743] flex items-center justify-center transition-all hover:scale-105"
                        title="รีเฟรช"
                    >
                        <RefreshCcw size={18} className="text-gray-300" />
                    </button>

                    <button
                        className="w-11 h-11 rounded-xl bg-[#3d3935] hover:bg-[#4b4743] flex items-center justify-center transition-all hover:scale-105"
                        title="ตั้งค่า"
                    >
                        <Settings size={18} className="text-gray-300" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GameStatus;