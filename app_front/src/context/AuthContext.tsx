"use client";

import React, { createContext, useState, useEffect } from "react";
import { User } from "@/types";
import { getUser, saveUser, clearAuth, getToken, saveToken } from "@/lib/auth";
import { authApi } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ redirect: string }>;
  register: (data: any) => Promise<{ redirect: string }>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = getUser();
    const token = getToken();
    if (storedUser && token) {
      setUser(storedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    const { access_token, user, redirect } = response.data;
    saveToken(access_token);
    saveUser(user);
    setUser(user);
    return { redirect };
  };

  const register = async (data: any) => {
    const response = await authApi.register(data);
    const { redirect, user, access_token } = response.data;
    if (access_token) {
      saveToken(access_token);
    }
    if (user) {
      saveUser(user);
      setUser(user);
    }
    return { redirect: redirect || "/login" };
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}