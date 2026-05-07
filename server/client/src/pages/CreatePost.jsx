import React, { useState } from "react";
import { Button, PageHeader, Tag } from "../components";
import { postService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fieldClass = "mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400";

export default function CreatePost({ onCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("image");
  const [interests, setInterests] = useState(user?.interests || []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const removeInterest = (interest) => {
    setInterests((current) => current.filter((item) => item !== interest));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = mediaFile ? new FormData() : {};
      if (mediaFile) {
        payload.append("content", content);
        payload.append("media", mediaFile);
        payload.append("mediaType", mediaType);
        payload.append("interests", interests.join(","));
        payload.append("location", user?.location ? `${user.location.lat},${user.location.lng}` : "");
      } else {
        payload.content = content;
        payload.mediaUrl = mediaUrl;
        payload.mediaType = mediaUrl ? mediaType : "";
        payload.interests = interests;
        payload.location = user?.location ? `${user.location.lat},${user.location.lng}` : "";
      }

      await postService.createPost(payload);
      setContent("");
      setMediaFile(null);
      setMediaUrl("");
      onCreated?.();
    } catch (err) {
      setError(err.response?.data?.message || "Could not publish your post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Create" title="Share an update" />
      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}
        <label className="block">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Post content</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={7}
            maxLength={500}
            className={`${fieldClass} resize-none`}
            placeholder="What are you building, learning, attending, or looking for?"
            required
          />
        </label>
        <div className="mt-2 text-right text-xs font-semibold text-slate-400">{content.length}/500</div>

        <label className="mt-4 block">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Media (file upload or URL)</span>
          <div className="mt-2 inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {["image", "video"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setMediaType(type)}
                className={`rounded-md px-3 py-1.5 text-sm font-bold capitalize ${
                  mediaType === type
                    ? "bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white"
                    : "text-slate-500"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            <span className="truncate">{mediaFile?.name || "Choose image/video file"}</span>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(event) => setMediaFile(event.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          <input
            value={mediaUrl}
            onChange={(event) => setMediaUrl(event.target.value)}
            className={fieldClass}
            placeholder={mediaFile ? "File selected (URL not required)" : mediaType === "video" ? "Fallback URL: https://.../video.mp4" : "Fallback URL: https://.../image.jpg"}
            disabled={Boolean(mediaFile)}
          />
        </label>

        {interests.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">Post interests</p>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest) => (
                <button key={interest} type="button" onClick={() => removeInterest(interest)}>
                  <Tag>{interest} x</Tag>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button disabled={loading || (!content.trim() && !mediaFile && !mediaUrl.trim())}>{loading ? "Publishing..." : "Publish post"}</Button>
        </div>
      </form>
    </div>
  );
}
