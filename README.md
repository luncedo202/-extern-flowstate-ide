# Extern Flowstate IDE

🚀 **AI-powered web development IDE with live preview and one-click deployment**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-brightgreen)](https://extern-5vcy3al70-luncedoks-7540s-projects.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## ✨ Features

- 🤖 **AI Code Generation** - Generate complete websites with natural language prompts using DeepSeek API
- 👀 **Live Preview** - See your websites in real-time as you build them
- 🚀 **One-Click Deployment** - Deploy to Vercel instantly with built-in deployment tools
- 🔐 **Firebase Authentication** - Secure user accounts with Google Sign-in and email authentication
- 🎨 **Image Integration** - Drag and drop images from Unsplash or upload your own
- 💬 **AI Chat Assistant** - Get help and explanations from AI in plain English
- 📱 **Responsive Design** - Works beautifully on desktop and mobile devices
- ⚡ **Fast & Modern** - Built with Vite for lightning-fast development and builds

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: CSS-in-JS with modern design system
- **AI**: DeepSeek API for intelligent code generation
- **Authentication**: Firebase Auth with Google OAuth
- **Deployment**: Vercel with automatic deployments
- **Images**: Unsplash API integration
- **Build Tools**: Vite + TypeScript + ESLint

## 🌐 Live Demo

Try the live application: **[Extern Flowstate IDE](https://extern-5vcy3al70-luncedoks-7540s-projects.vercel.app)**

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Firebase project for authentication
- DeepSeek API key
- Unsplash API key (optional)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/YOUR_USERNAME/extern-flowstate-ide.git
cd extern-flowstate-ide
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
Create a `.env.local` file in the root directory:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

4. **Start the development server:**
```bash
npm run dev
```

5. **Open your browser:**
Navigate to `http://localhost:5173`

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎯 How to Use

1. **Sign In**: Use Google or email authentication
2. **Generate Websites**: Type natural language prompts like "Create a portfolio website"
3. **Live Preview**: Watch your website appear in real-time
4. **Add Images**: Drag images from the Unsplash panel or upload your own
5. **Deploy**: Use the built-in deployment tools to publish your site
6. **Ask Questions**: Use the AI chat for help and explanations
```bash
npm install
npm run dev
```

Open http://localhost:5173

## Export Logic
`useProjectStore.exportHtml()` converts internal element list to positioned HTML elements.

## Contributing Next
1. Add resize handles.
2. Introduce semantic layout (sections, containers, columns) vs absolute positioning.
3. Add theme system and style editor panel (fonts, colors, spacing).
4. Remote persistence & user accounts (supabase / firebase) + project listing.
5. One-click deploy (Netlify / Vercel) implementation behind Publish button.
6. AI assist (prompt -> section layout + content) using server API.

---
MVP created automatically. Iterate freely.
