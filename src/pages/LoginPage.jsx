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

const Logo = "/logo/A2V  Groups Logo.png";

const SLIDES = [
  {
    title: "Offset & Bulk",
    text: "Visiting cards, files, envelopes, pamphlets, and letterheads with live vendor rates.",
  },
  {
    title: "Digital & Labels",
    text: "Fast 12×18 and 13×19 sheet pricing for custom stickers, labels, and cards.",
  },
  {
    title: "Bill Books & Flex",
    text: "Multi-ply bill books, flex boards, and standees ready to quote in seconds.",
  },
];

export default function LoginPage() {
  const { login, verifyOtp, resendOtp, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || (isAdmin ? "/admin" : "/");

  const [slideIdx, setSlideIdx] = useState(0);
  const [step, setStep] = useState("credentials");
  const [username, setUsername] = useState(() => {
    try {
      return localStorage.getItem("a2v_remember_username") || "";
    } catch {
      return "";
    }
  });
  const [rememberMe, setRememberMe] = useState(() => Boolean(username));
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
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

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
      if (rememberMe) {
        localStorage.setItem("a2v_remember_username", username.trim());
      } else {
        localStorage.removeItem("a2v_remember_username");
      }
    } catch {
      // ignore storage errors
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

  const activeSlide = SLIDES[slideIdx];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F5F5F7] p-4 sm:p-6">
      <div className="w-full max-w-[1200px] min-h-[670px] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* LEFT PANEL: Geometric green pattern + clean carousel */}
        <div className="relative bg-[#255D50] text-white flex flex-col items-center justify-center p-10 min-h-[260px] overflow-hidden select-none">
          {/* Subtle grid lines */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />

          {/* Geometric corner accents (top) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 460 140"
            className="pointer-events-none absolute top-0 left-0 w-full h-32"
            preserveAspectRatio="xMidYMin slice"
          >
            <circle cx="24" cy="24" r="34" fill="#14382f" />
            <path d="M52,0 A36,36 0 0 0 88,36 L88,0 Z" fill="#c97e57" />
            <rect
              x="76"
              y="42"
              width="12"
              height="12"
              fill="#f5efe6"
              transform="rotate(45 82 48)"
            />
            <rect x="240" y="0" width="54" height="38" fill="#f5efe6" />
            <path
              d="M300,38 A38,38 0 0 1 338,0 L300,0 Z"
              fill="#c97e57"
              transform="scale(-1,1) translate(-676,0)"
            />
            <circle cx="436" cy="48" r="24" fill="#14382f" />
            <circle cx="386" cy="60" r="8" fill="#f5efe6" />
            <path
              d="M412,110 A30,30 0 0 1 460,110 L460,80 L412,80 Z"
              fill="#f5efe6"
              opacity="0.92"
            />
          </svg>

          {/* Geometric corner accents (bottom) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 460 140"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-32"
            preserveAspectRatio="xMidYMax slice"
          >
            <path
              d="M0,140 L0,62 A46,46 0 0 1 92,62 L92,140 Z"
              fill="#14382f"
            />
            <circle cx="46" cy="62" r="18" fill="#255D50" />
            <rect x="64" y="88" width="56" height="34" fill="#c97e57" />
            <path d="M126,140 A54,54 0 0 1 234,140 Z" fill="#f5efe6" />
            <rect x="244" y="102" width="14" height="38" fill="#c97e57" />
            <rect x="266" y="102" width="14" height="38" fill="#14382f" />
            <rect x="288" y="102" width="14" height="38" fill="#14382f" />
            <rect x="310" y="102" width="14" height="38" fill="#f5efe6" />
            <rect
              x="394"
              y="108"
              width="12"
              height="12"
              fill="#c97e57"
              transform="rotate(45 400 114)"
            />
            <circle cx="446" cy="84" r="24" fill="#14382f" />
          </svg>

          {/* Center Slide Copy */}
          <div className="relative z-10 text-center max-w-sm space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {activeSlide.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-white/85">
              {activeSlide.text}
            </p>

            {/* 3 dash indicators */}
            <div className="flex items-center justify-center gap-2.5 pt-5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show ${s.title}`}
                  className={`h-1 w-8 transition-all cursor-pointer ${
                    idx === slideIdx
                      ? "bg-white"
                      : "bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Clean white sign-in form */}
        <div className="flex flex-col items-center justify-center bg-white px-8 py-12 sm:px-14">
          <div className="w-full max-w-[400px] space-y-6">
            {/* Brand */}
            <div className="flex items-center justify-center gap-2">
              <img
                src={Logo}
                alt="A2V Prints"
                className="w-15 object-contain"
              />
            </div>

            {/* Greeting */}
            <div className="text-center space-y-1">
              <h1 className="text-2xl text-slate-900 tracking-tight">
                {step === "otp" ? (
                  <span className="font-bold">Verify OTP</span>
                ) : (
                  <>
                    Welcome to <strong className="font-bold">A2V Prints</strong>
                  </>
                )}
              </h1>
              <p className="text-sm text-slate-500">
                {step === "otp"
                  ? `Enter the code sent to ${maskedEmail || "admin email"}.`
                  : "Sign in to continue to A2V Prints."}
              </p>
            </div>

            {/* Alerts */}
            {error && (
              <div className="flex items-start gap-2 border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <FiCheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            {/* STEP 1: Credentials */}
            {step === "credentials" && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="login-username" className="sr-only">
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    className="w-full h-11 px-3.5 text-sm text-slate-900 placeholder:text-slate-700 bg-white border border-slate-300 focus:border-[#255D50] focus:outline-none transition-colors"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="login-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full h-11 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-700 bg-white border border-slate-300 focus:border-[#255D50] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <label className="flex items-center gap-2 text-sm text-slate-500 pt-0.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded-none border-slate-300 accent-[#255D50]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-[#1e1e1e] hover:bg-black text-white text-lg font-semibold tracking-wide transition-colors disabled:opacity-60 cursor-pointer mt-1"
                >
                  {isSubmitting ? "Sending OTP..." : "Log In"}
                </button>
              </form>
            )}

            {/* STEP 2: OTP */}
            {step === "otp" && (
              <form onSubmit={handleOtpSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="login-otp" className="sr-only">
                    OTP Code
                  </label>
                  <input
                    id="login-otp"
                    type="text"
                    required
                    autoFocus
                    maxLength={10}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))
                    }
                    placeholder="Enter 6-digit OTP"
                    className="w-full h-11 px-3.5 text-center font-mono text-base font-semibold tracking-[0.25em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans placeholder:text-xs bg-white border border-slate-300 focus:border-[#255D50] focus:outline-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !otp.trim()}
                  className="w-full h-11 bg-[#1e1e1e] hover:bg-black text-white text-xs font-semibold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Verifying..." : "Verify & Log In"}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("credentials");
                      setOtp("");
                      setError("");
                      setInfoMsg("");
                    }}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer"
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
                        ? "text-slate-400 cursor-not-allowed"
                        : "text-[#255D50] font-semibold hover:underline cursor-pointer"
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

            {/* Review badges */}
            <div className="pt-5 border-t border-slate-100 grid grid-cols-3 items-center gap-4">
              {[
                { src: "/images/badges/google.webp", alt: "Google Reviews" },
                {
                  src: "/images/badges/facebook.webp",
                  alt: "Facebook Reviews",
                },
                { src: "/images/badges/clutch.webp", alt: "Clutch Reviews" },
              ].map((badge) => (
                <img
                  key={badge.alt}
                  src={badge.src}
                  alt={badge.alt}
                  className="h-10 w-full object-contain opacity-95 hover:opacity-100 transition-opacity"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
