import type {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "../types/auth";
import { http } from "./http-client";

export const authService = {
  login: (dto: LoginRequest) =>
    http<AuthResponse>("/auth/login", {
      method: "POST",
      body: dto,
      skipAuth: true,
    }),

  register: (dto: RegisterRequest) =>
    http<AuthResponse>("/auth/register", {
      method: "POST",
      body: dto,
      skipAuth: true,
    }),

  getCurrentUser: () =>
    http<AuthUser>("/users/me"),
};