import React, { useMemo, useState } from "react";
import { Avatar, Button } from "./index";
import { postService } from "../services/api";

export default function PostCard({ post, currentUserId, onUpdate, onDelete }) {
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [shared, setShared] = useState(false);
  // Used to mimic LinkedIn-style feed sizing: container height follows `aspect-ratio`.
  const [mediaAspectRatio, setMediaAspectRatio] = useState("16 / 9");

  const liked = useMemo(
    () => post.likes?.some((id) => (id?._id || id)?.toString() === currentUserId),
    [post.likes, currentUserId]
  );

  const isOwner = (post.user?._id || post.user)?.toString() === currentUserId;
  const mediaType = post.mediaType || (post.video ? "video" : post.image ? "image" : "");
  const mediaUrl = mediaType === "video" ? post.video : post.image;

  const handleImageLoad = (event) => {
    const img = event.currentTarget;
    const { naturalWidth, naturalHeight } = img || {};
    if (naturalWidth && naturalHeight) {
      setMediaAspectRatio(`${naturalWidth} / ${naturalHeight}`);
    }
  };

  const handleVideoLoadedMetadata = (event) => {
    const video = event.currentTarget;
    const { videoWidth, videoHeight } = video || {};
    if (videoWidth && videoHeight) {
      setMediaAspectRatio(`${videoWidth} / ${videoHeight}`);
    }
  };

  const updatePost = (nextPost) => onUpdate?.(nextPost);
  const showHeart = () => {
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 650);
  };

  const handleLike = async (forceLike = false) => {
    if (forceLike && liked) return;

    const original = post;
    const nextLiked = forceLike ? true : !liked;
    const optimisticLikes = nextLiked
      ? [...(post.likes || []), currentUserId]
      : (post.likes || []).filter((id) => (id?._id || id)?.toString() !== currentUserId);

    const uniqueLikes = optimisticLikes.filter((item, index, list) => {
      const id = (item?._id || item)?.toString();
      return list.findIndex((next) => (next?._id || next)?.toString() === id) === index;
    });

    if (nextLiked) showHeart();
    updatePost({ ...post, likes: uniqueLikes });

    try {
      const data = await postService.likePost(post._id);
      const serverLiked = data.post?.likes?.some((id) => (id?._id || id)?.toString() === currentUserId);

      if (forceLike && !serverLiked) {
        const retry = await postService.likePost(post._id);
        updatePost(retry.post);
      } else {
        updatePost(data.post);
      }
    } catch (err) {
      updatePost(original);
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;

    const text = comment.trim();
    const optimisticComment = {
      _id: `temp-${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
      user: { _id: currentUserId, name: "You" }
    };

    setSubmitting(true);
    updatePost({ ...post, comments: [...(post.comments || []), optimisticComment] });

    try {
      const nextPost = await postService.addComment(post._id, text);
      updatePost(nextPost);
      setComment("");
    } catch (err) {
      updatePost(post);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this post permanently?");
    if (!confirmed) return;

    setDeleting(true);
    try {
      await postService.deletePost(post._id);
      onDelete?.(post._id);
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = async () => {
    const shareText = `${post.user?.name || "MeetMux"} on MeetMux: ${post.content}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "MeetMux post", text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1500);
    } catch (err) {
      setShared(false);
    }
  };

  return (
    <article className="card overflow-hidden">
      <div className="flex items-start justify-between gap-4 p-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={post.user?.name} />
          <div className="min-w-0">
            <p className="truncate font-bold" style={{ color: 'var(--text-primary)' }}>{post.user?.name || "MeetMux User"}</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {post.createdAt ? new Date(post.createdAt).toLocaleString() : "Just now"}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="btn btn-secondary px-3 py-1.5 text-xs"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>

      <div className="px-6 pb-6">
        <p className="whitespace-pre-wrap text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>{post.content}</p>
      </div>

      {mediaUrl && (
        <div className="relative rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }} onDoubleClick={() => handleLike(true)}>
          <div className="w-full overflow-hidden bg-black/10" style={{ aspectRatio: mediaAspectRatio }}>
            {mediaType === "video" ? (
              <video
                src={mediaUrl}
                controls
                playsInline
                className="h-full w-full object-cover"
                onLoadedMetadata={handleVideoLoadedMetadata}
              />
            ) : (
              <img
                src={mediaUrl}
                alt=""
                className="h-full w-full object-cover transition-all duration-200 hover:scale-105"
                onLoad={handleImageLoad}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            )}
          </div>

          {heartBurst && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="heart-pop text-7xl drop-shadow-lg" style={{ color: 'var(--error, #ef4444)' }}>♥</span>
            </div>
          )}
        </div>
      )}

      {!mediaUrl && heartBurst && (
        <div className="pointer-events-none grid place-items-center py-3">
          <span className="heart-pop text-5xl" style={{ color: 'var(--error, #ef4444)' }}>♥</span>
        </div>
      )}

      <div className="flex items-center justify-between border-t px-6 py-4" style={{ borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleLike(false)}
            className={`${liked ? "like-pulse " : ""}grid h-10 w-10 place-items-center rounded-full text-xl transition-all duration-200 active:scale-90`}
            style={{
              backgroundColor: liked ? 'var(--error, #ef4444)' : 'var(--bg-tertiary)',
              color: liked ? 'var(--error, #ef4444)' : 'var(--text-secondary)'
            }}
            aria-label={liked ? "Unlike post" : "Like post"}
          >
            {liked ? "♥" : "♡"}
          </button>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{post.likes?.length || 0} likes</p>
            {liked && <p className="text-xs font-semibold" style={{ color: 'var(--error, #ef4444)' }}>You liked this</p>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{post.comments?.length || 0} comments</span>
          <button onClick={handleShare} className="btn btn-secondary px-3 py-1.5 text-sm">
            {shared ? "Shared" : "Share"}
          </button>
        </div>
      </div>

      <div className="space-y-4 border-t p-6" style={{ borderColor: 'var(--border-color)' }}>
        {post.comments?.slice(-4).map((item) => (
          <div key={item._id || `${item.user?._id}-${item.createdAt}`} className="flex gap-3 text-sm">
            <Avatar name={item.user?.name} size="sm" />
            <div className="min-w-0 rounded-xl px-4 py-3" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{item.user?.name || "Member"}</p>
                <p className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {item.createdAt ? new Date(item.createdAt).toLocaleString() : "Just now"}
                </p>
              </div>
              <p className="break-words leading-relaxed" style={{ color: 'var(--text-primary)' }}>{item.text}</p>
            </div>
          </div>
        ))}

        <form onSubmit={handleComment} className="flex gap-3 mt-4">
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="input-field"
            placeholder="Add a comment"
          />
          <Button disabled={submitting || !comment.trim()} className="px-4">
            Post
          </Button>
        </form>
      </div>
    </article>
  );
}
