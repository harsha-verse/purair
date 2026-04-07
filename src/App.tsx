import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useFarmStore } from "@/store/farmStore";
import AppLayout from "@/components/layout/AppLayout";
import SetupWizard from "@/pages/SetupWizard";
import Dashboard from "@/pages/Dashboard";
import InputCenter from "@/pages/InputCenter";
import Lab from "@/pages/Lab";
import Forecast from "@/pages/Forecast";
import EggLifecycle from "@/pages/EggLifecycle";
import Storage from "@/pages/Storage";
import Market from "@/pages/Market";
import ProfitEngine from "@/pages/ProfitEngine";
import Insights from "@/pages/Insights";
import Reports from "@/pages/Reports";
import Recipes from "@/pages/Recipes";
import History from "@/pages/History";
import Profile from "@/pages/Profile";
import Notifications from "@/pages/Notifications";
import NotFound from "@/pages/NotFound";
import HenCursor from "@/components/HenCursor";

const queryClient = new QueryClient();

function AppRoutes() {
  const isSetup = useFarmStore((s) => s.isSetupComplete);

  if (!isSetup) {
    return (
      <Routes>
        <Route path="*" element={<SetupWizard />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/input" element={<InputCenter />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="/forecast" element={<Forecast />} />
        <Route path="/eggs" element={<EggLifecycle />} />
        <Route path="/storage" element={<Storage />} />
        <Route path="/market" element={<Market />} />
        <Route path="/profit" element={<ProfitEngine />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/history" element={<History />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HenCursor />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
