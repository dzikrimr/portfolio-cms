"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { login } from "./actions";

const initialState = { error: "" };

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F7F4] text-[#0A0A0B] px-5">
      <div className="w-full max-w-[400px] bg-white border border-black/8 rounded-[32px] p-8 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col items-center text-center mb-8">
          <BrandLogo size={46} surfaceColor="#FFFFFF" className="text-[#0A0A0B] mb-3.5" />
          <h1
            style={{ fontFamily: "var(--font-display)" }}
            className="text-[32px] leading-tight text-[#0A0A0B]"
          >
            Studio
          </h1>
          <p className="text-[13.5px] text-[#71717A] mt-1">
            Sign in to manage your portfolio
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-[13px] font-bold text-[#3F3F46]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@domain.com"
              className="w-full rounded-2xl bg-[#F4F4F0] border border-black/8 px-4 py-3 text-[14px] text-[#0A0A0B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0A0A0B] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-[13px] font-bold text-[#3F3F46]">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-2xl bg-[#F4F4F0] border border-black/8 pl-4 pr-11 py-3 text-[14px] text-[#0A0A0B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0A0A0B] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0B] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {state?.error && (
            <div className="px-4 py-2.5 rounded-2xl bg-red-50 border border-red-200 text-[13px] text-red-700">
              {state.error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-12 rounded-full bg-[#0A0A0B] text-white text-[14px] font-bold hover:opacity-88 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
