import React, { useState } from "react";
import { PasswordGeneratorOptions } from "../types";
import { generatePassword } from "../passwordUtils";
import { Copy, RefreshCw, Check, ShieldCheck, Clipboard } from "lucide-react";

interface PasswordGeneratorProps {
  onApplyPassword: (password: string) => void;
}

export default function PasswordGenerator({ onApplyPassword }: PasswordGeneratorProps) {
  const [options, setOptions] = useState<PasswordGeneratorOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeSimilar: false,
  });

  const [generatedPassword, setGeneratedPassword] = useState<string>(() =>
    generatePassword({
      length: 16,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
      excludeSimilar: false,
    })
  );

  const [copied, setCopied] = useState(false);

  const handleGenerate = (currentOptions = options) => {
    const pwd = generatePassword(currentOptions);
    setGeneratedPassword(pwd);
  };

  const handleOptionChange = (key: keyof PasswordGeneratorOptions, value: any) => {
    const updated = { ...options, [key]: value };
    setOptions(updated);
    handleGenerate(updated);
  };

  const handleCopy = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleUseAndCheck = () => {
    onApplyPassword(generatedPassword);
  };

  return (
    <div id="password-generator-container" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm shadow-slate-100/40 dark:shadow-none transition-all">
      <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-500" />
            Random Password Generator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate strong, cryptographically secure keys instantly
          </p>
        </div>
        <button
          onClick={() => handleGenerate()}
          id="btn-regenerate-password"
          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
          title="Regenerate Password"
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Generated Result Shield Display */}
      <div className="relative flex items-center bg-slate-50 dark:bg-slate-950 px-4 py-3.5 rounded-xl border border-slate-100 dark:border-slate-900 mb-5">
        <span
          className="font-mono text-sm tracking-wide text-indigo-600 dark:text-indigo-400 font-semibold break-all select-all flex-1 pr-14"
          id="generated-password-display"
        >
          {generatedPassword}
        </span>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-slate-50 dark:bg-slate-950 pl-2">
          <button
            onClick={handleCopy}
            id="btn-copy-generator-pw"
            className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-all"
            title="Copy Password"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500 animate-scale" /> : <Clipboard className="w-4 h-4" />}
          </button>
          <button
            onClick={handleUseAndCheck}
            id="btn-use-generated-password"
            className="py-1 px-2.5 text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-950/70 rounded-lg transition-all"
          >
            Check Strength
          </button>
        </div>
      </div>

      {/* Constraints Grid */}
      <div className="space-y-4">
        {/* Length Slider bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">Password Length</span>
            <span className="font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold">
              {options.length} characters
            </span>
          </div>
          <input
            type="range"
            min="6"
            max="64"
            value={options.length}
            onChange={(e) => handleOptionChange("length", parseInt(e.target.value))}
            id="input-generator-length"
            className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
            <span>6</span>
            <span>16</span>
            <span>32</span>
            <span>48</span>
            <span>64</span>
          </div>
        </div>

        {/* Binary triggers */}
        <div className="grid grid-cols-2 gap-3.5">
          <label className="flex items-center gap-2.5 p-2 px-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.includeUppercase}
              onChange={(e) => handleOptionChange("includeUppercase", e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Uppercase</p>
              <p className="text-[10px] text-slate-400">A-Z</p>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2 px-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.includeLowercase}
              onChange={(e) => handleOptionChange("includeLowercase", e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Lowercase</p>
              <p className="text-[10px] text-slate-400">a-z</p>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2 px-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.includeNumbers}
              onChange={(e) => handleOptionChange("includeNumbers", e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Numbers</p>
              <p className="text-[10px] text-slate-400">0-9</p>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2 px-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.includeSymbols}
              onChange={(e) => handleOptionChange("includeSymbols", e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Symbols</p>
              <p className="text-[10px] text-slate-400">!@#$%^&</p>
            </div>
          </label>
        </div>

        {/* Anti Confusion Toggle */}
        <label className="flex items-center gap-3 p-2 px-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/10 cursor-pointer transition-colors text-xs text-slate-600 dark:text-slate-400 font-medium">
          <input
            type="checkbox"
            checked={options.excludeSimilar}
            onChange={(e) => handleOptionChange("excludeSimilar", e.target.checked)}
            className="rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-500"
          />
          <span>Exclude confusing characters (eg. <code className="font-mono bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded text-[10px]">1, l, I, 0, O</code>)</span>
        </label>
      </div>

      <div className="mt-5 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 rounded-xl border border-indigo-100/30">
        <div className="flex items-start gap-2.5">
          <span className="text-indigo-600 dark:text-indigo-400 text-xs mt-0.5 font-bold">💡 Tip:</span>
          <p className="text-[11px] text-indigo-900/80 dark:text-indigo-300/80 leading-relaxed font-normal">
            A generated 16-character password with letters, numbers, and symbols would take an estimated <strong>1.2 Billion Years</strong> to crack with offline GPU farms!
          </p>
        </div>
      </div>
    </div>
  );
}
