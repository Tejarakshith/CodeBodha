# CodeBodha – AI-Powered Codebase Intelligence Explorer



\

## 🚀 Live Demo

**CodeBodha:** https://code-bodha.vercel.app/

---

# 📖 About CodeBodha

**CodeBodha** is an AI-powered codebase intelligence platform designed to help developers understand unfamiliar software projects quickly and deeply.

Instead of manually reading hundreds of files, developers can upload a project, provide a GitHub repository URL, or paste code directly into CodeBodha. The application analyzes the codebase using Google Gemini AI and provides structured insights about the project's architecture, technologies, dependencies, security, files, and overall implementation.

The name **Bodha** represents understanding and knowledge. CodeBodha aims to make complex software projects easier to understand.

> **Navigate. Understand. Master any codebase.**

---

# ✨ Features

## 📂 Multiple Project Import Methods

CodeBodha supports multiple ways to load a project:

* GitHub Repository URL
* ZIP File Upload
* Direct Code Snippet Input

Users can quickly import an existing project and begin AI-powered analysis.

---

## 🧠 AI-Powered Project Analysis

Once a project is loaded, CodeBodha automatically analyzes the codebase and generates insights such as:

* Project overview
* Technology stack detection
* Architecture analysis
* Important files
* Application layers
* Data flow
* Project functionality
* Development recommendations

The analysis is generated using Google's Gemini AI models.

---

## 📊 Project Overview & Technology Stack

The Overview section provides a high-level understanding of the application.

It helps developers identify:

* Project purpose
* Main technologies
* Frameworks and libraries
* Programming languages
* Important project files
* Application structure

This is especially useful when working with an unfamiliar repository.

---

## 💻 File Explorer with AI Explanations

Users can explore individual project files and request AI explanations.

CodeBodha supports multiple explanation levels:

### Beginner

Simple explanations for users who are new to programming or the technology used in the project.

### Developer

Detailed explanations focused on practical development concepts and implementation.

### Technical

Deep technical explanations covering architecture, logic, dependencies, and advanced implementation details.

---

## 🏗 Architecture & Application Flow

CodeBodha analyzes the structure of the project and helps visualize:

* Application architecture
* Component relationships
* Backend communication
* API flow
* Important modules
* System layers

This helps developers understand how different parts of a project work together.

---

## 🔗 Dependency Analysis

The Dependency section analyzes the project's libraries and packages.

It helps users understand:

* Installed dependencies
* Package purposes
* Technology relationships
* Important libraries
* Project configuration

This makes it easier to understand why specific packages are used in a project.

---

## 📄 AI README Generator

CodeBodha can generate documentation for an uploaded project.

The generated README can include:

* Project overview
* Features
* Technology stack
* Installation instructions
* Project structure
* Usage instructions
* API information
* Architecture details

This feature helps developers quickly create documentation for projects.

---

## 🎯 Interview Preparation

CodeBodha automatically generates interview questions based on the uploaded project.

The questions are designed around:

* Project architecture
* Technologies used
* Implementation decisions
* APIs
* Components
* Dependencies
* Security concepts
* Real-world development scenarios

This feature can help students and developers prepare to explain their projects during interviews.

---

## 💬 AI Codebase Chat

Users can ask questions directly about the uploaded codebase.

Example questions:

```text
How does authentication work in this project?

Which file handles API requests?

Explain the project architecture.

Where is the database connection configured?

What happens when the user submits this form?
```

CodeBodha selects relevant files from the project and provides context-aware answers.

---

## 🛡 Security & Health Insights

The application includes a security analysis feature that helps identify potential issues in the uploaded project.

The analysis can provide insights into:

* Potential security risks
* Vulnerable patterns
* Sensitive configuration
* Application health
* Code quality concerns
* Recommended improvements

---

# 🖼 Application Workflow

```text
                    ┌─────────────────────┐
                    │       User          │
                    └──────────┬──────────┘
                               │
                               ▼
              ┌────────────────────────────────┐
              │        CodeBodha Platform       │
              └────────────────┬───────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        GitHub Repository   ZIP Upload     Paste Code
              │                │                │
              └────────────────┼────────────────┘
                               │
                               ▼
                    Project File Processing
                               │
                               ▼
                     File Tree Generation
                               │
                               ▼
                       AI Code Analysis
                               │
                               ▼
                ┌──────────────┼──────────────┐
                │              │              │
                ▼              ▼              ▼
             Overview      Architecture    Dependencies
                │              │              │
                └──────────────┼──────────────┘
                               │
                               ▼
                    Gemini AI Processing
                               │
                               ▼
              ┌────────────────────────────────┐
              │       Developer Insights        │
              └────────────────────────────────┘
```

