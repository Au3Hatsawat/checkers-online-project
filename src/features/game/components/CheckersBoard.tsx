import { Crown } from "lucide-react";
import type { Board, Move, Position } from "../../../types/game";
import { getSquareNumber } from "../utils/getSquareNumber";

interface CheckersBoardProps {
    board: Board;
    selectedPiece: Position | null;
    validMoves:Move[];
    handleCellClick: (row: number, col: number) => void;
}

const CheckersBoard = ({board , selectedPiece , validMoves , handleCellClick}: CheckersBoardProps) => {
    return (
        <div className="relative z-10 border-[10px] border-[#262421] rounded-2xl shadow-2xl overflow-hidden">
            <div className="grid grid-cols-8">
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => {
                        const isLight = (rowIndex + colIndex) % 2 === 0;
                        const isSelected = selectedPiece?.row === rowIndex && selectedPiece?.col === colIndex;
                        const isValidMove = validMoves.some((m) => m.row === rowIndex && m.col === colIndex);

                        return (
                            <div
                                key={`${rowIndex}-${colIndex}`}
                                onClick={() => handleCellClick(rowIndex, colIndex)}
                                className={`relative w-[80px] h-[80px] flex items-center justify-center cursor-pointer transition-all 
                                            ${isLight ? "bg-[#eeeed2]" : "bg-[#769656]"}
                                            ${isSelected ? "bg-[#baca44] shadow-inner" : ""}
                                            ${isValidMove && !isSelected ? "bg-[#baca44] bg-opacity-60" : ""}
                                            ${!isLight && !isSelected && !isValidMove ? "hover:bg-[#7ea05f]" : ""}`}
                            >
                                {cell && (
                                    <div
                                        className={`relative w-[56px] h-[56px] rounded-full flex items-center justify-center ${cell.player === "red"
                                            ? "bg-gradient-to-br from-red-600 to-red-800"
                                            : "bg-gradient-to-br from-gray-700 to-gray-900"
                                            } shadow-xl border-4 ${cell.player === "red" ? "border-red-900/50" : "border-black/50"
                                            } ${isSelected ? "scale-110 shadow-2xl" : "hover:scale-105"} transition-transform z-10`}
                                    >
                                        {cell.isKing && (
                                            <div className="relative">
                                                <Crown className="w-7 h-7 text-yellow-300 drop-shadow-lg" />
                                                <div className="absolute inset-0 animate-pulse">
                                                    <Crown className="w-7 h-7 text-yellow-200 opacity-50" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {isValidMove && !cell && (
                                    <div className="relative">
                                        <div className="w-6 h-6 rounded-full bg-[#3d3935] bg-opacity-50 border-4 border-[#3d3935] border-opacity-80 animate-pulse" />
                                    </div>
                                )}
                                {!isLight && (
                                    <div className="absolute top-0.5 right-0.5 text-xs text-[#eeeed2] opacity-40 font-mono">
                                        {getSquareNumber(rowIndex, colIndex)}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    )
}

export default CheckersBoard;