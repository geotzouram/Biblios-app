import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";
import "./App.css";
import { AuthProvider } from "./context/AuthContext";
import DashboardLayout from "./components/DashboardLayout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Subscribers from "./pages/Subscribers";
import Insights from "./pages/Insights";
import CampaignEditor from "./pages/CampaignEditor";
import Settings from "./pages/Settings";
import PublicNewsletter from "./pages/PublicNewsletter";

function ThemeBootstrap() {
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  }, []);
  return null;
}

function App() {
  return (
    <div className="App">
      <ThemeBootstrap />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/n/:slug" element={<PublicNewsletter />} />

            <Route path="/app" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="audience" element={<Subscribers />} />
              <Route path="insights" element={<Insights />} />
              <Route path="campaigns" element={<Insights />} />
              <Route path="campaigns/:id" element={<CampaignEditor />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </div>
  );
}

export default App;
