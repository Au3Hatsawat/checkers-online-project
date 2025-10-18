import { Crown, User } from "lucide-react";
import { useEffect, useState } from "react";
import type { Board, Direction, GameHistory, Move, Position } from "../../../types/game";
import type { Player } from "../../../types/user";
import { getSquareNumber } from "../utils/getSquareNumber";
import GameStatus from "../components/GameStatus";
import { socket } from "../../../services/socket";
import { useAuth } from "../../../contexts/useAuth";
import { useParams } from "react-router-dom";

const GamePage = () => {
    const { roomId: paramRoomId } = useParams<{ roomId: string }>();
    const [roomId] = useState<string | null>(paramRoomId || null);
    const [board, setBoard] = useState<Board>(initializeBoard());
    const [currentPlayer, setCurrentPlayer] = useState<Player>("red");
    const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
    const [validMoves, setValidMoves] = useState<Move[]>([]);
    const [winner, setWinner] = useState<Player | null>(null);
    const [mustCapture, setMustCapture] = useState<Position | null>(null);
    const [history, setHistory] = useState<GameHistory>([]);
    const [turn, setTurn] = useState<number>(1);
    const [myPlayer, setMyPlayer] = useState<Player | null>(null);
    const { user } = useAuth();

    // สร้างกระดานเริ่มต้น
    function initializeBoard(): Board {
        const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));

        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 8; col++) {
                if ((row + col) % 2 === 1) board[row][col] = { player: "red", isKing: false };
            }
        }

        for (let row = 6; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if ((row + col) % 2 === 1) board[row][col] = { player: "black", isKing: false };
            }
        }

        return board;
    }

    // เมื่อเข้าเกม
    useEffect(() => {
        if (!roomId) return;
        socket.connect();

        socket.emit("joinRoom", roomId, user?.id);

        // ฝั่ง server บอกเราว่าเราอยู่ฝั่งไหน
        socket.on("setPlayerSide", (side: Player) => {
            setMyPlayer(side);
            console.log("🧩 Your side:", side);
        });

        // เมื่ออีกฝั่งเดิน
        socket.on(
            "opponentMove",
            ({ move, nextPlayer, senderId }: { move: Move & { from: Position }; nextPlayer: Player; senderId: string }) => {
                if (senderId === socket.id) return;
                applyMove(move, false);
                setCurrentPlayer(nextPlayer);
            }
        );

        // เมื่อ server แจ้งให้เริ่มเกม
        socket.on("updateTurn", (nextPlayer: Player) => {
            setCurrentPlayer(nextPlayer);
        });

        return () => {
            socket.disconnect();
        };
    }, [roomId, user]);


    // ✅ ฟังก์ชันเดินหมาก
    const applyMove = (move: Move & { from: Position }, switchTurn: boolean = true) => {
        setBoard(prev => {
            const newBoard = prev.map(r => [...r]);
            const { from, row: toRow, col: toCol, capture } = move;
            const piece = newBoard[from.row][from.col];
            if (!piece) return prev;

            newBoard[toRow][toCol] = piece;
            newBoard[from.row][from.col] = null;

            if (capture) newBoard[capture.row][capture.col] = null;

            // promote
            if ((piece.player === "red" && toRow === 7) || (piece.player === "black" && toRow === 0)) {
                piece.isKing = true;
            }

            return newBoard;
        });

        setHistory(prev => [...prev, { move, player: currentPlayer, turn: Math.ceil(turn / 2), timestamp: Date.now() }]);
        setTurn(prev => prev + 1);
        setSelectedPiece(null);
        setValidMoves([]);
        setMustCapture(null);

        if (switchTurn) {
            // client เดินเอง -> แจ้ง server 
            socket.emit("endTurn", roomId, currentPlayer === "red" ? "black" : "red");
        }
    };

    const handleCellClick = (row: number, col: number): void => {
        // ห้ามคลิกถ้าไม่ใช่ตาเรา หรือเกมจบ
        if (!myPlayer || winner || currentPlayer !== myPlayer) return;

        const piece = board[row][col];

        // คลิกเลือกหมากของตัวเอง
        if (piece && piece.player === currentPlayer && !mustCapture) {
            const moves = getValidMoves(board, row, col);
            const hasCapture = moves.some((m) => m.capture);
            const mustCaptureNow = checkForCaptures(currentPlayer);
            if (mustCaptureNow && !hasCapture) return;

            setSelectedPiece({ row, col });
            setValidMoves(moves);
        }

        // คลิกช่องปลายทาง
        else if (selectedPiece) {
            const move = validMoves.find((m) => m.row === row && m.col === col);
            if (move && roomId) {
                const moveWithFrom = { ...move, from: selectedPiece };

                // แจ้ง server ว่าเราขยับ
                socket.emit("makeMove", roomId, moveWithFrom);

                // apply ฝั่งเราเอง
                const newBoard: Board = board.map((r) => [...r]);
                const movingPiece = newBoard[selectedPiece.row][selectedPiece.col];
                if (!movingPiece) return;

                newBoard[row][col] = movingPiece;
                newBoard[selectedPiece.row][selectedPiece.col] = null;

                if (move.capture) newBoard[move.capture.row][move.capture.col] = null;

                if (
                    (movingPiece.player === "red" && row === 7) ||
                    (movingPiece.player === "black" && row === 0)
                ) {
                    newBoard[row][col]!.isKing = true;
                }

                setBoard(newBoard);
                setHistory((prev) => [
                    ...prev,
                    {
                        move,
                        player: currentPlayer,
                        turn: Math.ceil(turn / 2),
                        timestamp: Date.now(),
                    },
                ]);

                if (move.capture) {
                    const nextCaptures = getValidMoves(newBoard, row, col, true).filter(
                        (m) => m.capture
                    );
                    if (nextCaptures.length > 0) {
                        setSelectedPiece({ row, col });
                        setValidMoves(nextCaptures);
                        setMustCapture({ row, col });
                        return; 
                    }
                }

                // เคลียร์สถานะ 
                setTurn((prev) => prev + 1);
                setMustCapture(null);
                setSelectedPiece(null);
                setValidMoves([]);

                // ตรวจชนะ
                const redCount = newBoard.flat().filter((p) => p && p.player === "red").length;
                const blackCount = newBoard.flat().filter((p) => p && p.player === "black").length;
                if (redCount === 0) setWinner("black");
                else if (blackCount === 0) setWinner("red");
                else setCurrentPlayer(currentPlayer === "red" ? "black" : "red");
            } else {
                setSelectedPiece(null);
                setValidMoves([]);
            }
        }
    };

    const getValidMoves = (
        customBoard: Board,
        row: number,
        col: number,
        checkCaptureOnly: boolean = false
    ): Move[] => {
        const piece = customBoard[row][col];
        if (!piece || piece.player !== currentPlayer) return [];

        const moves: Move[] = [];
        const kingDirections: Direction[] = [];

        // king เดินได้ทุกทิศหลายช่อง
        for (let i = 1; i < 8; i++) {
            kingDirections.push([-i, -i], [-i, i], [i, -i], [i, i]);
        }

        const directions: Direction[] = piece.isKing
            ? kingDirections
            : piece.player === "red"
                ? [[1, -1], [1, 1]]
                : [[-1, -1], [-1, 1]];

        // 🧩 ตรวจการกินหมาก
        for (const [dr, dc] of directions) {
            const midRow = row + dr;
            const midCol = col + dc;
            const newRow = row + dr + (dr > 0 ? 1 : -1);
            const newCol = col + dc + (dc > 0 ? 1 : -1);

            if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                const middlePiece = customBoard[midRow]?.[midCol];
                const targetCell = customBoard[newRow]?.[newCol];
                if (middlePiece && middlePiece.player !== piece.player && !targetCell) {
                    moves.push({ row: newRow, col: newCol, capture: { row: midRow, col: midCol } });
                }
            }
        }

        if (checkCaptureOnly || moves.length > 0) return moves;

        // 🧩 เดินปกติ
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (
                newRow >= 0 &&
                newRow < 8 &&
                newCol >= 0 &&
                newCol < 8 &&
                !customBoard[newRow][newCol]
            ) {
                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    };


    const checkForCaptures = (player: Player) => {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece && piece.player === player && getValidMoves(board, r, c, true).length > 0) return true;
            }
        }
        return false;
    };

    const resetGame = () => {
        setBoard(initializeBoard());
        setCurrentPlayer("red");
        setSelectedPiece(null);
        setValidMoves([]);
        setWinner(null);
        setMustCapture(null);
        setHistory([]);
        setTurn(1);
    };


    return (
        <>
            {/* Main area (center board) */}
            <div className="flex flex-col items-center justify-center flex-1 py-4 relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#769656] rounded-full opacity-5 blur-3xl"></div>
                </div>

                {/* Top player card */}
                <div className="relative z-10 flex items-center justify-between w-[640px] mb-2 bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-3 shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-xl flex items-center justify-center font-bold shadow-lg">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            {currentPlayer === "red" && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#81b64c] rounded-full border-2 border-[#262421] animate-pulse"></div>
                            )}
                        </div>
                        <div>
                            <div className="text-white font-bold text-sm">ผู้เล่น 1</div>
                            <div className="text-gray-400 text-xs">Rating: 800</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-gray-400 text-xs">หมาก</div>
                            <div className="text-xl font-bold text-red-500">{board.flat().filter(p => p && p.player === 'red').length}</div>
                        </div>
                    </div>
                </div>

                {/* Board */}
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

                {/* Bottom player card */}
                <div className="relative z-10 flex items-center justify-between w-[640px] mt-2 bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] rounded-xl p-3 shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-xl flex items-center justify-center font-bold shadow-lg">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            {currentPlayer === "black" && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#81b64c] rounded-full border-2 border-[#262421] animate-pulse"></div>
                            )}
                        </div>
                        <div>
                            <div className="text-white font-bold text-sm">คุณ</div>
                            <div className="text-gray-400 text-xs">Rating: 800</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-gray-400 text-xs">หมาก</div>
                            <div className="text-xl font-bold text-gray-300">{board.flat().filter(p => p && p.player === 'black').length}</div>
                        </div>
                    </div>
                </div>

                {/* Game status messages */}
                <div className="relative z-10 mt-3 text-center">
                    {winner ? (
                        <div className="bg-gradient-to-r from-[#769656] to-[#81b64c] text-white py-2 px-5 rounded-xl inline-flex items-center gap-2 shadow-lg animate-bounce">
                            <span className="text-xl">🎉</span>
                            <span className="font-bold">
                                {winner === "red" ? "ผู้เล่น 1" : "คุณ"}ชนะ!
                            </span>
                            <span className="text-xl">🎉</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 justify-center text-sm">
                            <div className={`w-2.5 h-2.5 rounded-full ${currentPlayer === "red" ? "bg-red-500" : "bg-gray-300"} animate-pulse`}></div>
                            <span className="text-gray-400">
                                ตาของ{" "}
                                <span className={`font-bold ${currentPlayer === "red" ? "text-red-500" : "text-gray-300"}`}>
                                    {currentPlayer === "red" ? "ผู้เล่น 1" : "คุณ"}
                                </span>
                            </span>
                        </div>
                    )}
                    {mustCapture && (
                        <div className="mt-2 bg-gradient-to-r from-orange-900/40 to-orange-800/40 border-2 border-orange-700 text-orange-300 py-1.5 px-3 rounded-xl inline-flex items-center gap-2 shadow-lg text-sm">
                            <span>⚡</span>
                            <span className="font-bold">กินหมากต่อได้!</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Right panel */}
            <div className="w-[35%] bg-[#262421] border-l border-[#3d3935] p-4">
                <GameStatus board={board} history={history} resetGame={resetGame} />
            </div>
        </>
    );
};

export default GamePage;