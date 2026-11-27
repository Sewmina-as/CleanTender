"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "buyer" | "vendor" | "auditor" | "admin";

export type User = {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  organization: string | null;
  wallet_address: string | null;
  created_at: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    role: UserRole;
    organization?: string;
    wallet_address?: string;
  }) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("cleantender_token");
    if (!savedToken) { setIsLoading(false); return; }
    let active = true;
    fetch(`${API_URL}/auth/me`, {headers:{Authorization:`Bearer ${savedToken}`},cache:"no-store"})
      .then(async res => { if (!res.ok) throw new Error("Session unavailable"); return res.json() as Promise<User>; })
      .then(u => { if(active){setUser(u);setToken(savedToken);localStorage.setItem("cleantender_user",JSON.stringify(u));} })
      .catch(() => { if(active){localStorage.removeItem("cleantender_token");localStorage.removeItem("cleantender_user");} })
      .finally(() => {if(active)setIsLoading(false);});
    return () => {active=false;};
  }, []);

  async function login(email: string, password: string): Promise<User> {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? "Invalid email or password");
    }

    const data = await res.json();
    setToken(data.access_token);
    setUser(data.user);
    localStorage.setItem("cleantender_token", data.access_token);
    localStorage.setItem("cleantender_user", JSON.stringify(data.user));
    return data.user;
  }

  async function register(regData: {
    email: string;
    password: string;
    full_name: string;
    role: UserRole;
    organization?: string;
    wallet_address?: string;
  }): Promise<User> {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: regData.email,
        password: regData.password,
        full_name: regData.full_name,
        role: regData.role,
        organization: regData.organization,
        wallet_address: regData.wallet_address,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? "Registration failed");
    }

    const data = await res.json();
    setToken(data.access_token);
    setUser(data.user);
    localStorage.setItem("cleantender_token", data.access_token);
    localStorage.setItem("cleantender_user", JSON.stringify(data.user));
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("cleantender_token");
    localStorage.removeItem("cleantender_user");
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
