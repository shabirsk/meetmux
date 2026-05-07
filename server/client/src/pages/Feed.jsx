import React, { useEffect, useState } from "react";
import { Button, EmptyState, PageHeader, Skeleton } from "../components";
import { postService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

export default function Feed({ onCreate }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await postService.getSmartFeed();
      setPosts(data?.posts || []);
      if (data?.message) {
        setError(data.message);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load feed right now.");
    } finally {
      setLoading(false);
    }
  };

  const handlePostUpdate = (updatedPost) => {
    setPosts((current) =>
      current.map((post) => (post._id === updatedPost?._id ? updatedPost : post))
    );
  };

  const handlePostDelete = (postId) => {
    setPosts((current) => current.filter((post) => post._id !== postId));
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader eyebrow="Home" title="Your feed" />

      {error && (
        <div className="mb-6 rounded-xl border px-6 py-4" style={{ borderColor: 'var(--error, #ef4444)', backgroundColor: 'var(--error, #ef4444)', opacity: 0.1 }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--error, #ef4444)' }}>{error}</p>
        </div>
      )}

      {posts.length === 0 ? (
        <div className="flex justify-center py-12">
          <EmptyState
            title="No posts yet"
            body="Start the conversation by creating your first post."
            action={<Button onClick={onCreate}>Create a post</Button>}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={user?._id}
              onUpdate={handlePostUpdate}
              onDelete={handlePostDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
