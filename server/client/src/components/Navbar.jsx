import React, { useState, useEffect } from "react";
import { Avatar } from "./index";
import { useAuth } from "../context/AuthContext";
import { 
  Home, 
  Search, 
  Plus, 
  MessageCircle, 
  User, 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Bell, 
  Settings,
  Sun,
  Moon,
  LogOut,
  ChevronDown
} from "lucide-react";

// Desktop navigation items
const desktopNavItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "network", label: "Network", icon: Users },
  { id: "jobs", label: "Jobs", icon: Briefcase },
  { id: "messages", label: "Messages", icon: MessageCircle }
];

// Mobile navigation items (clean 5-item layout)
const mobileNavItems = [
  { id: "dashboard", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "create", label: "Create", icon: Plus, isCenter: true },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "profile", label: "Profile", icon: User }
];

export default function Navbar({ currentPage, onNavigate, user }) {
  const { logout } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [notifications, setNotifications] = useState(3); // Mock notification count
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem("meetmux_theme");
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = theme ? theme === "dark" : Boolean(prefersDark);
    setIsDark(shouldUseDark);
    
    // Apply dark class on component mount
    if (shouldUseDark) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfileDropdown && !event.target.closest('.profile-dropdown')) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileDropdown]);

  const toggleDarkMode = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    localStorage.setItem("meetmux_theme", newIsDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", newIsDark);
    document.body.classList.toggle("dark", newIsDark);
  };

  return (
    <>
      {/* Desktop Navigation - Only show on medium screens and up */}
      <nav className="hidden md:flex fixed left-0 right-0 top-0 z-50 border-b backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 shadow-lg transition-all duration-300">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          {/* Logo */}
          <button 
            onClick={() => onNavigate("dashboard")} 
            className="flex items-center gap-3 group transition-all duration-200 hover:scale-105"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl text-lg font-black text-white shadow-lg transition-all duration-200 group-hover:scale-110 group-hover:shadow-xl bg-gradient-to-br from-blue-600 to-purple-600">
              M
            </div>
            <div className="text-left">
              <p className="text-xl font-bold text-gray-900 dark:text-white">MeetMux</p>
              <p className="-mt-1 text-xs font-medium text-gray-600 dark:text-gray-400">Professional Network</p>
            </div>
          </button>

          {/* Center Menu */}
          <div className="hidden lg:flex items-center gap-1 rounded-2xl bg-gray-100 dark:bg-gray-800 p-1 shadow-inner">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id || 
                (item.id === "network" && currentPage === "matches") ||
                (item.id === "messages" && currentPage === "chat");
              
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(
                    item.id === "network" ? "matches" : 
                    item.id === "messages" ? "chat" : 
                    item.id
                  )}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" 
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-700/50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button 
              onClick={() => onNavigate("notifications")}
              className="relative p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 hover:scale-105"
            >
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 hover:scale-105"
              title="Toggle dark mode"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Profile with Dropdown */}
            <div className="relative profile-dropdown">
              <button 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 hover:scale-105"
              >
                <div className="hidden text-right lg:block">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name || "Member"}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{user?.headline || "Professional"}</p>
                </div>
                <Avatar name={user?.name} size="sm" />
                <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <button
                    onClick={() => {
                      onNavigate("profile");
                      setShowProfileDropdown(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <User className="h-4 w-4" />
                    View Profile
                  </button>
                  <button
                    onClick={() => {
                      onNavigate("settings");
                      setShowProfileDropdown(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>
                  <hr className="my-2 border-gray-200 dark:border-gray-700" />
                  <button
                    onClick={() => {
                      logout();
                      setShowProfileDropdown(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation - Only show on small screens */}
      <nav className="fixed left-0 right-0 bottom-0 z-50 border-t backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 shadow-2xl md:hidden">
        <div className="flex items-center justify-around px-2 py-2">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id || 
              (item.id === "profile" && currentPage === "profile") ||
              (item.id === "chat" && currentPage === "chat");
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-200 ${
                  item.isCenter 
                    ? "bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg scale-110" 
                    : isActive
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                } ${!item.isCenter && "hover:scale-105"}`}
              >
                <Icon className={`h-5 w-5 ${item.isCenter ? "h-6 w-6" : ""}`} />
                <span className={`text-xs font-medium mt-1 ${item.isCenter ? "text-white" : ""}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Top Bar - Only show on small screens */}
      <nav className="fixed left-0 right-0 top-0 z-40 border-b backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 shadow-lg md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => onNavigate("dashboard")} 
            className="flex items-center gap-2"
          >
            <div className="grid h-8 w-8 place-items-center rounded-lg text-sm font-black text-white bg-gradient-to-br from-blue-600 to-purple-600">
              M
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">MeetMux</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button 
              onClick={() => onNavigate("notifications")}
              className="relative p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Bell className="h-4 w-4" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>
            
            {/* Mobile Logout */}
            <button 
              onClick={logout}
              className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
