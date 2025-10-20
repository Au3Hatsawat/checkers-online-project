import type { User } from "../types/user";
import { api } from "./api";

export const fetchAllUser = async (): Promise<User[]> => {
  const res = await api.get("/users");
  return res.data;
};