---

# 🛠 Technology Stack

## Frontend

* React 19
* TypeScript
* Vite
* Tailwind CSS
* Lucide React
* Motion

## Backend

* Node.js
* Express.js
* TypeScript

## Artificial Intelligence

* Google Gemini AI
* `@google/genai`

## Project Processing

* JSZip for ZIP file extraction
* GitHub REST API for repository fetching

## Deployment

* Vercel
* Vercel Serverless Functions

---

# 📁 Project Structure

```text
codebodha/
│
├── api/
│   └── index.ts
│
├── src/
│   │
│   ├── components/
│   │   ├── ArchitectureTab.tsx
│   │   ├── ChatTab.tsx
│   │   ├── DependencyTab.tsx
│   │   ├── EmptyState.tsx
│   │   ├── FileExplorerTab.tsx
│   │   ├── Header.tsx
│   │   ├── InterviewTab.tsx
│   │   ├── OverviewTab.tsx
│   │   ├── ProjectInputModal.tsx
│   │   ├── ReadmeTab.tsx
│   │   └── SecurityAuditModal.tsx
│   │
│   ├── utils/
│   │   ├── fileTree.ts
│   │   ├── github.ts
│   │   └── zipParser.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
│
├── api/
│   └── index.ts
│
├── server.ts
├── package.json
├── vite.config.ts
├── tsconfig.json
├── vercel.json
├── .env.example
└── README.md
```

---

# 🧠 How CodeBodha Works

## Step 1: Load a Project

The user can import a project using one of the available methods:

```text
GitHub Repository
        ↓
ZIP File Upload
        ↓
Paste Code
```

---

## Step 2: Extract Project Files

The application processes the uploaded or fetched project.

For ZIP uploads:

```text
ZIP File
   ↓
JSZip Processing
   ↓
Extract Source Files
   ↓
Generate Project File Tree
```

For GitHub repositories:

```text
GitHub Repository URL
        ↓
GitHub API
        ↓
Repository Tree
        ↓
Source File Extraction
```

---

## Step 3: Analyze the Codebase

The frontend sends project information to the backend API.

```text
React Frontend
      ↓
POST /api/analyze
      ↓
Express Backend
      ↓
Gemini AI
      ↓
Structured Project Analysis
```

The backend intelligently prioritizes important files such as:

* `package.json`
* Application entry points
* API files
* Routes
* Controllers
* Services
* Components
* Configuration files

This prevents unnecessary files from dominating the AI analysis.

---

# 🤖 Gemini AI Integration

CodeBodha uses the Google Gemini API through the official:

```text
@google/genai
```

SDK.

The AI system is responsible for:

* Project analysis
* Architecture understanding
* File explanations
* README generation
* Interview question generation
* Codebase chat
* Security insights

---

## Model Fallback System

The backend includes a retry and fallback mechanism.

If the primary Gemini model encounters temporary issues such as:

* Rate limiting
* High demand
* Service unavailable errors
* Temporary server errors

CodeBodha attempts alternative Gemini models.

### Primary Model

```text
gemini-3.1-flash-lite
```

### Fallback Models

```text
gemini-3.7-flash

gemini-flash-latest

gemini-3.1-pro-preview
```

This improves application reliability during AI API failures.

---

# ⚙️ Installation

## Prerequisites

Before running the project, make sure you have:

* Node.js 18 or later
* npm
* A Google Gemini API key

---

## 1. Clone the Repository

```bash
git clone https://github.com/your-username/codebodha.git
```

Move into the project directory:

