/*
 * From Uiverse.io by shadyeljokers - https://uiverse.io/shadyeljokers/ugly-horse-50
 * MIT License, Copyright (c) shadyeljokers (شدشد)
 */

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
} from "react-icons/fi";

import offsetBg from "@/assets/images/services/offset-printing.jpg";

const Logo = "/logo/A2V  Groups Logo.png";
const RING_BARS = Array.from({ length: 50 }, (_, i) => i);

export default function LoginPage() {
  const { login, verifyOtp, resendOtp, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || (isAdmin ? "/admin" : "/");

  const [step, setStep] = useState("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [tempToken, setTempToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const reason = sessionStorage.getItem("a2v_logout_reason");
    if (reason) {
      setError(reason);
      sessionStorage.removeItem("a2v_logout_reason");
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    if (!username.trim() || !password.trim()) {
      setError("Enter both username and password.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await login(username, password);

      if (res && res.requireOtp) {
        setTempToken(res.tempToken);
        setMaskedEmail(res.email);
        setStep("otp");
        setInfoMsg(res.message || `Code sent to ${res.email}.`);
        setResendCooldown(res.cooldownSeconds || 60);
      } else {
        const target =
          location.state?.from?.pathname ||
          (res?.role === "admin" ? "/admin" : "/");
        navigate(target, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Invalid username or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError("Enter the 6-digit code.");
      return;
    }

    try {
      setIsSubmitting(true);
      const user = await verifyOtp(tempToken, cleanOtp);
      const target =
        location.state?.from?.pathname ||
        (user?.role === "admin" ? "/admin" : "/");
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid or expired code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSubmitting || isResending) return;
    setError("");
    setInfoMsg("");

    try {
      setIsResending(true);
      const res = await resendOtp(tempToken);
      setInfoMsg(res?.message || "A new code has been sent.");
      setResendCooldown(res?.cooldownSeconds || 60);
    } catch (err) {
      setError(err.message || "Could not resend code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-[#1f293a] overflow-hidden">
      {/* Visible full-page printing press background with light blur (no blue tint) */}
      <img
        src={offsetBg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center scale-105 blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/25"
      />

      {/* Expanded glossy glass circle halo around the rotating ring */}
      <div className="relative z-10 w-[430px] h-[430px] sm:w-[660px] sm:h-[660px] flex items-center justify-center rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/25 shadow-[0_30px_90px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)] overflow-hidden">
        {/* Soft glossy highlight arc across the expanded glass circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 -right-16 h-[55%] rounded-full bg-gradient-to-b from-white/20 via-white/6 to-transparent blur-[3px] -rotate-12"
        />

      {/* Circular animated blinking-ring container with glossy glass effect */}
      <div className="relative z-10 w-[370px] h-[370px] sm:w-[560px] sm:h-[560px] flex items-center justify-center rounded-full overflow-hidden bg-white/[0.05] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
        {/* Inner glossy dark glass circle backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-[38px] sm:inset-[62px] rounded-full bg-gradient-to-b from-[#243247]/80 via-[#1f293a]/85 to-[#141c29]/92 backdrop-blur-xl border border-white/15 shadow-[inset_0_2px_18px_rgba(255,255,255,0.12)] overflow-hidden"
        >
          {/* Subtle top glossy highlight arc */}
          <div className="absolute -top-12 -left-10 -right-10 h-1/2 rounded-full bg-gradient-to-b from-white/18 via-white/5 to-transparent blur-[2px] -rotate-12" />
        </div>

        {/* 50 rotating ring bars (clean gap inside outer border and outside inner circle) */}
        <div className="hidden sm:block absolute inset-0 pointer-events-none" aria-hidden="true">
          {RING_BARS.map((i) => (
            <span
              key={i}
              className="absolute left-3 top-1/2 -mt-[4px] w-10 h-2 rounded-full bg-[#2c4766]"
              style={{
                transformOrigin: "268px",
                transform: `rotate(calc(${i} * (360deg / 50)))`,
                animation: "a2vLoginRingBlink 3s linear infinite",
                animationDelay: `calc(${i} * (3s / 50))`,
              }}
            />
          ))}
        </div>

        {/* Mobile ring bars */}
        <div className="sm:hidden absolute inset-0 pointer-events-none" aria-hidden="true">
          {RING_BARS.map((i) => (
            <span
              key={i}
              className="absolute left-2 top-1/2 -mt-[2px] w-6 h-1 rounded-full bg-[#2c4766]"
              style={{
                transformOrigin: "177px",
                transform: `rotate(calc(${i} * (360deg / 50)))`,
                animation: "a2vLoginRingBlink 3s linear infinite",
                animationDelay: `calc(${i} * (3s / 50))`,
              }}
            />
          ))}
        </div>

        {/* Login Form */}
        <div className="relative z-10 w-[82%] max-w-[340px] px-4 sm:px-6 py-5 rounded-2xl">
          <div className="flex flex-col items-center mb-3">
            <img
              src={Logo}
              alt="A2V Prints"
              className="w-35 object-contain mb-1"
            />
            <h1 className="text-4xl font-bold text-[#f97316] text-center leading-tight">
              {step === "otp" ? "Verify OTP" : ""}
            </h1>
            {step === "otp" && (
              <p className="text-[11px] text-slate-300 text-center mt-1">
                Code sent to {maskedEmail || "admin email"}
              </p>
            )}
          </div>

          {error && (
            <div className="mb-3 flex items-start gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-[11px] text-rose-200">
              <FiAlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          
          {step === "credentials" && (
            <form onSubmit={handleCredentialsSubmit} className="w-full space-y-4">
              {/* Username floating input */}
              <div className="relative">
                <input
                  id="a2v-login-username"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder=" "
                  className="peer w-full h-11 bg-transparent border-2 border-[#2c4766] focus:border-[#f97316] outline-none rounded-full text-sm text-white px-4 transition-colors duration-300"
                />
                <label
                  htmlFor="a2v-login-username"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/80 pointer-events-none transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:bg-[#1f293a] peer-focus:px-1.5 peer-focus:text-[#f97316] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-[#1f293a] peer-[:not(:placeholder-shown)]:px-1.5 peer-[:not(:placeholder-shown)]:text-[#f97316]"
                >
                  Username
                </label>
              </div>

              {/* Password floating input */}
              <div className="relative">
                <input
                  id="a2v-login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=" "
                  className="peer w-full h-11 bg-transparent border-2 border-[#2c4766] focus:border-[#f97316] outline-none rounded-full text-sm text-white pl-4 pr-10 transition-colors duration-300"
                />
                <label
                  htmlFor="a2v-login-password"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/80 pointer-events-none transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:bg-[#1f293a] peer-focus:px-1.5 peer-focus:text-[#f97316] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-[#1f293a] peer-[:not(:placeholder-shown)]:px-1.5 peer-[:not(:placeholder-shown)]:text-[#f97316]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-[#f97316] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <FiEyeOff className="w-4 h-4" />
                  ) : (
                    <FiEye className="w-4 h-4" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Sending OTP..." : "Login"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleOtpSubmit} className="w-full space-y-4">
              <div className="relative">
                <input
                  id="a2v-login-otp"
                  type="text"
                  required
                  autoFocus
                  maxLength={10}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))
                  }
                  placeholder=" "
                  className="peer w-full h-11 bg-transparent border-2 border-[#2c4766] focus:border-[#f97316] outline-none rounded-full text-center font-mono text-lg tracking-[0.25em] text-white px-4 transition-colors duration-300"
                />
                <label
                  htmlFor="a2v-login-otp"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/80 pointer-events-none transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:bg-[#1f293a] peer-focus:px-1.5 peer-focus:text-[#f97316] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-[#1f293a] peer-[:not(:placeholder-shown)]:px-1.5 peer-[:not(:placeholder-shown)]:text-[#f97316]"
                >
                  OTP Code
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !otp.trim()}
                className="w-full h-11 rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Verifying..." : "Verify & Sign In"}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep("credentials");
                    setOtp("");
                    setError("");
                    setInfoMsg("");
                  }}
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                >
                  <FiArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting || isResending}
                  onClick={handleResendOtp}
                  className={
                    resendCooldown > 0 || isResending
                      ? "text-slate-400 cursor-not-allowed font-medium"
                      : "text-[#f97316] hover:underline font-semibold cursor-pointer"
                  }
                >
                  {isResending
                    ? "Sending..."
                    : resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Resend OTP"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
