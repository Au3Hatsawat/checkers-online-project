import { Crown, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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

    const currentPlayerRef = useRef(currentPlayer);
    const turnRef = useRef(turn);
    const socketConnectedRef = useRef(false);

    useEffect(() => {
        currentPlayerRef.current = currentPlayer;
        turnRef.current = turn;
    }, [currentPlayer, turn]);

    // กระดานเริ่มต้น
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

    const getValidMoves = useCallback((
        customBoard: Board,
        row: number,
        col: number,
        player: Player,
        checkCaptureOnly: boolean = false
    ): Move[] => {
        const piece = customBoard[row][col];
        if (!piece || piece.player !== player) return [];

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

        // ตรวจการกินหมาก
        for (const [dr, dc] of directions) {
            const midRow = row + dr;
            const midCol = col + dc;
            const newRow = row + dr + (dr > 0 ? 1 : -1);
            const newCol = col + dc + (dc > 0 ? 1 : -1);

            if (
                newRow >= 0 && newRow < 8 &&
                newCol >= 0 && newCol < 8
            ) {
                const middlePiece = customBoard[midRow]?.[midCol];
                const targetCell = customBoard[newRow]?.[newCol];
                if (middlePiece && middlePiece.player !== piece.player && !targetCell) {
                    moves.push({
                        row: newRow,
                        col: newCol,
                        capture: { row: midRow, col: midCol },
                    });
                }
            }
        }

        // ถ้ามีการกินแล้ว ไม่ต้องเดินปกติ
        if (checkCaptureOnly || moves.length > 0) return moves;

        // เดินปกติ
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (
                newRow >= 0 && newRow < 8 &&
                newCol >= 0 && newCol < 8 &&
                !customBoard[newRow][newCol]
            ) {
                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    }, []);

    const applyMove = useCallback(
        (
            move: Move & { from: Position },
            customBoard: Board,
            switchTurn: boolean = true
        ) => {
            const { from, row, col, capture } = move;
            const current = currentPlayerRef.current;
            const newBoard: Board = customBoard.map((r) => [...r]);
            const movingPiece = newBoard[from.row][from.col];
            if (!movingPiece) return;

            // ย้ายหมาก
            newBoard[row][col] = movingPiece;
            newBoard[from.row][from.col] = null;

            // ลบตัวที่ถูกกิน
            if (capture) newBoard[capture.row][capture.col] = null;

            // promote เป็น king
            if (
                (movingPiece.player === "red" && row === 7) ||
                (movingPiece.player === "black" && row === 0)
            ) {
                newBoard[row][col]!.isKing = true;
            }

            setBoard(newBoard);

            // บันทึกประวัติ
            setHistory((prev) => [
                ...prev,
                {
                    move,
                    player: current,
                    turn: Math.ceil(turnRef.current / 2),
                    timestamp: Date.now(),
                },
            ]);

            // ถ้ามีการกิน ให้ตรวจว่ามีต่อหรือไม่
            if (capture) {
                const nextCaptures = getValidMoves(newBoard, row, col, current, true).filter(
                    (m) => m.capture
                );

                if (nextCaptures.length > 0) {
                    // ยังกินต่อได้ - ไม่เปลี่ยนตา
                    setSelectedPiece({ row, col });
                    setValidMoves(nextCaptures);
                    setMustCapture({ row, col });

                    // ส่งสัญญาณว่ายังกินต่อได้ (ไม่เปลี่ยนตา)
                    if (switchTurn && roomId) {
                        socket.emit("makeMove", roomId, move, true); // hasMoreCaptures = true
                    }
                    return; // ยังไม่จบตา
                }
            }

            // จบตา - ไม่มีการกินต่อแล้ว
            setTurn((prev) => prev + 1);
            setMustCapture(null);
            setSelectedPiece(null);
            setValidMoves([]);
            setCurrentPlayer(prev => prev === "red" ? "black" : "red");

            // 🏁 ตรวจผู้ชนะ
            const redCount = newBoard.flat().filter((p) => p && p.player === "red").length;
            const blackCount = newBoard.flat().filter((p) => p && p.player === "black").length;
            if (redCount === 0) {
                setWinner("black");
            } else if (blackCount === 0) {
                setWinner("red");
            }
            // ไม่ต้อง setCurrentPlayer ที่นี่ - ให้ Server จัดการผ่าน changePlayer event

            // ส่ง socket ไปบอก server และ opponent
            if (switchTurn && roomId) {
                socket.emit("makeMove", roomId, move, false); // hasMoreCaptures = false
                socket.emit("endTurn", roomId); // เปลี่ยนตาจริงๆ
            }
        },
        [roomId, getValidMoves]
    );

    // WebSocket Effect
    useEffect(() => {
        if (!roomId) return;
        if (socketConnectedRef.current) return;

        if (!socket.connected) {
            socket.connect();
        }
        socketConnectedRef.current = true;
        socket.emit("joinRoom", roomId, user?.id);

        const handleConnect = () => console.log("✅ Connected:", socket.id);
        const handleDisconnect = () => {
            console.log("❌ Disconnected");
            socketConnectedRef.current = false;
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);

        const handleSetPlayerSide = (side: Player) => {
            setMyPlayer(side);
            console.log("🧩 Your side:", side);
        };

        const handleSetCurrentPlayer = (player: Player) => {
            setCurrentPlayer(player);
            console.log("🎯 Current player set to:", player);
        };

        const handleOpponentMove = ({
            move,
            senderId,
            hasMoreCaptures
        }: {
            move: Move & { from: Position };
            senderId: string;
            hasMoreCaptures?: boolean;
        }) => {
            if (senderId === socket.id) return;

            console.log("📥 Received opponent move:", move, "HasMoreCaptures:", hasMoreCaptures);

            setBoard((currentBoard) => {
                const newBoard: Board = currentBoard.map((r) => [...r]);
                const movingPiece = newBoard[move.from.row][move.from.col];
                if (!movingPiece) return currentBoard;

                newBoard[move.row][move.col] = movingPiece;
                newBoard[move.from.row][move.from.col] = null;

                if (move.capture) newBoard[move.capture.row][move.capture.col] = null;

                if (
                    (movingPiece.player === "red" && move.row === 7) ||
                    (movingPiece.player === "black" && move.row === 0)
                ) {
                    newBoard[move.row][move.col]!.isKing = true;
                }

                // ตรวจผู้ชนะ
                const redCount = newBoard.flat().filter((p) => p && p.player === "red").length;
                const blackCount = newBoard.flat().filter((p) => p && p.player === "black").length;
                if (redCount === 0) setWinner("black");
                else if (blackCount === 0) setWinner("red");

                return newBoard;
            });

            setHistory((prev) => [
                ...prev,
                {
                    move,
                    player: currentPlayerRef.current,
                    turn: Math.ceil(turnRef.current / 2),
                    timestamp: Date.now(),
                },
            ]);

            // ✅ ถ้ายังกินต่อได้ ไม่เพิ่ม turn และไม่ clear selection
            if (hasMoreCaptures) {
                // ยังไม่เปลี่ยนตา - รอให้ฝั่งนั้นกินต่อ
                console.log("⚡ Opponent can capture more - waiting...");
            } else {
                // จบตาแล้ว
                setTurn((prev) => prev + 1);
                setMustCapture(null);
                setSelectedPiece(null);
                setValidMoves([]);
            }
        };

        const handleChangePlayer = ({ nextPlayer, senderId }: { nextPlayer: Player; senderId: string }) => {
            if (senderId === socket.id) return;
            console.log("🔄 Player changed to:", nextPlayer);
            setCurrentPlayer(nextPlayer);
        };

        // ลงทะเบียน listeners
        socket.on("setPlayerSide", handleSetPlayerSide);
        socket.on("setCurrentPlayer", handleSetCurrentPlayer); // ✅ รับ currentPlayer จาก server
        socket.on("opponentMove", handleOpponentMove);
        socket.on("changePlayer", handleChangePlayer);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("setPlayerSide", handleSetPlayerSide);
            socket.off("setCurrentPlayer", handleSetCurrentPlayer);
            socket.off("opponentMove", handleOpponentMove);
            socket.off("changePlayer", handleChangePlayer);
            socket.disconnect();
            socketConnectedRef.current = false;
        };
    }, [roomId, user?.id]);

    const handleCellClick = (row: number, col: number): void => {
        if (!myPlayer || winner || currentPlayer !== myPlayer) return;

        const piece = board[row][col];

        // ✅ คลิกเลือกหมากของตัวเอง
        if (piece && piece.player === currentPlayer && !mustCapture) {
            const moves = getValidMoves(board, row, col, currentPlayer);
            const hasCapture = moves.some((m) => m.capture);
            const mustCaptureNow = checkForCaptures(currentPlayer);
            if (mustCaptureNow && !hasCapture) return;

            setSelectedPiece({ row, col });
            setValidMoves(moves);
        }

        // ✅ คลิกช่องปลายทาง
        else if (selectedPiece) {
            const move = validMoves.find((m) => m.row === row && m.col === col);
            if (move && roomId) {
                const moveWithFrom = { ...move, from: selectedPiece };
                applyMove(moveWithFrom, board, true);
            } else {
                setSelectedPiece(null);
                setValidMoves([]);
            }
        }
    };

    const checkForCaptures = (player: Player) => {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece && piece.player === player && getValidMoves(board, r, c, player, true).length > 0)
                    return true;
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