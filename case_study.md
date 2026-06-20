# CASE STUDY: Real-Time Client-Side Password Analysis Engine

**Author:** Sagnik Saha  
**Project:** PassCheck  
**Scope:** Frontend Engineering / Web Security  

---

## 1. Abstract
This case study details the development of PassCheck, a client-side web application designed to evaluate password strength and generate secure keys in real-time. Unlike standard checkers that rely on simple length or character type checklists, PassCheck implements entropy calculation, leet-speak parsing, and common sequence matching. The entire application runs locally in the user's browser, preventing the exposure of credentials to server logs.

---

## 2. The Problem
Most web platforms check password strength using static criteria (e.g., "must contain 1 capital letter, 1 number, and 1 symbol"). This approach fails in two ways:
1. **False Security:** Passwords like `P@ssword123!` meet all criteria but are instantly cracked by dictionary attacks.
2. **Poor User Experience:** Users are forced to create complex, unmemorable strings while simple, high-entropy phrases (like `correct horse battery staple`) are rejected.

Additionally, sending plain-text passwords to a server for strength analysis introduces unnecessary privacy risks and security vulnerabilities.

---

## 3. System Architecture & Technical Stack
The system is built as a single-page application (SPA) focused on speed and privacy.

* **Frontend Framework:** React 19 (Functional components, hooks for state synchronization).
* **Language:** TypeScript 5.8 (Strict type safety, custom interfaces for evaluation metadata).
* **Styling:** Tailwind CSS 4 (Custom theme declarations, HSL colors for dynamic UI status indicators).
* **Animations:** Motion (Framer Motion) for micro-interactions.
* **Build Tool:** Vite 6.

```
[ User Input ] ---> [ Entropy Calculator ] --------------------> [ UI Display ]
               ---> [ Leet-Speak Decoder ] ---> [ Dictionary ]
               ---> [ Keyboard Walk Scan ] 
```

---

## 4. Key Engineering Implementations

### A. Shannon Entropy Calculator
Instead of relying on basic length checks, the app calculates Shannon Entropy ($H = L \log_2(R)$) to determine the actual mathematical strength of the input.
* **Algorithm:** Dynamically detects the character pool size ($R$) based on the active character types (lowercase, uppercase, numbers, symbols) and multiplies it by the input length ($L$).
* **Correction for custom symbols:** Extracted non-standard unicode characters to compute unique extra pools.

### B. Leet-Speak Normalization
Users often bypass dictionary checkers by replacing letters with visually similar numbers or symbols (e.g., replacing `a` with `4` or `@`).
* **Implementation:** The parser decodes leet-speak input before running dictionary checks. It creates two separate execution paths:
  1. Path A decodes `1` and `!` as `i` (e.g., `adm1n` -> `admin`).
  2. Path B decodes `1` and `!` as `l` (e.g., `we1come` -> `welcome`).
* **Result:** Successfully detects patterns without mangling standard alphabetical characters like `l` or `i` in the original text.

### C. Sequence & Repetition Audits
* **Keyboard walks:** Evaluates adjacent key sequences (e.g., `qwerty`, `asdf`, `1qaz`) using a sliding window algorithm.
* **Repetitions:** Penalizes repeating blocks (e.g., `aaaaaa`) by analyzing contiguous character runs.

---

## 5. Technical Challenges & Resolution

### Challenge 1: Collapsing Homoglyphs in Dictionary Matches
Early testing revealed that replacing `1`, `i`, and `l` with a single replacement character collapsed distinct words. For example, `welcome` (with an `l`) was translated to `weicome` when checking the dictionary, bypassing the match.
* **Resolution:** Removed the single collapsed character group. Implemented a dual-path decoder that generates parallel permutations of the password and runs checks against both options.

### Challenge 2: Regex Parser Failures in Entropy Calculation
A regex query used to identify special characters contained an unescaped closing square bracket `]`. This closed the character class early, ignoring trailing symbols like `:` or `;` during entropy evaluation.
* **Resolution:** Escaped the closing bracket (`\]`) and updated the character replacement filter, restoring correct entropy scores for symbols.

---

## 6. Project Outcomes
* **Zero Server Overhead:** 100% of calculations run locally in less than 2 milliseconds.
* **Accurate Strength Metrics:** Detects common vulnerability patterns that standard complex-criteria validators miss.
* **Clean Deployment:** Ready for production with continuous integration workflows (GitHub Actions) configured to validate builds and lint types on commit.
