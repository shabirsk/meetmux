import React, { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Feed from "./pages/Feed";
import Nearby from "./pages/Nearby";
import CreatePost from "./pages/CreatePost";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Settings from "./pages/Settings";
import Jobs from "./pages/Jobs";
import Search from "./pages/Search";
import Notifications from "./pages/Notifications";
import Dashboard from "./pages/Dashboard";
import { Skeleton } from "./components";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("MeetMux render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center px-4" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
          <div className="max-w-lg rounded-lg border p-6 text-center shadow-sm" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <h1 className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>Something went wrong</h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Please refresh the page. If the issue continues, clear browser site data for this app and reopen it.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppShell() {
  const { token, user, loading } = useAuth();
  const [authPage, setAuthPage] = useState("login");
  const [currentPage, setCurrentPage] = useState("feed");

  useEffect(() => {
    const theme = localStorage.getItem("meetmux_theme");
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = theme ? theme === "dark" : Boolean(prefersDark);

    document.documentElement.classList.toggle("dark", shouldUseDark);
    document.body.classList.toggle("dark", shouldUseDark);
    if (!theme) localStorage.setItem("meetmux_theme", shouldUseDark ? "dark" : "light");
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <Skeleton className="h-20 w-72" />
      </div>
    );
  }

  if (!token) {
    return authPage === "login" ? (
      <Login onRegister={() => setAuthPage("register")} />
    ) : (
      <Register onLogin={() => setAuthPage("login")} />
    );
  }

  const pages = {
    dashboard: <Dashboard />,
    feed: <Feed onCreate={() => setCurrentPage("create")} />,
    search: <Search />,
    matches: <Nearby />,
    jobs: <Jobs />,
    create: <CreatePost onCreated={() => setCurrentPage("feed")} />,
    profile: <Profile />,
    chat: <Chat />,
    notifications: <Notifications />,
    settings: <Settings />
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} user={user} />
      <main className="mx-auto max-w-7xl px-4 pt-20 md:pt-16 pb-20 md:pb-8">
        <div className={currentPage === "feed" ? "mx-auto max-w-2xl" : ""}>
          {pages[currentPage] || pages.feed}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </AppErrorBoundary>
  );
}
