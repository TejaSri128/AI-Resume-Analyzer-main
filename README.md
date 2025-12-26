# AI Resume Analyzer 

AI-Powered Resume Analyzer is a modern web application that leverages AI-style feedback to analyze resumes, provide ATS (Applicant Tracking System) scores, and deliver actionable tips to help users improve their job applications. Built with React, TypeScript, Zustand, and a local mocked Puter layer (no external services or keys required).

<img width="1543" height="868" alt="Screenshot 2025-07-23 153032" src="https://github.com/user-attachments/assets/637146d3-a68d-4516-9bcb-2074f34cdb5d" />




---


## 🚀 Features

- **AI-Powered Resume Analysis (mocked locally):** Upload your resume and receive feedback on ATS compatibility, tone, content, structure, and skills without calling external APIs.
  
   <img width="943" height="792" alt="Screenshot 2025-07-23 145522" src="https://github.com/user-attachments/assets/06078bd9-fe0c-49b0-abbc-9a300f0e6650" />
   
- **ATS Score:** Instantly see how your resume performs against automated screening systems.

   <img width="1779" height="857" alt="Screenshot 2025-07-23 152710" src="https://github.com/user-attachments/assets/ede0463f-1d8d-4227-86c1-9428815bbdff" />
   
- **Actionable Tips:** Get categorized suggestions for improvement, including specific explanations.
   
   <img width="1885" height="806" alt="Screenshot 2025-07-23 152958" src="https://github.com/user-attachments/assets/8cbcbcf4-7d87-4a2e-a7f9-d2d0b3efefdd" />
   
- **Job-Aware Feedback:** Optionally provide job title and description for tailored analysis.
- **Local storage & auth (mocked):** Files, auth, KV, and AI calls run against a local Puter mock (`app/lib/puter.ts`), so nothing leaves your machine.
- **Responsive UI:** Works seamlessly across devices.
- **Data Management:** Wipe all your uploaded data with a single click.

---

## 🛠️ Tech Stack

- **React 19** & **TypeScript**
- **React Router 7** (with SSR support)
- **Vite** for fast development
- **Tailwind CSS** & **tw-animate-css** for styling and animation
- **Zustand** for state management
- **Local Puter mock** for auth, file system, AI, and key-value storage (no network calls)
- **pdfjs-dist** for PDF preview and conversion

---

## 📦 Project Structure

```
ai-resume-analyzer/
├── app/
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utility libraries (Puter.js, PDF conversion, etc.)
│   ├── routes/          # Route components (home, upload, resume, auth, wipe)
│   ├── app.css          # Tailwind and custom styles
│   └── root.tsx         # App root and error boundary
├── constants/           # Static data and AI prompt templates
├── public/              # Static assets (images, icons, pdf worker)
├── types/               # TypeScript type definitions
├── .react-router/       # React Router build artifacts
├── package.json         # Project scripts and dependencies
├── vite.config.ts       # Vite configuration
└── README.md            # This file
```

---

## ⚡ Quick Start

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [npm](https://www.npmjs.com/)

### Installation

1. **Clone the repository:**
   ```powershell
   git clone <this-repo-url>
   cd AI-Resume-Analyzer-main
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Run the development server:**
   ```powershell
   npm run dev
   ```

4. **Open in your browser:**
   ```
   http://localhost:5173
   ```

### Build for Production

```powershell
npm run build
```

### Start Production Server

```powershell
npm run start
```

---

## 📝 Usage

1. **Sign In:** Log in (uses the local mocked Puter auth; no credentials sent anywhere).
2. **Upload Resume:** Go to "Upload Resume", fill in job details, and upload your PDF.
3. **Analyze:** The mocked AI returns structured feedback instantly—no external API calls.
4. **Review Feedback:** View ATS score, detailed tips, and download your resume preview.
5. **Manage Data:** Use the "Wipe App Data" page to delete all your locally stored files and feedback.

---

## 📂 Assets & Resources

- **PDF Worker:** `public/pdf.worker.min.mjs` is required for PDF preview.
- **Icons:** `public/icons/`
- **Images:** `public/images/`
- **Fonts:** No external downloads; CSS uses Mona Sans/Inter/Segoe/system fallbacks.

---

## 🤖 AI Response Format

The AI feedback is structured as a [`Feedback`](types/index.d.ts) object, with scores and categorized tips for ATS, tone, content, structure, and skills. See [constants/index.ts](constants/index.ts) for the full format and prompt instructions.

---

## 🧑‍💻 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 🙋 More Resources

- [Puter.js Documentation](https://puter.com/docs)
- [React Router Docs](https://reactrouter.com/)
