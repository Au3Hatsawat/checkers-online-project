import type { Player, User } from "./user";

export type Piece = {
    player: Player;
    isKing: boolean;
};

export type Board = (Piece | null)[][];

export type Position = {
    row: number;
    col: number;
};

export type Move = {
    row: number;
    col: number;
    capture?: Position;
};

export type MoveRecord = {
    turn: number;
    player: Player;
    move: Move;
    timestamp: number;
};

export type GameHistory = MoveRecord[];

export type Direction = [number, number];

export interface MoveWithFrom extends Move {
    from: Position;
}


export type Game = {
  id: number;
  roomId: string;
  playerRedId?: number | null;
  playerRed?: User | null;
  playerBlackId?: number | null;
  playerBlack?: User | null;
  status: string; // "waiting" | "playing" | "finished" ? (ขึ้นอยู่กับ logic)
  moves?: Move; // Json type ใน Prisma จะเป็น any หรือสามารถกำหนด structure ของ moves ได้
  currentPlayer: string; // "red" | "black"
  winnerColor: string;
  createdAt: Date;
};