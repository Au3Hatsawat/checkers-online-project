import type { Game } from "./game";

export type Player = 'red' | 'black';

export interface User {
  id: number;
  username: string;
  email: string;
  rating: number;
  socketId?: string | null;
  createdAt: string;
  gamesAsBlack: Game[],
  gamesAsRed: Game[],
}

export interface AuthUser extends User {
  token: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}