# PURAIR Farm OS - Poultry Intelligence

PURAIR is a comprehensive B2B web operating system and intelligence dashboard designed specifically for advanced poultry farm management and analytics. It serves to ingest operational, biological, and physical parameters from poultry farms to provide actionable insights, financial forecasts, and LSTM-based predictive intelligence.

## 🚀 Features

- **Intelligence Dashboards**: Multi-layer production matrices and dynamic financial performance tracking features.
- **True Data Data Ingestion Engine**: Native CSV processing pipeline mapping real physical/biological indicators directly into the system. Supports dropping files to securely parse and map rows.
- **Voice Recognition Integration**: Native Speech-to-Text capabilities built-in for rapid operational logging (e.g., "Produced 1500 eggs...").
- **Financial Market Analytics**: Real-time stock-market style candlestick graphs mapping egg wholesale market prices and forecasting retail liquidation windows.
- **Biological & Operational Recommendations**: Dynamic logic alerting for heat stress risks, mortality spikes, storage overload vulnerabilities, and production/drop forecasts.
- **Responsive Layout**: Designed explicitly with Tailwind CSS to offer a responsive, mobile-friendly experience anywhere on the farm.
- **Smooth Animations**: High-fidelity SVG animations and UI interactions built using Framer Motion.

## 🛠️ Technology Stack & Languages Used

This project utilizes a modern, reactive TypeScript stack to deliver high performance:

### Core Languages
- **TypeScript (`.ts`, `.tsx`)**: The primary language used throughout the application, enforcing strict typing, scalable architecture, and error-free rendering.
- **HTML5 & CSS3**: Core structural and styling foundation.

### Framework & Build Tool
- **React.js**: The core library used for rendering the user interface, utilizing components and hooks.
- **Vite**: A lightning-fast development build tool used to serve, hot-reload, and bundle the application (`npm run dev`).

### Libraries & Dependencies
- **Tailwind CSS**: A utility-first CSS framework mapped actively over standard CSS for rapid, clean interface layouts.
- **Zustand**: A small, fast, and scalable bearbones state-management solution used for the global `farmStore`.
- **React Router DOM**: Employed for mapping the seamless Single-Page-Application (SPA) navigation.
- **Recharts**: The powerful React D3-based engine drawing the dynamic ComposedCharts, AreaCharts, Candlestick shapes, and Bar diagrams on the platform.
- **Framer Motion**: Production-ready animation library providing the fluid Tawa/Omelette bouncing processing transitions, layout shifting, and page loads.
- **Lucide React**: Vector library providing simple and clean iconography interface markers.
- **Supabase (Backend Client)**: The project provides bindings and configuration mapping to Supabase for data persistence workflows.
- **Sonner / UI Toaster**: Used to provide beautiful notification toasts mapping to system state changes.

## 💻 Getting Started locally

1. Ensure [Node.js](https://nodejs.org) is installed.
2. In the root directory, run:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access naturally in your browser at `http://localhost:8080/` (or whichever port Vite routes you to) or on your mobile device via the network mapping provided in the terminal output.

## 📁 Source Code Overview

- `src/components`: Contains modular React pieces like dynamic inputs, navigation bars (`TopBar`), and transition animations.
- `src/lib`: Core intelligence backend modules including the Data Agents, Price Prediction Engines, Analytics Pipelines, and API interfaces.
- `src/pages`: Distinct isolated routing views for Dashboards, Input Centers, Market screens, Storage tracking, etc. Let React Router effortlessly swap these views.
- `src/store`: Home to the central persistent `Zustand` memory footprint holding all operational datasets across the entire application runtime. 

***
*Built to transform generic poultry operations into predictive B2B intelligence setups.*
