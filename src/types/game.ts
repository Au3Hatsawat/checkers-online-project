import type { Player } from "./user";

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