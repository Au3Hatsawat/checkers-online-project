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
                            <div className="text-white font-bold text-sm">{game?.playerRed?.username}</div>
                            <div className="text-gray-400 text-xs">Rating: {game?.playerRed?.rating}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-gray-400 text-xs">หมาก</div>
                            <div className="text-xl font-bold text-red-500">
                                {board.flat().filter((p) => p && p.player === "red").length}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Board */}
                <CheckersBoard
                    board={board}
                    handleCellClick={handleCellClick}
                    selectedPiece={selectedPiece}
                    validMoves={validMoves}
                />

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
                            <div className="text-white font-bold text-sm">{game?.playerBlack?.username}</div>
                            <div className="text-gray-400 text-xs">Rating: {game?.playerBlack?.rating}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-gray-400 text-xs">หมาก</div>
                            <div className="text-xl font-bold text-gray-300">
                                {board.flat().filter((p) => p && p.player === "black").length}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right panel */}
            <div className="w-[35%] bg-[#262421] border-l border-[#3d3935] p-4">
                <GameStatus board={board} history={history} game={game} onSurrender={onSurrender} />
            </div>

            {/* Game Over Modal */}
            {winner && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300">
                    <div className="relative bg-gradient-to-br from-[#262421] to-[#1a1816] border border-[#3d3935] rounded-2xl shadow-2xl w-[400px] p-6 text-center animate-fadeIn">
                        {/* Trophy Badge */}
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                            <div className="w-20 h-20 bg-gradient-to-tr from-[#769656] to-[#81b64c] rounded-full flex items-center justify-center shadow-lg">
                                <Trophy className="w-10 h-10 text-white drop-shadow-md" />
                            </div>
                        </div>

                        <h2 className="text-white font-bold text-2xl mt-12">
                            🎉 {winner === myPlayer ? "คุณชนะ!" : "คุณแพ้!"}
                        </h2>
                        <p className="text-gray-400 mt-2 text-sm">
                            {winner === "red"
                                ? `${game?.playerRed?.username} เป็นผู้ชนะ`
                                : `${game?.playerBlack?.username} เป็นผู้ชนะ`}
                        </p>

                        <div className="flex justify-center gap-4 mt-6">
                            <button
                                onClick={() => handleBackToLobby()}
                                className="flex items-center gap-2 bg-gradient-to-br from-[#3d3935] to-[#262421] border border-[#4d4945] text-gray-300 hover:text-white hover:border-[#81b64c] hover:from-[#81b64c]/10 transition-all px-4 py-2 rounded-xl"
                            >
                                <Home className="w-4 h-4" />
                                กลับ Lobby
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default GamePage;