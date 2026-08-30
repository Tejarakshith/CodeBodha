# CodeBodha — AI Codebase Intelligence & Architecture Explorer

CodeBodha helps developers and teams understand complex codebases through multi-tiered AI explanations, visual architecture flowcharts, security & vulnerability audits, and tailored interview prep.

---

## 🚀 Deploying to Vercel

This repository is pre-configured for seamless **Vercel** deployment with Vite static hosting and Node.js Serverless Functions for all `/api/*` routes.

### Steps to Deploy:
1. **Push your repository to GitHub / GitLab / Bitbucket**.
2. **Import the project in Vercel** ([vercel.com/new](https://vercel.com/new)).
3. **Configure Environment Variables** in Vercel:
   - Go to **Project Settings** → **Environment Variables**
   - Add:
     - `GEMINI_API_KEY`: Your Google Gemini API key ([Get a Gemini API Key](https://aistudio.google.com/app/apikey))
4. **Deploy!**
   - Vercel automatically builds the frontend into `dist/` and runs `/api/index.ts` as serverless functions.

---

## 💻 Running Locally

### Prerequisites
- Node.js 18+ or 20+
- npm, yarn, or pnpm

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd codebodha
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Motion
- **Backend API**: Express serverless handlers & Node.js
- **AI Engine**: Google Gemini Flash via `@google/genai`
- **ZIP Extraction**: Client-side JSZip
- **GitHub Ingestion**: GitHub REST API with recursive tree scanning
