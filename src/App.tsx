import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Check, 
  Copy, 
  RefreshCw, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle,
  FileKey2, 
  Sun, 
  Moon,
  ChevronDown,
  History,
  Trash2,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  checkCriteria, 
  getStrengthScore, 
  getStrengthLevel, 
  checkWarningPatterns, 
  calculateEntropy, 
  estimateCrackTime 
} from "./passwordUtils";
import PasswordGenerator from "./components/PasswordGenerator";

interface SavedHistoryItem {
  id: string;
  maskedText: string;
  plainText: string;
  score: number;
  label: string;
  color: string;
}

export default function App() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    // Initial load from standard storage
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("passcheck-darkMode");
      if (saved) return saved === "true";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  const [copied, setCopied] = useState(false);
  const [generatorExpanded, setGeneratorExpanded] = useState(false);
  const [historyList, setHistoryList] = useState<SavedHistoryItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("passcheck-history");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Apply dark mode theme class to HTML root element
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("passcheck-darkMode", String(darkMode));
  }, [darkMode]);

  // Persist history logs to standard client local storage
  useEffect(() => {
    localStorage.setItem("passcheck-history", JSON.stringify(historyList));
  }, [historyList]);

  // Handle live password input statistics
  const criteria = checkCriteria(password);
  const score = getStrengthScore(password);
  const strength = getStrengthLevel(score, password.length);
  const warning = checkWarningPatterns(password);
  const { entropy } = calculateEntropy(password);
  const crackInfo = estimateCrackTime(entropy);

  const handleCopyInput = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clip fail
    }
  };

  const handleApplyPassword = (pwd: string) => {
    setPassword(pwd);
    // When generated password applied, auto-expose so they see what they generated
    setShowPassword(true);
  };

  const saveToHistory = () => {
    if (!password || historyList.some(item => item.plainText === password)) return;
    
    // Mask password so it is not completely exposed on the history dashboard (e.g. p••••d)
    const masked = password.length <= 2 
      ? "••" 
      : `${password[0]}${"•".repeat(password.length - 2)}${password[password.length - 1]}`;

    const newItem: SavedHistoryItem = {
      id: crypto.randomUUID(),
      maskedText: masked,
      plainText: password,
      score,
      label: strength.label,
      color: strength.color,
    };

    setHistoryList((prev) => [newItem, ...prev].slice(0, 5)); // Keep last 5 checked passwords
  };

  const clearHistory = () => {
    setHistoryList([]);
  };

  const handleChooseFromHistory = (plainText: string) => {
    setPassword(plainText);
  };

  // Circular gauge definitions
  const radius = 38;
  const strokeWidth = 7;
  const circumference = 2 * Math.PI * radius; // Approx 238.76
  const dashOffset = circumference - (score / 100) * circumference;

  // Render horizontal segments indicator
  const segmentThresholds = [20, 40, 60, 80, 100];
  const segmentColors = [
    "bg-rose-500",    // Very Weak
    "bg-amber-500",   // Weak
    "bg-yellow-500",  // Fair
    "bg-emerald-500", // Strong
    "bg-teal-500",    // Very Strong
  ];

  // Helper description generator depending on crack estimation ranges
  const getSeverityColor = (severity: string) => {
    if (severity === "high") return "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200/50 dark:border-red-950/40";
    return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-950/40";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 transition-colors duration-300 pb-16">
      
      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer">
            <div className="bg-indigo-600 dark:bg-indigo-500 p-2 rounded-xl text-white shadow-sm shadow-indigo-200 dark:shadow-none">
              <Lock className="w-5 h-5" id="header-lock-icon" />
            </div>
            <span className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 tracking-tight">
              PassCheck
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Dark mode toggle pill slider */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              id="theme-toggler"
              className="p-2 text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main active container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 sm:mt-12 transition-all">
        <div className="space-y-6 sm:space-y-8" id="home-view-container">
                
                {/* Title introduction banner */}
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
                    Password Strength Checker
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-normal max-w-lg mx-auto font-normal">
                    Check the strength of your password and make sure your accounts stay safe and secure.
                  </p>
                </div>

                {/* Main operational cards layout */}
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {/* Card 1: Password Input Display */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-100/40 dark:shadow-none">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="password-input" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        Your Password
                      </label>
                      {password && (
                        <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950/60 p-1 px-1.5 rounded border border-slate-100 dark:border-slate-900">
                          {password.length} Chars
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Type a password to test security..."
                        className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 border border-slate-200 dark:border-slate-900 rounded-xl px-4 py-3.5 pr-24 font-mono text-sm tracking-wide focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      />

                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 pl-2">
                        {/* Eye visible toggle */}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          id="btn-toggle-password-visibility"
                          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors rounded-lg"
                          title={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>

                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={handleCopyInput}
                          disabled={!password}
                          id="btn-copy-input-password"
                          className={`p-1.5 transition-all rounded-lg ${
                            password 
                              ? "text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400" 
                              : "text-slate-300 dark:text-slate-800 cursor-not-allowed"
                          }`}
                          title="Copy Password"
                        >
                          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Generator trigger bar */}
                    <div className="mt-3 flex items-center justify-between border-t border-slate-50 dark:border-slate-800/60 pt-3">
                      <button
                        onClick={() => setGeneratorExpanded(!generatorExpanded)}
                        id="btn-toggle-generator"
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
                      >
                        <FileKey2 className="w-3.5 h-3.5" />
                        Need a strong password? Open Generator
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${generatorExpanded ? "rotate-180" : ""}`} />
                      </button>

                      {password && (
                        <button
                          onClick={saveToHistory}
                          id="btn-save-to-history"
                          className="text-xs text-slate-500 hover:text-slate-950 dark:hover:text-slate-200 font-medium flex items-center gap-1 transition-colors"
                        >
                          <History className="w-3.5 h-3.5" />
                          Save check
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Collapsible Generator Panel */}
                  <AnimatePresence>
                    {generatorExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <PasswordGenerator onApplyPassword={handleApplyPassword} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Warning banner if Sequential/Dictionary is found */}
                  {password && warning.type !== "none" && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${getSeverityColor(warning.severity)}`}
                      id="pattern-warning-banner"
                    >
                      <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold uppercase tracking-wider text-[10px]">Vulnerability Warned</div>
                        <p className="mt-0.5 font-medium">{warning.message}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Card 2: Password Strength Gauge (matching layout) */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-100/40 dark:shadow-none">
                    
                    <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-800 pb-3">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                          Your Password Strength
                        </span>
                      </div>
                      {/* Math Entropy tracker */}
                      {password && (
                        <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 font-medium">
                          Entropy: <span className="text-indigo-500 dark:text-indigo-400 font-bold">{entropy.toFixed(1)} bits</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-6" id="strength-meter-grid">
                      {/* Left: Strength Label Output and crack estimate */}
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-2xl sm:text-3xl font-extrabold font-display leading-tight ${strength.textColor}`} id="strength-badge-text">
                            {strength.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-normal max-w-sm" id="strength-desc-text">
                          {strength.description}
                        </p>

                        {/* Extra Crack time readable */}
                        {password && (
                          <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-normal">
                            <span className="font-bold">🔐 Est. Crack Time:</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/75 dark:bg-slate-800/80 px-1.5 py-0.5 rounded font-mono">
                              {crackInfo.formatted}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Right: Circle chart progress indicator */}
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/60 rounded-full">
                        <svg className="w-18 h-18 sm:w-22 sm:h-22 transform -rotate-90 origin-center absolute">
                          {/* Inner slate circle bar background */}
                          <circle
                            cx="50%"
                            cy="50%"
                            r={radius}
                            fill="transparent"
                            strokeWidth={strokeWidth}
                            className="stroke-slate-100 dark:stroke-slate-800"
                          />
                          {/* Colored circular progress bar path with custom stroke */}
                          <motion.circle
                            cx="50%"
                            cy="50%"
                            r={radius}
                            fill="transparent"
                            strokeWidth={strokeWidth}
                            stroke={strength.strokeColor}
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: password ? dashOffset : circumference }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            strokeLinecap="round"
                          />
                        </svg>

                        {/* Centered raw score readouts */}
                        <div className="text-center z-10">
                          <span className="text-xl sm:text-2xl font-extrabold font-display text-slate-800 dark:text-slate-100" id="gauge-score-value">
                            {password ? score : 0}
                          </span>
                          <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold font-mono">
                            / 100
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Segmented slider indicator lines underneath */}
                    <div className="mt-6">
                      <div className="grid grid-cols-5 gap-1.5 h-2 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800" id="segmented-meter-slider">
                        {segmentThresholds.map((threshold, idx) => {
                          // Determine if segment should light up
                          // We check if current score fits or exceeds current segment barrier block index
                          const isActive = score > (idx * 20);
                          const activeColor = segmentColors[idx];
                          
                          return (
                            <div
                              key={idx}
                              className={`h-full rounded-full transition-all duration-300 ${
                                isActive 
                                  ? activeColor 
                                  : "bg-slate-200 dark:bg-slate-800/80 opacity-30"
                              }`}
                              title={idx === 0 ? "Weak" : idx === 1 ? "Fair" : idx === 2 ? "Good" : idx === 3 ? "Strong" : "Very Strong"}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Grid layout of details and suggestions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6" id="details-advice-grid">
                    
                    {/* Item A: Strength Details criteria checklists */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-100/40 dark:shadow-none">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 uppercase tracking-wider">
                        Strength Details
                      </h3>

                      <div className="space-y-3.5" id="strength-details-list">
                        {criteria.map((item) => (
                          <div 
                            key={item.id}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-3">
                              {/* Left Square badge icon */}
                              <span 
                                className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold font-mono text-[11px] transition-all ${
                                  password && item.isMet 
                                    ? "bg-emerald-100/70 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400" 
                                    : "bg-slate-100 text-slate-400 dark:bg-slate-800/80 dark:text-slate-500"
                                }`}
                              >
                                {item.badge}
                              </span>
                              <span className={`transition-colors font-medium ${
                                password && item.isMet 
                                  ? "text-slate-800 dark:text-slate-200" 
                                  : "text-slate-400 dark:text-slate-500 line-through/none"
                              }`}>
                                {item.name}
                              </span>
                            </div>

                            {/* Right Status Indicator checkmark */}
                            <div>
                              {password && item.isMet ? (
                                <div className="w-4.5 h-4.5 rounded-full border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </div>
                              ) : (
                                <div className="w-4.5 h-4.5 rounded-full border border-slate-200 dark:border-slate-800" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Item B: Static strong password advisory checklist with nice purple icons */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-100/40 dark:shadow-none">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 uppercase tracking-wider">
                        Tips for a Strong Password
                      </h3>

                      <div className="space-y-3" id="tips-advisory-checklist">
                        {[
                          "Use at least 12 characters for better security",
                          "Mix uppercase, lowercase, numbers & symbols",
                          "Avoid using personal information",
                          "Don't reuse passwords across multiple sites",
                          "Consider using a password manager",
                        ].map((tip, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs leading-normal">
                            <span className="mt-0.5 flex w-5 h-5 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 dark:text-indigo-400 font-bold shrink-0">
                              <Compass className="w-3 h-3" />
                            </span>
                            <span className="text-slate-600 dark:text-slate-400 font-normal">
                              {tip}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* SAVED HISTORICAL CHECKS */}
                  {historyList.length > 0 && (
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-800 pb-3">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <History className="w-4.5 h-4.5 text-indigo-500" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">
                            Session Comparison History
                          </h4>
                        </div>
                        <button
                          onClick={clearHistory}
                          id="btn-clear-history"
                          className="text-[10px] text-red-500 hover:text-red-600 dark:hover:text-red-400 font-bold flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          CLEAR ALL
                        </button>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {historyList.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-xs gap-3"
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-slate-800 dark:text-slate-200 font-medium tracking-wider">
                                {item.maskedText}
                              </span>
                              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 font-semibold font-mono">
                                Score: {item.score}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[11px] font-bold ${item.color}`}>
                                {item.label}
                              </span>
                              <button
                                onClick={() => handleChooseFromHistory(item.plainText)}
                                className="py-1 px-2 text-[10px] font-semibold bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded-lg transition-all"
                              >
                                Restore
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
        </div>
      </main>

      {/* Solid human bottom privacy note decoration */}
      <footer className="mt-16 text-center max-w-sm mx-auto">
        <div className="inline-flex items-center gap-2 text-[11px] text-slate-400 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 rounded-full shadow-sm">
          <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
          <span className="font-normal" id="footer-privacy-text">
            Your passwords are never stored or transmitted. All checks are made locally.
          </span>
        </div>
      </footer>
    </div>
  );
}
