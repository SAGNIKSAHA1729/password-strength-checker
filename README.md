# PassCheck - Password Strength Checker & Generator

<div align="center">

![PassCheck](https://img.shields.io/badge/PassCheck-Password%20Strength%20Checker-blue?style=flat-square)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

A powerful, real-time password strength checker and secure password generator built with React and TypeScript. All computations happen locally in your browser - your passwords are never stored or transmitted.

**[Features](#-features)** • **[Installation](#-quick-start)** • **[Usage](#-usage)** • **[Contributing](#-contributing)**

</div>

---

## 🌟 Features

- **⚡ Real-time Password Analysis** - Instantly evaluate password strength with advanced algorithms
- **🔐 Secure Password Generator** - Generate cryptographically strong passwords with customizable options
- **🎯 Advanced Validation Checks**:
  - Dictionary word detection (50+ common passwords)
  - Keyboard pattern recognition (QWERTY sequences)
  - Leet speak conversion & detection
  - Sequential character detection
  - Repetition analysis
  - Year/Date pattern detection

- **📊 Detailed Security Metrics**:
  - Strength scoring (0-100)
  - Character entropy calculation
  - Estimated crack time (online, offline, GPU)
  - Character variety analysis
  - Multi-criteria evaluation

- **🎨 Beautiful UI**:
  - Light/Dark mode toggle
  - Responsive design (mobile-friendly)
  - Smooth animations and transitions
  - Real-time visual feedback
  - Session history tracking

- **🔒 Privacy First**:
  - No server-side processing
  - No data collection or tracking
  - All checks performed locally
  - Local storage for session history only

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 16+ 
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/password-strength-checker.git
cd password-strength-checker

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

This generates an optimized build in the `dist/` folder.

---

## 📖 Usage

### Password Checker

1. Enter or paste any password into the input field
2. View real-time metrics:
   - Strength level (Very Weak → Very Strong)
   - Numerical score (0-100)
   - Character requirements met
   - Security warnings
   - Entropy and crack time estimates

3. Use "Save Check" to store in session history

### Password Generator

1. Click "Need a strong password? Open Generator"
2. Configure options:
   - Password length (8-50 characters)
   - Uppercase letters
   - Lowercase letters
   - Numbers
   - Special symbols
   - Exclude similar characters (i, l, 1, o, 0, etc.)

3. Click the refresh icon to regenerate
4. Click "Use & Check" to test the generated password

---

## 🔍 Strength Levels

| Score | Level | Description |
|-------|-------|-------------|
| 0-24 | Very Weak | Extremely vulnerable, easily cracked |
| 25-44 | Weak | Contains common patterns or dictionary words |
| 45-64 | Fair | Adequate but standard offline attacks work |
| 65-84 | Strong | Difficult to crack with modern hardware |
| 85-100 | Very Strong | Exceptional security, digital fortress |

---

## 🛠️ Tech Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite 6
- **Icons**: Lucide React
- **Animations**: Motion
- **Package Manager**: npm

---

## 📁 Project Structure

```
password-strength-checker/
├── src/
│   ├── components/
│   │   └── PasswordGenerator.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── passwordUtils.ts
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── README.md
```

---

## 🔐 Security

- **100% Client-Side**: No data sent to servers
- **No Tracking**: No analytics or user tracking
- **Open Source**: Code is transparent and auditable
- **Modern Algorithms**: Uses entropy calculations and known attack vectors

### Password Never Leaves Your Device

All password analysis happens directly in your browser. Your sensitive data is never:
- Sent to any server
- Stored in databases
- Logged or tracked
- Shared with third parties

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow TypeScript best practices
- Use functional components with hooks
- Maintain consistent code formatting
- Add comments for complex logic

---

## 📝 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## 🙋 Support

If you have questions or issues:

- **GitHub Issues**: [Open an issue](https://github.com/yourusername/password-strength-checker/issues)
- **Discussions**: [Start a discussion](https://github.com/yourusername/password-strength-checker/discussions)

---

## 🙏 Acknowledgments

- Icons by [Lucide React](https://lucide.dev)
- UI inspired by modern security best practices
- Built with ❤️ for better password security

---

<div align="center">

**Made with security in mind.** 🛡️

Your passwords are your responsibility. Make them strong.

</div>
