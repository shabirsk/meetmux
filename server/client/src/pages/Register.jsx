import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/api";
import { Button, Tag } from "../components";

const interestOptions = ["Design", "Startups", "Fitness", "Music", "Travel", "AI", "Photography", "Gaming", "Finance", "Books"];
const fieldClass = "mt-2 w-full rounded-lg border px-4 py-3 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const compactFieldClass = "rounded-lg border px-4 py-3 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

// CSS variables for consistent theming
const fieldStyle = {
  backgroundColor: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  borderColor: 'var(--border-color)'
};

export default function Register({ onLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    headline: "",
    company: "",
    skills: "",
    lat: "",
    lng: ""
  });
  const [interests, setInterests] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleInterest = (interest) => {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest]
    );
  };

  const useLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        }));
      },
      () => setError("Location permission was not granted. You can enter coordinates manually.")
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await authService.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        headline: form.headline,
        company: form.company,
        skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean),
        interests,
        location: {
          lat: Number(form.lat),
          lng: Number(form.lng)
        }
      });
      setSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        onLogin();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-xl dark:bg-slate-900 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-indigo-600">Join MeetMux</p>
            <h1 className="text-3xl font-black text-slate-950 dark:text-white">Create your profile</h1>
          </div>
          <button onClick={onLogin} className="text-sm font-bold text-indigo-600 hover:underline">Login</button>
        </div>

        {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}
        {success && (
          <div className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            ✅ Registration successful! Redirecting to login...
          </div>
        )}

        <form onSubmit={handleSubmit} className={`space-y-5 ${success ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Name</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={fieldClass} style={fieldStyle} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Email</span>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldClass} style={fieldStyle} />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Password</span>
            <input required minLength={6} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={fieldClass} style={fieldStyle} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Role</span>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={fieldClass} style={fieldStyle}>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Company / College</span>
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={fieldClass} style={fieldStyle} />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Headline</span>
            <input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className={fieldClass} style={fieldStyle} placeholder="React developer, recruiter, AI student..." />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Skills</span>
            <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className={fieldClass} style={fieldStyle} placeholder="React, Node.js, Communication" />
          </label>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Location</span>
              <button type="button" onClick={useLocation} className="text-sm font-bold text-indigo-600 hover:underline">Use my location</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required type="number" step="any" placeholder="Latitude" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} className={compactFieldClass} style={fieldStyle} />
              <input required type="number" step="any" placeholder="Longitude" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} className={compactFieldClass} style={fieldStyle} />
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">Interests</p>
            <div className="flex flex-wrap gap-2">
              {interestOptions.map((interest) => (
                <button key={interest} type="button" onClick={() => toggleInterest(interest)}>
                  <Tag className={interests.includes(interest) ? "bg-indigo-600 text-white dark:bg-indigo-500" : ""}>{interest}</Tag>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>
      </div>
    </div>
  );
}
