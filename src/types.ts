export interface StrengthCriteria {
  id: string;
  name: string;
  badge: string;
  isMet: boolean;
}

export interface StrengthLevel {
  score: number; // 0 to 100
  label: string; // e.g., "Weak", "Fair", "Strong"
  color: string; // CSS custom Tailwind colors or classes
  textColor: string;
  bgColor: string;
  borderColor: string;
  strokeColor: string;
  description: string;
}

export interface PasswordGeneratorOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeSimilar: boolean;
}

export interface CommonPatternWarning {
  type: "sequence" | "repetition" | "common_word" | "none";
  message: string;
  severity: "high" | "medium" | "none";
}
