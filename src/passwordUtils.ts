import { StrengthCriteria, StrengthLevel, PasswordGeneratorOptions, CommonPatternWarning } from "./types";

// Comprehensive weak password dictionary
const DICTIONARY = [
  "password", "123456", "12345678", "123456789", "1234567890", "qwerty", "admin", "welcome",
  "letmein", "password123", "secret", "user123", "iloveyou", "login", "root", "pass",
  "football", "shadow", "master", "monkey", "superman", "trustnoone", "changeit", "dragon",
  "123123", "111111", "666666", "666666", "654321", "sunshine", "princess", "hello",
  "batman", "starwars", "daniel", "manager", "michael", "thomas", "daniel", "robert",
  "john", "james", "robert", "michael", "william", "david", "richard", "joseph"
];

// Common leet speak substitutions
const LEET_COMMON = [
  [/[4@]/gi, "a"],
  [/[3]/gi, "e"],
  [/[0]/gi, "o"],
  [/[5]/gi, "s"],
  [/[7]/gi, "t"],
  [/[8]/gi, "b"],
  [/[9]/gi, "g"],
] as const;

// Helper to check sequential keyboard paths or sequences
export function checkWarningPatterns(password: string): CommonPatternWarning {
  const lower = password.toLowerCase();
  
  if (lower.length === 0) {
    return { type: "none", message: "", severity: "none" };
  }

  // 0. Convert leet speak to check underlying patterns
  // We generate two decoded variations to support '1' and '!' as 'i' or 'l'.
  let decoded1 = password;
  let decoded2 = password;

  for (const [pattern, replacement] of LEET_COMMON) {
    decoded1 = decoded1.replace(pattern, replacement);
    decoded2 = decoded2.replace(pattern, replacement);
  }

  decoded1 = decoded1.replace(/[1!]/g, "i");
  decoded2 = decoded2.replace(/[1!]/g, "l");

  const decodedLower1 = decoded1.toLowerCase();
  const decodedLower2 = decoded2.toLowerCase();

  // 1. Check for dictionary words (both original and decoded versions)
  for (const word of DICTIONARY) {
    if (lower === word || decodedLower1 === word || decodedLower2 === word) {
      return {
        type: "common_word",
        message: `"${password}" is a very common dictionary password.`,
        severity: "high"
      };
    }
    if (
      (lower.includes(word) || decodedLower1.includes(word) || decodedLower2.includes(word)) &&
      word.length >= 5
    ) {
      if (
        lower.length < word.length + 4 ||
        decodedLower1.length < word.length + 4 ||
        decodedLower2.length < word.length + 4
      ) {
        return {
          type: "common_word",
          message: `Contains the highly common word "${word}".`,
          severity: "medium"
        };
      }
    }
  }

  // 1.5 Check for year/date patterns (1980-2050)
  const yearPattern = /\b(19[0-9]{2}|20[0-5][0-9])\b/;
  if (yearPattern.test(password)) {
    const matches = password.match(yearPattern);
    if (matches && password.length < 12) {
      return {
        type: "common_word",
        message: `Avoid using years (${matches[0]}) in passwords, especially with simple additions.`,
        severity: "medium"
      };
    }
  }

  // 2. Check for simple repetitions (e.g. "aaaa", "1111")
  const repeatRegex = /^(.)\1+$/;
  if (repeatRegex.test(password) && password.length >= 3) {
    return {
      type: "repetition",
      message: "Avoid using simple repeating characters.",
      severity: "high"
    };
  }

  // Check if password has too many repeated characters (e.g., "aaaaa123")
  let maxRepeatedChain = 0;
  let currentCharChain = 0;
  let lastChar = "";
  for (let i = 0; i < password.length; i++) {
    if (password[i].toLowerCase() === lastChar.toLowerCase()) {
      currentCharChain++;
    } else {
      currentCharChain = 1;
      lastChar = password[i];
    }
    if (currentCharChain > maxRepeatedChain) {
      maxRepeatedChain = currentCharChain;
    }
  }
  if (maxRepeatedChain >= 5) {
    return {
      type: "repetition",
      message: "Contains multiple repeating identical characters.",
      severity: "high"
    };
  } else if (maxRepeatedChain >= 4) {
    return {
      type: "repetition",
      message: "Contains a sequence of repeating identical characters.",
      severity: "medium"
    };
  }

  // 3. Check for sequential characters (alphabetic/numeric)
  const sequences = ["01234567890", "9876543210", "abcdefghijklmnopqrstuvwxyz", "zyxwvutsrqponmlkjihgfedcba"];
  for (const seq of sequences) {
    for (let i = 0; i < seq.length - 3; i++) {
      const sub = seq.substring(i, i + 4);
      if (lower.includes(sub)) {
        return {
          type: "sequence",
          message: "Avoid using sequential letters or numbers.",
          severity: "medium"
        };
      }
    }
  }

  // 3.5 Check for common keyboard patterns (more extensive)
  const keyboardPatterns = [
    "qwerty", "qwertyuiop", "asdfghjkl", "zxcvbnm",
    "1qaz", "2wsx", "3edc", "4rfv", "5tgb",
    "qazwsx", "qweasd", "zaqxsw", "asdqwe"
  ];
  for (const pattern of keyboardPatterns) {
    if (lower.includes(pattern) && pattern.length >= 4) {
      return {
        type: "sequence",
        message: "Avoid using keyboard row sequences.",
        severity: "medium"
      };
    }
  }

  return { type: "none", message: "", severity: "none" };
}

