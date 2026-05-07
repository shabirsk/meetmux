import React, { useEffect, useState } from "react";
import JobCard from "../components/JobCard";
import { Button, EmptyState, PageHeader, Skeleton } from "../components";
import { jobService, connectionService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fieldClass = "rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [mode, setMode] = useState(user?.role === "student" ? "student" : "");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    company: user?.company || "",
    location: "Remote",
    type: "Internship",
    description: "",
    skills: ""
  });

  const loadJobs = async () => {
    setLoading(true);
    try {
      const jobsData = await jobService.getJobs(mode);
      
      // Fetch connection status for each job's recruiter
      if (user?.role === "student") {
        const jobsWithConnections = await Promise.all(
          jobsData.map(async (job) => {
            try {
              const connections = await connectionService.getConnections();
              const connection = connections.connected.find(c => c.user._id === job.recruiter._id) ||
                               connections.incoming.find(c => c.user._id === job.recruiter._id) ||
                               connections.outgoing.find(c => c.user._id === job.recruiter._id);
              
              return {
                ...job,
                connectionStatus: connection?.status || "none"
              };
            } catch (err) {
              return {
                ...job,
                connectionStatus: "none"
              };
            }
          })
        );
        setJobs(jobsWithConnections);
      } else {
        setJobs(jobsData);
      }
    } catch (err) {
      setError("Could not load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [mode]);

  const createJob = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const job = await jobService.createJob({
        ...form,
        skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean)
      });
      setJobs((current) => [job, ...current]);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Could not post job.");
    }
  };

  const applyJob = async (jobId) => {
    try {
      const updated = await jobService.applyJob(jobId);
      // Refresh jobs to get updated connection status
      await loadJobs();
      if (updated?.message) {
        setError(updated.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not apply right now.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Jobs"
        title={user?.role === "recruiter" ? "Recruit talent" : "Internships and roles"}
        actions={
          <div className="flex gap-2">
            {user?.role === "student" ? (
              <Button variant={mode === "student" ? "primary" : "secondary"} onClick={() => setMode((value) => value === "student" ? "" : "student")}>
                {mode === "student" ? "All jobs" : "Student mode"}
              </Button>
            ) : null}
            {user?.role === "recruiter" && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? "Close" : "Post Job"}</Button>}
          </div>
        }
      />
      {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}

      {showForm && (
        <form onSubmit={createJob} className="mb-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
          <input required className={fieldClass} placeholder="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input required className={fieldClass} placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <input className={fieldClass} placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <select className={fieldClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option>Internship</option>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
          </select>
          <input className={`md:col-span-2 ${fieldClass}`} placeholder="Skills: React, MongoDB, Communication" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          <textarea required className={`md:col-span-2 ${fieldClass}`} rows={4} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button className="md:col-span-2">Publish Job</Button>
        </form>
      )}

      {loading ? <Skeleton className="h-80" /> : jobs.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {jobs.map((job) => <JobCard key={job._id} job={job} role={user?.role} currentUserId={user?._id} onApply={applyJob} />)}
        </div>
      ) : (
        <EmptyState title="No jobs yet" body="Recruiter job posts will appear here." />
      )}
    </div>
  );
}
