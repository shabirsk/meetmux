import React, { useEffect, useState } from "react";
import { PageHeader, Skeleton, Tag } from "../components";
import { authService, connectionService, postService } from "../services/api";
import { TrendingUp, Users, Eye, FileText, Briefcase, MessageCircle } from "lucide-react";
import PostCreation from "../components/PostCreation";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [connections, setConnections] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [me, con, feed] = await Promise.all([
          authService.me(),
          connectionService.getConnections(),
          postService.getSmartFeed()
        ]);
        setProfile(me);
        setConnections(con);
        setPosts(feed?.posts || []);
      } catch (err) {
        setError("Dashboard could not load right now.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Skeleton className="h-96" />;

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="Your Professional Network" />
      {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}
      
      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          {
            label: "Profile Strength",
            value: `${profile?.stats?.profileStrength || 0}%`,
            icon: TrendingUp,
            gradient: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50 dark:bg-blue-900/20"
          },
          {
            label: "Profile Views", 
            value: profile?.stats?.profileViews || 0,
            icon: Eye,
            gradient: "from-purple-500 to-purple-600",
            bgColor: "bg-purple-50 dark:bg-purple-900/20"
          },
          {
            label: "Connections",
            value: connections?.counts?.connected || 0,
            icon: Users,
            gradient: "from-green-500 to-green-600", 
            bgColor: "bg-green-50 dark:bg-green-900/20"
          },
          {
            label: "Posts",
            value: profile?.stats?.postsCount || 0,
            icon: FileText,
            gradient: "from-orange-500 to-orange-600",
            bgColor: "bg-orange-50 dark:bg-orange-900/20"
          }
        ].map(({ label, value, icon: Icon, gradient, bgColor }, index) => (
          <div key={label} className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />
            <div className="relative p-6">
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg mb-4`}>
                <Icon className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>
      {/* Content Sections */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* AI Career Insights */}
        <section className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-300" />
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Career Insights</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
              {profile?.ai?.resumeAnalyzer || "Get personalized career recommendations based on your profile and market trends."}
            </p>
            <div className="flex flex-wrap gap-2">
              {profile?.ai?.skillGaps?.map((skill) => (
                <Tag key={skill} className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                  {skill}
                </Tag>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* Post Creation Section */}
        <section className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-300" />
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create Post</h2>
            </div>
            <PostCreation onPostCreated={(newPost) => {
              setPosts(prev => [newPost, ...prev]);
            }} />
          </div>
        </section>

        {/* Feed - Professional Network Posts */}
        <section className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-blue-500/5 group-hover:from-green-500/10 group-hover:to-blue-500/10 transition-all duration-300" />
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center text-white shadow-lg">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Professional Network Feed</h2>
            </div>
            <div className="space-y-4">
              {posts?.slice(0, 3).map((post) => (
                <div key={post._id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-lg">
                    {post.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{post.user?.name}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">{post.content}</p>
                  </div>
                </div>
              ))}
              {(!posts || posts.length === 0) && (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No posts in your network yet</p>
                </div>
              })}
            </div>
          </div>
        </section>
