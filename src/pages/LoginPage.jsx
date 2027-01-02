import React, { useState, useEffect, useRef } from "react";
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
    label: "Cards",
    title: "What if we double the order?",
    text: "Compare the cost of 500 and 1,000 visiting cards. See how much each card costs at both quantities.",
  },
  {
    label: "Stickers",
    title: "How many fit on a sheet?",
    text: "Try a different sticker size and see how the number of labels per sheet changes your quote.",
  },
  {
    label: "Flex",
    title: "How much for a 6 by 4 ft banner?",
    text: "That is 24 square feet of flex. Choose the material and check the rate per square foot to price the job.",
  },
];

export default function LoginPage() {
  const { login, verifyOtp, resendOtp, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || (isAdmin ? "/admin" : "/");

  const [slideIdx, setSlideIdx] = useState(0);
  const [playing] = useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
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

  const OTP_LENGTH = 8;
  const [otpDigits, setOtpDigits] = useState(() => Array(OTP_LENGTH).fill(""));
  const otpInputRefs = useRef([]);
  const [tempToken, setTempToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 8000);
    return () => clearInterval(id);
  }, [playing]);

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

  const handleOtpDigitChange = (index, value) => {
    const clean = value.replace(/[^0-9]/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }
    const next = [...otpDigits];
    clean
      .slice(0, OTP_LENGTH - index)
      .split("")
      .forEach((ch, offset) => {
        next[index + offset] = ch;
      });
    setOtpDigits(next);
    const focusIdx = Math.min(OTP_LENGTH - 1, index + clean.length);
    otpInputRefs.current[focusIdx]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    const cleanOtp = otpDigits.join("").trim();
    if (cleanOtp.length < OTP_LENGTH) {
      setError(`Please enter the ${OTP_LENGTH}-digit numeric code.`);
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
    <div className="min-h-dvh w-full flex items-center justify-center bg-white sm:bg-neutral-100 sm:p-4 lg:p-6">
      <div className="w-full max-w-xl md:max-w-[1360px] md:min-h-[min(670px,85dvh)] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* LEFT PANEL: Uploaded geometric green background + clean carousel */}
        <div className="relative bg-[#1f4d42] text-white flex flex-col items-center justify-center px-4 py-6 md:p-6 lg:p-10 overflow-hidden select-none">
          <img
            src="/images/brand/login-panel-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />

          <section aria-label="Print pricing examples" className="relative z-10 w-full max-w-md text-center">
            <div aria-live={playing ? "off" : "polite"} aria-atomic="true" className="grid">
              {SLIDES.map((slide, idx) => (
                <div
                  key={slide.label}
                  aria-hidden={idx !== slideIdx}
                  className={`col-start-1 row-start-1 self-center transition duration-500 motion-reduce:transition-none ${
                    idx === slideIdx ? "opacity-100" : "translate-y-2 opacity-0"
                  }`}
                >
                  <h2 className="text-[1.625rem] leading-tight lg:text-3xl font-medium tracking-tight text-balance">{slide.title}</h2>
                  <p className="mt-4 text-base lg:text-lg leading-relaxed text-white">{slide.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 md:mt-6 flex items-center justify-center gap-2">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.label}
                  type="button"
                  aria-label={`Show ${slide.label} example`}
                  aria-pressed={idx === slideIdx}
                  onClick={() => setSlideIdx(idx)}
                  className="group w-8 py-3 cursor-pointer"
                >
                  <span
                    className={`block h-1 transition-colors ${
                      idx === slideIdx ? "bg-white" : "bg-white/35 group-hover:bg-white/60"
                    }`}
                  />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT PANEL: Clean white sign-in form */}
        <div className="flex flex-col items-center justify-center bg-white order-first md:order-none min-w-0 px-4 py-6 sm:p-8 md:px-6 lg:px-12 lg:py-10">
          <div className="w-full max-w-[400px] space-y-4 sm:space-y-6 [overflow-wrap:anywhere]">
            {/* Brand */}
            <div className="flex items-center justify-center">
              <img
                src={Logo}
                alt="A2V Prints"
                className="w-12 object-contain"
              />
              <h1 className="text-2xl font-bold text-neutral-900">A2V PRINTS</h1>
            </div>

            {/* Greeting */}
            <div className="text-center space-y-1">
              <h1 className="text-2xl text-neutral-900 tracking-tight">
                {step === "otp" ? (
                  <span className="font-medium">Verify Your Email</span>
                ) : (
                  <>
                    Welcome to{" "}
                    <strong className="font-medium">A2V Prints</strong>
                  </>
                )}
              </h1>
              <p className="text-sm text-neutral-500">
                {step === "otp"
                  ? `Please enter the ${OTP_LENGTH} digit code sent to ${maskedEmail || "admin email"}`
                  : "Sign in to continue to A2V Prints."}
              </p>
            </div>

            {/* Alerts */}
            {error && (
              <div className="flex items-start gap-2 border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
                <FiAlertCircle className="w-4 h-4 shrink-0 mt-1" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1: Credentials */}
            {step === "credentials" && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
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
                    className="w-full h-12 sm:h-13 px-4 text-base text-neutral-900 placeholder:text-neutral-700 bg-white border border-neutral-300 focus:border-teal-700 focus:outline-none transition-colors"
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
                    className="w-full h-12 sm:h-13 pl-4 pr-10 text-base text-neutral-900 placeholder:text-neutral-700 bg-white border border-neutral-300 focus:border-teal-700 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-neutral-500 hover:text-neutral-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <label className="flex items-center gap-2 text-sm text-neutral-500 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded-none border-neutral-300 accent-[#255D50]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-neutral-900 hover:bg-black text-white text-lg font-medium tracking-wide transition-colors disabled:opacity-60 cursor-pointer mt-1"
                >
                  {isSubmitting ? "Sending OTP..." : "Log In"}
                </button>
              </form>
            )}

            {/* STEP 2: OTP (8 numeric-only boxes) */}
            {step === "otp" && (
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div
                  className="grid grid-cols-8 gap-1 sm:gap-2"
                  role="group"
                  aria-label="8-digit numeric verification code"
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoFocus={idx === 0}
                      maxLength={OTP_LENGTH}
                      value={digit}
                      onChange={(e) =>
                        handleOtpDigitChange(idx, e.target.value)
                      }
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Digit ${idx + 1}`}
                      className="h-11 sm:h-12 min-w-0 w-full px-0 rounded-md border border-neutral-300 bg-white text-center text-lg font-medium text-neutral-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 transition-colors"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmitting || otpDigits.join("").length < OTP_LENGTH
                  }
                  className="w-full h-11 bg-neutral-900 hover:bg-black text-white text-xs font-medium tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Verifying..." : "Confirm"}
                </button>

                <div className="pt-4 border-t border-neutral-100 text-center space-y-2">
                  <p className="text-xs text-neutral-500">
                    Didn&apos;t receive a code ?{" "}
                    <button
                      type="button"
                      disabled={
                        resendCooldown > 0 || isSubmitting || isResending
                      }
                      onClick={handleResendOtp}
                      className={
                        resendCooldown > 0 || isResending
                          ? "text-neutral-500 font-medium cursor-not-allowed"
                          : "text-teal-700 font-medium hover:underline cursor-pointer"
                      }
                    >
                      {isResending
                        ? "Sending..."
                        : resendCooldown > 0
                          ? `Resend (${resendCooldown}s)`
                          : "Resend"}
                    </button>
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setStep("credentials");
                      setOtpDigits(Array(OTP_LENGTH).fill(""));
                      setError("");
                      setInfoMsg("");
                    }}
                    className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-700 cursor-pointer"
                  >
                    <FiArrowLeft className="w-3 h-3" />
                    Back to login
                  </button>
                </div>
              </form>
            )}

            {/* Review badges */}
            <div className="pt-4 border-t border-neutral-100 grid grid-cols-3 items-center gap-2 sm:gap-4">
              {[
                { src: "/images/brand/badges/google.webp", alt: "Google Reviews" },
                {
                  src: "/images/brand/badges/facebook.webp",
                  alt: "Facebook Reviews",
                },
                { src: "/images/brand/badges/clutch.webp", alt: "Clutch Reviews" },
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
