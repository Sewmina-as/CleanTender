import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

export default function config(phase) {
  const profile = process.env.CT_PROFILE;
  const base = profile === "test" || profile === "production" ? `.next-${profile}` : ".next";
  if (phase !== PHASE_DEVELOPMENT_SERVER) return { distDir: base };

  const bundler = process.env.TURBOPACK === "1" ? "turbo" : "webpack";
  return { distDir: `${base}-${bundler}-dev` };
}
