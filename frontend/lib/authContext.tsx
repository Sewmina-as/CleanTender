"use client";
import React, { createContext, useContext, useEffect, useState, useRef } from "react";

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

  // Session data is tab-scoped; private bid receipts remain separately keyed by vendor ID.
  const generation=useRef(0);
  useEffect(() => {
    for(const key of ["cleantender_token","cleantender_user","cleantender_wallet"]) localStorage.removeItem(key);
    const savedToken = sessionStorage.getItem("cleantender_token");
    if (!savedToken) { sessionStorage.removeItem("cleantender_user");sessionStorage.removeItem("cleantender_wallet");setIsLoading(false); return; }
    let active = true;const version=generation.current;
    fetch(`${API_URL}/auth/me`, {headers:{Authorization:`Bearer ${savedToken}`},cache:"no-store"})
      .then(async res => { if (!res.ok) throw new Error("Session unavailable"); return res.json() as Promise<User>; })
      .then(u => { if(active&&version===generation.current){setUser(u);setToken(savedToken);sessionStorage.setItem("cleantender_user",JSON.stringify(u));} })
      .catch(() => { if(active&&version===generation.current){sessionStorage.removeItem("cleantender_token");sessionStorage.removeItem("cleantender_user");sessionStorage.removeItem("cleantender_wallet");} })
      .finally(() => {if(active&&version===generation.current)setIsLoading(false);});
    return () => {active=false;};
  }, []);

  useEffect(()=>{const restored=(event:PageTransitionEvent)=>{if(event.persisted)window.location.reload();};window.addEventListener("pageshow",restored);return()=>window.removeEventListener("pageshow",restored);},[]);

  async function login(email: string, password: string): Promise<User> {
    const version=++generation.current;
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
    if(version!==generation.current)throw new Error("Session changed. Please try again.");
    setIsLoading(false);
    sessionStorage.removeItem("cleantender_wallet");
    setToken(data.access_token);
    setUser(data.user);
    sessionStorage.setItem("cleantender_token", data.access_token);
    sessionStorage.setItem("cleantender_user", JSON.stringify(data.user));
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
    const version=++generation.current;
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
    if(version!==generation.current)throw new Error("Session changed. Please try again.");
    setIsLoading(false);
    sessionStorage.removeItem("cleantender_wallet");
    setToken(data.access_token);
    setUser(data.user);
    sessionStorage.setItem("cleantender_token", data.access_token);
    sessionStorage.setItem("cleantender_user", JSON.stringify(data.user));
    return data.user;
  }

  function logout() {
    generation.current++;
    sessionStorage.removeItem("cleantender_wallet");
    setToken(null);
    setUser(null);
    sessionStorage.removeItem("cleantender_token");
    sessionStorage.removeItem("cleantender_user");
    // Discard the Next.js client cache and any in-flight private UI state.
    window.location.replace("/login");
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      <React.Fragment key={`${user?.id??"guest"}:${user?.role??"guest"}`}>{children}</React.Fragment>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
