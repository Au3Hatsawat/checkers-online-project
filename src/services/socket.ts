import { io, Socket } from "socket.io-client";

const SERVER_URL = `${import.meta.env.VITE_BASE_URL}`;

export const socket: Socket = io(SERVER_URL, { autoConnect: false });

export const connectSocket = () => socket.connect();
export const disconnectSocket = () => socket.disconnect();