```bash
cd codebodha
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

You can use `.env.example` as a reference.

---

## 4. Get a Gemini API Key

Create an API key from Google AI Studio.

Go to:

```text
https://aistudio.google.com/app/apikey
```

Generate an API key and add it to your `.env` file.

Example:

```env
GEMINI_API_KEY=XXXXXXXXXXXXXXXXX
```

> ⚠️ Never commit your real API key to GitHub.

---

# ▶️ Running the Project Locally

Start the development server:

```bash
npm run dev
```

The application will start on:

```text
http://localhost:3000
```

Open the URL in your browser.

---

# 🏗 Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

---

# 📜 Available Scripts

| Command           | Description                                |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Starts the development server              |
| `npm run build`   | Builds frontend and backend for production |
| `npm start`       | Runs the production server                 |
| `npm run preview` | Previews the Vite production build         |
| `npm run lint`    | Runs TypeScript type checking              |
| `npm run clean`   | Removes generated build files              |

---

# 🌐 API Overview

The backend is built using Express.js.

The API routes are available under:

```text
/api
```

The frontend communicates with the backend using HTTP requests.

Example project analysis request:

```text
POST /api/analyze
```

Request data contains information such as:

```json
{
  "name": "Project Name",
  "description": "Project description",
  "files": [
    {
      "path": "src/App.tsx",
      "content": "..."
    }
  ]
}
```

The backend processes the files and sends them to the Gemini AI service for analysis.

---

# 🔒 Security

CodeBodha uses environment variables to protect sensitive credentials.

The Gemini API key is stored as:

```env
GEMINI_API_KEY
```

The API key should never be:

* Hardcoded in frontend code
* Uploaded to GitHub
* Shared publicly
* Added directly to client-side JavaScript

Make sure `.env` is included in `.gitignore`.

---

# ☁️ Deploying to Vercel

This project is configured for Vercel deployment.

## Step 1: Push the Project to GitHub

```bash
git add .

git commit -m "Initial commit"

git push origin main
```

---

## Step 2: Import the Repository into Vercel

Go to:

```text
https://vercel.com/new
```

Import your GitHub repository.

---

## Step 3: Add Environment Variables

Open:

```text
Project Settings
        ↓
Environment Variables
```

Add:

```text
GEMINI_API_KEY
```

Paste your Gemini API key.

---

## Step 4: Deploy

Click:

```text
Deploy
```

Vercel will automatically:

1. Install dependencies.
2. Build the Vite frontend.
3. Configure the API functions.
4. Deploy the application.

---

# 🧩 Core Application Modules

## Overview Module

Provides:

* Project summary
* Technology stack
* Important files
* General project understanding

---

## File Explorer Module

Allows users to:

* Browse project files
* View source code
* Request AI explanations
* Change explanation levels

---

## Architecture Module

Helps visualize:

* Application structure
* Module relationships
* Data flow
* Important architectural layers

---

## Dependency Module

Analyzes:

* Project packages
* Dependencies
* Library purposes
* Technology relationships

---

## README Generator

Automatically generates documentation based on the analyzed project.

---

## Interview Preparation Module

Generates project-specific interview questions and answers.

---

## Codebase Chat

Allows developers to interact with the project using natural language questions.

---

## Security Audit

Provides AI-powered insights into potential security and application health concerns.

---

# 🎯 Use Cases

CodeBodha can be useful for:

### Students

Understand academic and final-year projects.

### Developers

Quickly understand unfamiliar repositories.

### Interview Preparation

Prepare to explain personal projects during technical interviews.

### Open Source Contributors

Understand project architecture before contributing.

### Development Teams

Help new team members understand an existing codebase.

### Code Reviews

Get a high-level understanding before reviewing a large project.

---

# 🔮 Future Improvements

Possible future enhancements include:

* Persistent project history
* User authentication
* Project comparison
* Export analysis as PDF
* Export architecture diagrams
* Multi-language codebase optimization
* Database schema visualization
* Git commit history analysis
* AI-generated documentation for individual modules

---

# ⚠️ Limitations

CodeBodha relies on AI-generated analysis.

Therefore:

* Results may occasionally contain inaccuracies.
* Very large repositories may require selective analysis.
* AI responses depend on available API limits.
* Private repositories require appropriate access permissions.
* Generated security insights should not replace professional security audits.

The platform should be used as a developer assistance and learning tool.

---

# 🤝 Contributing

Contributions are welcome.

To contribute:

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.
4. Commit your changes.

```bash
git commit -m "Add your feature"
```

5. Push to your branch.

```bash
git push origin feature/your-feature-name
```

6. Open a Pull Request.

---

# 👨‍💻 Author

**Pagadala Tejarakshith**

Developer and creator of CodeBodha.

---

# ⭐ Support

If you found this project useful:

* Give the repository a ⭐ on GitHub.
* Share it with other developers.
* Provide feedback and suggestions.
* Contribute to future improvements.

---

<div align="center">

### CodeBodha

**Navigate. Understand. Master any codebase.**

Built with React, TypeScript, Express, and Google Gemini AI.

</div>
