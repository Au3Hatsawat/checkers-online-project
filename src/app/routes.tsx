import { createBrowserRouter } from "react-router-dom";
import HomePage from "../features/home/page/HomePage";
import LoginPage from "../features/login/page/LoginPage";
import RegisterPage from "../features/register/page/RegisterPage";
import AppLayout from "./AppLayout";
import { RequireGuest } from "./RequireGuest";
import LobbyPage from "../features/game/page/LobbyPage";
import GamePage from "../features/game/page/GamePage";
import ProfilePage from "../features/profile/page/ProfilePage";
import LeaderBoardPage from "../features/leaderboard/page/LeaderBoardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "play", element: <LobbyPage /> },
      { path: "play/:roomId", element: <GamePage /> },
      {
        path: "login",
        element: (
          <RequireGuest>
            <LoginPage />
          </RequireGuest>
        )
      },
      {
        path: "register",
        element: (
          <RequireGuest>
            <RegisterPage />
          </RequireGuest>
        )
      },
      {
        path: "profile",
        element: (
            <ProfilePage />
        )
      },
      {
        path: "leaderboard",
        element: (
            <LeaderBoardPage />
        )
      },
      { path: "*", element: <div>404 Not Found</div> },
    ],
  },
]);
