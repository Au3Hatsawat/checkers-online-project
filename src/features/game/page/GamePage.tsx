import { Home, Trophy, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Board, Direction, Game, GameHistory, Move, Position } from "../../../types/game";
import type { Player } from "../../../types/user";
import GameStatus from "../components/GameStatus";
import { socket } from "../../../services/socket";
import { useAuth } from "../../../contexts/useAuth";
import { useNavigate, useParams } from "react-router-dom";
import CheckersBoard from "../components/CheckersBoard";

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
    const [game, setGame] = useState<Game>();
    const navigate = useNavigate();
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
        };

        const handleSetCurrentPlayer = (player: Player) => {
            setCurrentPlayer(player);
        };

        const handleSetGame = (game: Game) => {
            setGame(game);
        }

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
                if (redCount === 0) {
                    setWinner("black");
                }
                else if (blackCount === 0) {
                    setWinner("red");
                }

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

            // ถ้ายังกินต่อได้ ไม่เพิ่ม turn และไม่ clear selection
            if (hasMoreCaptures) {
                // ยังไม่เปลี่ยนตา - รอให้ฝั่งนั้นกินต่อ
                console.log("Opponent can capture more - waiting...");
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
            console.log("Player changed to:", nextPlayer);
            setCurrentPlayer(nextPlayer);
        };

        const handleGameOver = ({ winnerColor, newRatings }: { winnerColor: Player; newRatings: { red: number; black: number } }) => {
            console.log(newRatings);
            setWinner(winnerColor);
        }

        // ลงทะเบียน listeners
        socket.on("gameFinished", handleGameOver);
        socket.on("setPlayerSide", handleSetPlayerSide);
        socket.on("setCurrentPlayer", handleSetCurrentPlayer); // รับ currentPlayer จาก server
        socket.on("opponentMove", handleOpponentMove);
        socket.on("changePlayer", handleChangePlayer);
        socket.on("setGame", handleSetGame);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("setPlayerSide", handleSetPlayerSide);
            socket.off("setCurrentPlayer", handleSetCurrentPlayer);
            socket.off("opponentMove", handleOpponentMove);
            socket.off("changePlayer", handleChangePlayer);
            socket.off("setGame", handleSetGame);
            socket.off("gameFinished", handleGameOver);
            socket.disconnect();
            socketConnectedRef.current = false;
        };
    }, [roomId, user?.id]);

    const handleCellClick = (row: number, col: number): void => {
        if (!myPlayer || winner || currentPlayer !== myPlayer) return;

        const piece = board[row][col];

        // คลิกเลือกหมากของตัวเอง
        if (piece && piece.player === currentPlayer && !mustCapture) {
            const moves = getValidMoves(board, row, col, currentPlayer);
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

    useEffect(() => {
        if (roomId && winner) {
            socket.emit("gameOver", roomId, winner);
        }
    }, [winner, roomId]);

    const handleBackToLobby = () => {
        navigate("/play");
    };

    const onSurrender = () => {
        const newWinner = myPlayer === "black" ? "red" : "black";
        socket.emit("gameOver", roomId, newWinner);
    };


    return (
        <div className="flex flex-1 bg-[#1a1816] text-white relative overflow-hidden">

            {/* Sophisticated Background */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Radial gradients */}
                <div className="absolute top-0 left-1/4 w-[1000px] h-[1000px] bg-gradient-radial from-[#769656]/10 via-transparent to-transparent blur-3xl"></div>
                <div className="absolute bottom-0 right-1/4 w-[1200px] h-[1200px] bg-gradient-radial from-[#81b64c]/8 via-transparent to-transparent blur-3xl"></div>

                {/* Subtle grid */}
                <div className="absolute inset-0 opacity-[0.02]"
                    style={{
                        backgroundImage: 'linear-gradient(#769656 1px, transparent 1px), linear-gradient(90deg, #769656 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }}>
                </div>
            </div>

            <style>{`
            @keyframes slideUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes scaleIn {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
            @keyframes glow {
                0%, 100% { box-shadow: 0 0 20px rgba(129, 182, 76, 0.3); }
                50% { box-shadow: 0 0 30px rgba(129, 182, 76, 0.5); }
            }
        `}</style>

            {/* Left Section - Game Board */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10">

                {/* Top Player - Minimalist Card */}
                <div className="w-full max-w-[680px] mb-6">
                    <div className="bg-[#262421]/80 backdrop-blur-xl border border-[#3d3935]/50 rounded-2xl p-4 hover:border-[#769656]/30 transition-all duration-300"
                        style={{ animation: 'slideUp 0.4s ease-out' }}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                {/* Avatar with glow */}
                                <div className="relative">
                                    {currentPlayer === "red" && (
                                        <div className="absolute inset-0 rounded-xl bg-[#81b64c] blur-md opacity-50 animate-pulse"></div>
                                    )}
                                    <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center ${currentPlayer === "red"
                                            ? 'bg-gradient-to-br from-red-500 to-red-700 shadow-lg shadow-red-500/30'
                                            : 'bg-gradient-to-br from-red-600/60 to-red-800/60'
                                        }`}>
                                        <User className="w-6 h-6 text-white" />
                                    </div>
                                </div>

                                <div className="flex flex-col">
                                    <span className="text-white font-semibold text-base">{game?.playerRed?.username || "Player 1"}</span>
                                    <span className="text-gray-500 text-xs">Rating {game?.playerRed?.rating || 1000}</span>
                                </div>
                            </div>

                            {/* Piece Count - Large and Bold */}
                            <div className="flex flex-col items-end">
                                <div className="text-5xl font-black text-red-400 leading-none">
                                    {board.flat().filter((p) => p && p.player === "red").length}
                                </div>
                                <span className="text-gray-600 text-xs mt-1 uppercase tracking-widest">pieces</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Board - Clean & Elevated */}
                <div className="relative" style={{ animation: 'scaleIn 0.5s ease-out 0.1s backwards' }}>
                    {/* Subtle glow underneath */}
                    <div className="absolute -inset-6 bg-gradient-to-b from-[#769656]/5 via-[#81b64c]/10 to-[#769656]/5 blur-2xl opacity-60"></div>

                    <div className="relative">
                        <CheckersBoard
                            board={board}
                            handleCellClick={handleCellClick}
                            selectedPiece={selectedPiece}
                            validMoves={validMoves}
                        />
                    </div>
                </div>

                {/* Bottom Player - Minimalist Card */}
                <div className="w-full max-w-[680px] mt-6">
                    <div className="bg-[#262421]/80 backdrop-blur-xl border border-[#3d3935]/50 rounded-2xl p-4 hover:border-[#769656]/30 transition-all duration-300"
                        style={{ animation: 'slideUp 0.4s ease-out 0.2s backwards' }}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                {/* Avatar with glow */}
                                <div className="relative">
                                    {currentPlayer === "black" && (
                                        <div className="absolute inset-0 rounded-xl bg-[#81b64c] blur-md opacity-50 animate-pulse"></div>
                                    )}
                                    <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center ${currentPlayer === "black"
                                            ? 'bg-gradient-to-br from-gray-600 to-gray-900 shadow-lg shadow-gray-700/30'
                                            : 'bg-gradient-to-br from-gray-700/60 to-gray-900/60'
                                        }`}>
                                        <User className="w-6 h-6 text-white" />
                                    </div>
                                </div>

                                <div className="flex flex-col">
                                    <span className="text-white font-semibold text-base">{game?.playerBlack?.username || "Player 2"}</span>
                                    <span className="text-gray-500 text-xs">Rating {game?.playerBlack?.rating || 1000}</span>
                                </div>
                            </div>

                            {/* Piece Count - Large and Bold */}
                            <div className="flex flex-col items-end">
                                <div className="text-5xl font-black text-gray-400 leading-none">
                                    {board.flat().filter((p) => p && p.player === "black").length}
                                </div>
                                <span className="text-gray-600 text-xs mt-1 uppercase tracking-widest">pieces</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Section - Sidebar */}
            <div className="w-[380px] bg-[#262421]/50 backdrop-blur-xl border-l border-[#3d3935]/30 p-6 relative z-10 flex flex-col">
                <GameStatus board={board} history={history} game={game} onSurrender={onSurrender} />
            </div>

            {/* Premium Game Over Modal */}
            {winner && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-lg flex items-center justify-center z-50"
                    style={{ animation: 'scaleIn 0.3s ease-out' }}>
                    <div className="relative bg-gradient-to-b from-[#262421] to-[#1a1816] rounded-3xl w-[480px] overflow-hidden border border-[#3d3935]/50 shadow-2xl">

                        {/* Glow effect at top */}
                        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#769656]/20 to-transparent"></div>

                        {/* Trophy Icon - Floating */}
                        <div className="relative pt-12 pb-8 flex justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-[#769656] blur-3xl opacity-40 animate-pulse"></div>
                                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#769656] to-[#81b64c] flex items-center justify-center shadow-2xl">
                                    <Trophy className="w-12 h-12 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="px-10 pb-10 text-center space-y-6 relative">
                            <div>
                                <h2 className="text-4xl font-black text-white mb-2">
                                    {winner === myPlayer ? "Victory!" : "Defeat"}
                                </h2>
                                <p className="text-gray-400 text-sm">
                                    {winner === "red"
                                        ? game?.playerRed?.username || "Red"
                                        : game?.playerBlack?.username || "Black"} wins the match
                                </p>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-4 pt-4 pb-6">
                                <div className="bg-[#1a1816] rounded-xl p-4 border border-[#3d3935]/30">
                                    <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Moves</div>
                                    <div className="text-3xl font-black text-white">{history.length}</div>
                                </div>
                                <div className="bg-[#1a1816] rounded-xl p-4 border border-[#3d3935]/30">
                                    <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Turns</div>
                                    <div className="text-3xl font-black text-white">{Math.ceil(turn / 2)}</div>
                                </div>
                            </div>

                            {/* Button */}
                            <button
                                onClick={() => handleBackToLobby()}
                                className="group w-full bg-gradient-to-r from-[#769656] to-[#81b64c] hover:from-[#81b64c] hover:to-[#a3d977] text-white font-bold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-[#769656]/20 hover:shadow-[#81b64c]/30 hover:scale-[1.02]"
                            >
                                <span className="flex items-center justify-center gap-2">
                                    <Home className="w-5 h-5" />
                                    Return to Lobby
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GamePage;