import React, { useEffect, useState } from "react";
import { Button, PageHeader } from "../components";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("meetmux_theme");
    if (savedTheme) return savedTheme === "dark";
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("meetmux_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div>
      <PageHeader eyebrow="Settings" title="Account and preferences" />
      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-950">
          <div>
            <p className="font-bold text-slate-950 dark:text-white">Dark mode</p>
            <p className="text-sm text-slate-500">Switch the product theme.</p>
          </div>
          <button
            type="button"
            aria-pressed={darkMode}
            aria-label="Toggle dark mode"
            onClick={() => setDarkMode((value) => !value)}
            className={`relative h-8 w-14 rounded-full p-1 transition ${
              darkMode ? "bg-indigo-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`block h-6 w-6 rounded-full bg-white shadow-sm transition ${
                darkMode ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-950">
          <p className="font-bold text-slate-950 dark:text-white">{user?.name}</p>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>

        <Button variant="danger" onClick={logout}>Logout</Button>
      </section>
    </div>
  );
}
