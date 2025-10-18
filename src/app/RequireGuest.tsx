import { Navigate } from "react-router-dom";
import type { JSX } from "react";
import { useAuth } from "../contexts/useAuth";

interface RequireGuestProps {
  children: JSX.Element;
}

export const RequireGuest = ({ children }: RequireGuestProps) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>; // รอโหลด user จาก context

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};