// Check criteria
export function checkCriteria(password: string): StrengthCriteria[] {
  return [
    {
      id: "len",
      name: "Minimum 8 characters",
      badge: password.length >= 8 ? `${Math.min(password.length, 99)}` : "8",
      isMet: password.length >= 8,
    },
    {
      id: "upper",
      name: "Uppercase letters (A-Z)",
      badge: "A",
      isMet: /[A-Z]/.test(password),
    },
    {
      id: "lower",
      name: "Lowercase letters (a-z)",
      badge: "a",
      isMet: /[a-z]/.test(password),
    },
    {
      id: "num",
      name: "Numbers (0-9)",
      badge: "1",
      isMet: /[0-9]/.test(password),
    },
    {
      id: "sym",
      name: "Special characters (!@#...)",
      badge: "!",
      isMet: /[^a-zA-Z0-9]/.test(password),
    },
  ];
}

// Detailed Entropy Calculation
export function calculateEntropy(password: string): { entropy: number; poolSize: number } {
  if (!password) return { entropy: 0, poolSize: 0 };
  
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  // Common symbols from keyboard
  if (/[~`!@#$%^&*()_\-+={}\[\]|\\:;"'<,>.?\/]/.test(password)) poolSize += 32;
  
  // If we have characters not listed, add size
  const remaining = password.replace(/[a-zA-Z0-9~`!@#$%^&*()_\-+={}\[\]|\\:;"'<,>.?\/]/g, "");
  if (remaining.length > 0) {
    // Unique outstanding symbols
    poolSize += new Set(remaining.split("")).size;
  }

  if (poolSize === 0) return { entropy: 0, poolSize: 0 };
  
  const entropy = password.length * Math.log2(poolSize);
  return { entropy, poolSize };
}

// Crack time evaluation
export function estimateCrackTime(entropy: number): {
  seconds: number;
  formatted: string;
  onlineThrottled: string;
  offlineGPU: string;
} {
  if (entropy === 0) {
    return {
      seconds: 0,
      formatted: "Instantly",
      onlineThrottled: "Instantly",
      offlineGPU: "Instantly",
    };
  }

  // Math.pow(2, entropy) calculates combinations
  const combinations = Math.pow(2, entropy);

  // Core speeds (guesses per second)
  const speedOnline = 10;                     // Online/throttled: 10 guesses/sec
  const speedOfflineHighSpec = 1000000;       // standard consumer cracking hardware: 1M guesses/sec
  const speedGPUArray = 10000000000;          // Massive offline GPU farm: 10 Billion guesses/sec

  const secondsToLabel = (sec: number): string => {
    if (sec < 1) return "Instantly";
    if (sec < 60) return `${Math.round(sec)} seconds`;
    const mins = sec / 60;
    if (mins < 60) return `${Math.round(mins)} minutes`;
    const hours = mins / 60;
    if (hours < 24) return `${Math.round(hours)} hours`;
    const days = hours / 24;
    if (days < 30) return `${Math.round(days)} days`;
    const months = days / 30.41;
    if (months < 12) return `${Math.round(months)} months`;
    const years = months / 12;
    if (years < 1000) return `${Math.round(years)} years`;
    if (years < 1000000) return `${Math.round(years / 1000)}k years`;
    if (years < 1000000000) return `${Math.round(years / 1000000)}M years`;
    return `${Math.round(years / 1000000000)} Billion years`;
  };

  // Human standard guess speed (for primary dashboard)
  // Let's use a standard offline budget or hybrid: 10^7 attempts/sec (good baseline for modern hacks)
  const defaultSeconds = combinations / (100 * 1000000); 

  return {
    seconds: defaultSeconds,
    formatted: secondsToLabel(defaultSeconds),
    onlineThrottled: secondsToLabel(combinations / speedOnline),
    offlineGPU: secondsToLabel(combinations / speedGPUArray),
  };
}

// Comprehensive Score calculator
export function getStrengthScore(password: string): number {
  if (!password) return 0;
  
  let score = 0;
  const len = password.length;

  // 1. Length rewards (max 45 - more stringent)
  if (len >= 20) score += 45;
  else if (len >= 16) score += 40;
  else if (len >= 14) score += 36;
  else if (len >= 12) score += 32;
  else if (len >= 10) score += 26;
  else if (len >= 8) score += 18;
  else if (len >= 6) score += 8;
  else score += 2;

  // 2. Character Variety rewards (max 50 - increased)
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const hasLongSymbolRun = /[^a-zA-Z0-9]{2,}/.test(password);

  if (hasLower) score += 10;
  if (hasUpper) score += 12;
  if (hasDigit) score += 12;
  if (hasSymbol) score += 16;
  if (hasLongSymbolRun) score += 5;

  // 3. Structural variety bonus (max 15)
  const varietyCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (varietyCount === 4) {
    score += 15; // Complete coverage bonus
  } else if (varietyCount === 3) {
    score += 10;
  } else if (varietyCount === 2) {
    score += 5;
  } else if (varietyCount === 1) {
    score -= 10; // Heavy penalty for single type
  }

  // Penalties
  // Penalty for short passwords (more stringent)
  if (len < 6) {
    score = Math.max(0, score - 35);
  } else if (len < 8) {
    score = Math.max(0, score - 15);
  } else if (len < 10) {
    score = Math.max(0, score - 8);
  }

  // Clean-cut penalties: Only numbers or only letters
  const lettersOnly = /^[a-zA-Z]+$/.test(password);
  const digitsOnly = /^[0-9]+$/.test(password);
  if (lettersOnly || digitsOnly) {
    score = Math.max(3, score - 40);
  }

  // Penalty for excessive repeating characters
  let maxRepeatCount = 0;
  let currentRepeatCount = 1;
  for (let i = 1; i < password.length; i++) {
    if (password[i].toLowerCase() === password[i - 1].toLowerCase()) {
      currentRepeatCount++;
    } else {
      maxRepeatCount = Math.max(maxRepeatCount, currentRepeatCount);
      currentRepeatCount = 1;
    }
  }
  maxRepeatCount = Math.max(maxRepeatCount, currentRepeatCount);
  
  if (maxRepeatCount >= 5) {
    score = Math.max(5, score - 50);
  } else if (maxRepeatCount >= 4) {
    score = Math.max(10, score - 30);
  } else if (maxRepeatCount >= 3) {
    score = Math.max(15, score - 15);
  }

  // Warning check penalties (increased)
  const warning = checkWarningPatterns(password);
  if (warning.severity === "high") {
    score = Math.max(2, score - 60);
  } else if (warning.severity === "medium") {
    score = Math.max(15, score - 25);
  }

  // Clamp strictly between 0 and 100
  return Math.min(100, Math.max(password.length > 0 ? 4 : 0, score));
}

// Map score to StrengthLevel
export function getStrengthLevel(score: number, len: number): StrengthLevel {
  if (len === 0) {
    return {
      score: 0,
      label: "Empty",
      color: "text-slate-400",
      textColor: "text-slate-500",
      bgColor: "bg-slate-100 dark:bg-slate-800",
      borderColor: "border-slate-200 dark:border-slate-700",
      strokeColor: "#cbd5e1", // border slate
      description: "Please enter a password to evaluate."
    };
  }

  if (score < 25) {
    return {
      score,
      label: "Very Weak",
      color: "text-rose-500",
      textColor: "text-rose-600",
      bgColor: "bg-rose-50 dark:bg-rose-950/20",
      borderColor: "border-rose-100 dark:border-rose-900/30",
      strokeColor: "#f43f5e", // rose-500
      description: "Highly vulnerable password! Anyone can crack this easily."
    };
  }
  if (score < 45) {
    return {
      score,
      label: "Weak",
      color: "text-amber-500",
      textColor: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950/20",
      borderColor: "border-amber-100 dark:border-amber-900/30",
      strokeColor: "#f59e0b", // amber-500
      description: "Avoid using simple dictionary terms or repeating rows."
    };
  }
  if (score < 65) {
    return {
      score,
      label: "Fair",
      color: "text-yellow-500",
      textColor: "text-yellow-600",
      bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
      borderColor: "border-yellow-100 dark:border-yellow-900/30",
      strokeColor: "#eab308", // yellow-500
      description: "Decent password, but standard offline hacks can beat it."
    };
  }
  if (score < 85) {
    return {
      score,
      label: "Strong",
      color: "text-emerald-500",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/20",
      borderColor: "border-emerald-100 dark:border-emerald-900/30",
      strokeColor: "#10b981", // emerald-500
      description: "Great! Your password is difficult to crack."
    };
  }
  return {
    score,
    label: "Very Strong",
    color: "text-teal-500",
    textColor: "text-teal-600",
    bgColor: "bg-teal-50 dark:bg-teal-950/20",
    borderColor: "border-teal-100 dark:border-teal-900/30",
    strokeColor: "#14b8a6", // teal-500
    description: "Exceptional security! This password is a digital fortress."
  };
}

// Password Generator helper
export function generatePassword(options: PasswordGeneratorOptions): string {
  const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";
  const numList = "0123456789";
  const symList = "!@#$%^&*()_+-=[]{}|;:',.<>?";
  
  // Exclude easily confused characters: i, l, o, I, L, O, 0, 1
  const filterConfused = (str: string) => str.replace(/[ilI1oO0]/g, "");

  let allowedChars = "";
  let mandatoryChars: string[] = [];

  const handlePool = (enabled: boolean, rawSet: string) => {
    if (!enabled) return;
    const finalSet = options.excludeSimilar ? filterConfused(rawSet) : rawSet;
    if (finalSet.length > 0) {
      allowedChars += finalSet;
      // Capture a mandatory character to ensure rules met
      mandatoryChars.push(finalSet[Math.floor(Math.random() * finalSet.length)]);
    }
  };

  handlePool(options.includeUppercase, uppercaseLetters);
  handlePool(options.includeLowercase, lowercaseLetters);
  handlePool(options.includeNumbers, numList);
  handlePool(options.includeSymbols, symList);

  // Fallback if nothing selected
  if (allowedChars.length === 0) {
    allowedChars = options.excludeSimilar ? filterConfused(lowercaseLetters) : lowercaseLetters;
  }

  let finalPassword = "";
  // Fill the prefix with mandatory characters to strictly respect checked flags
  for (let i = 0; i < Math.min(options.length, mandatoryChars.length); i++) {
    finalPassword += mandatoryChars[i];
  }

  // Fill the remainder
  for (let i = finalPassword.length; i < options.length; i++) {
    const rIdx = Math.floor(Math.random() * allowedChars.length);
    finalPassword += allowedChars[rIdx];
  }

  // Shuffle final screen password to mix up original order of mandatory chars
  const shuffledArr = finalPassword.split("");
  for (let i = shuffledArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffledArr[i];
    shuffledArr[i] = shuffledArr[j];
    shuffledArr[j] = temp;
  }

  return shuffledArr.join("");
}
