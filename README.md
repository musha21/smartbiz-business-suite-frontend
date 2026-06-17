# SmartBiz Web

Welcome to the frontend repository for the **SmartBiz Owner Web** application. This project is built using modern frontend technologies designed for performance, maintainability, and exceptional user experience.

## 🚀 Tech Stack

### Core Framework
* **React (v19)**: The core UI library.
* **Vite (v7)**: Extremely fast development server and bundler.
* **TypeScript**: Provides static typing (configured in the repository).

### Styling & UI
* **Tailwind CSS (v4)**: Utility-first CSS framework for custom styling.
* **Material UI (MUI v7)**: Component library used for pre-built UI elements and icons (powered by Emotion).
* **Lucide React**: Modern, clean SVG icons.

### State Management & Data Fetching
* **Zustand**: A lightweight, fast state management solution for global client state.
* **TanStack React Query (v5)**: Powerful asynchronous state management, perfect for handling API requests, caching, and data synchronization.
* **Axios**: HTTP client for making API calls to your backend.

### Routing & Forms
* **React Router DOM (v7)**: Handles navigation and routing between different pages in your app.
* **React Hook Form**: Performant, flexible, and extensible forms with easy-to-use validation.
* **Zod**: TypeScript-first schema declaration and validation library (used alongside React Hook Form for robust form validation).

### Specialized Features
* **Recharts**: Used for rendering interactive charts and data visualizations.
* **Three.js / React Three Fiber / Spline**: Used for rendering 3D graphics and interactive 3D assets in the browser.
* **jsPDF & html2canvas**: Used to generate and download PDF documents directly from HTML elements in the browser (likely for invoices, reports, or purchase orders).
* **Date-fns**: Modern JavaScript date utility library.
* **React Toastify**: Used for popping up notifications/alerts to the user.

## 📦 Installation & Setup

1. **Clone the repository** (if you haven't already).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Environment Variables**:
   Copy the `.env.example` file to `.env` and configure your local variables.
   ```bash
   cp .env.example .env
   ```

## 🛠️ Development

To start the local development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

The app will typically be available at `http://localhost:5173`.

## 🏗️ Building for Production

To create an optimized production build:

```bash
npm run build
```

This will generate a `dist/` directory containing the minified and optimized assets ready for deployment.

## 🧹 Linting

To check your code for formatting and syntax issues:

```bash
npm run lint
```
