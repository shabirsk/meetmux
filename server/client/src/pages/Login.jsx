import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/api";
import { Button } from "../components";

const fieldClass = "mt-2 w-full rounded-lg border px-4 py-3 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const fieldStyle = { 
  backgroundColor: 'var(--bg-primary)', 
  color: 'var(--text-primary)', 
  borderColor: 'var(--border-color)',
  '::placeholder': { color: 'var(--text-secondary)' }
};

export default function Login({ onRegister }) {
  const { authenticate } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await authService.login(form);
      authenticate(data);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section>
          <div className="mb-8 grid h-14 w-14 place-items-center rounded-lg bg-white text-2xl font-black text-slate-950">M</div>
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-emerald-300">MeetMux</p>
          <h1 className="max-w-2xl text-5xl font-black leading-tight sm:text-6xl">
            Social feed, smart matches, real connections.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
            Discover people nearby, connect through shared interests, and build a network that feels more human than a contact list.
          </p>
        </section>

        <section className="rounded-lg bg-white p-6 text-slate-950 shadow-2xl sm:p-8">
          <h2 className="text-2xl font-black">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to your MeetMux account.</p>

          {error && <div className="mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-bold">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className={fieldClass}
                style={fieldStyle}
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                className={fieldClass}
                style={fieldStyle}
                placeholder="Enter your password"
                required
              />
            </label>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to MeetMux?{" "}
            <button onClick={onRegister} className="font-bold text-indigo-600 hover:underline">
              Create an account
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
