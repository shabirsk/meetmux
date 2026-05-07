import React, { useState } from "react";
import { Avatar, Button, EmptyState, PageHeader, Tag } from "../components";
import { connectionService, userService } from "../services/api";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [globalResults, setGlobalResults] = useState({ users: [], posts: [], jobs: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runSearch = async (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const [network, global] = await Promise.all([
        userService.search(query),
        userService.globalSearch(query)
      ]);
      setResults(network);
      setGlobalResults(global);
    } catch (err) {
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const connect = async (userId) => {
    await connectionService.sendConnection(userId);
    setResults((current) =>
      current.map((user) => user._id === userId ? { ...user, connectionLevel: "Requested" } : user)
    );
  };

  return (
    <div>
      <PageHeader eyebrow="Search" title="Find people by name, skills, or company" />
      <form onSubmit={runSearch} className="mb-6 flex gap-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          placeholder="Search React, Google, shaik..."
        />
        <Button disabled={loading}>{loading ? "Searching..." : "Search"}</Button>
      </form>
      {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}

      {results.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((user) => (
            <article key={user._id} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-4">
                <Avatar name={user.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-slate-950 dark:text-white">{user.name}</h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{user.connectionLevel}</span>
                  </div>
                  <p className="text-sm text-slate-500">{user.headline || user.company || user.email}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {user.skills?.slice(0, 4).map((skill) => <Tag key={skill}>{skill}</Tag>)}
                  </div>
                </div>
              </div>
              {user.connectionLevel === "2nd" && <Button className="mt-4 w-full" onClick={() => connect(user._id)}>Connect</Button>}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="Search your network" body="Results are limited to you, your 1st degree, and 2nd degree network." />
      )}

      {(globalResults.posts?.length || globalResults.jobs?.length) ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Global posts</h3>
            <div className="mt-3 space-y-3">
              {globalResults.posts?.slice(0, 5).map((post) => (
                <div key={post._id} className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-950">
                  <p className="font-bold text-slate-900 dark:text-white">{post.user?.name}</p>
                  <p className="line-clamp-2 text-slate-600 dark:text-slate-300">{post.content}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">Global jobs</h3>
            <div className="mt-3 space-y-3">
              {globalResults.jobs?.slice(0, 5).map((job) => (
                <div key={job._id} className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-950">
                  <p className="font-bold text-slate-900 dark:text-white">{job.title}</p>
                  <p className="text-slate-600 dark:text-slate-300">{job.company} • {job.type}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
