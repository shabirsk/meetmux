import React, { useState } from "react";
import { Button, Tag } from "./index";
import { Image, Video, Globe, Users, Lock, Eye } from "lucide-react";

export default function PostCreation({ onPostCreated }) {
  const [formData, setFormData] = useState({
    content: "",
    visibility: "public",
    interests: [],
    mediaType: "",
    mediaUrl: "",
    file: null
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!validTypes.includes(file.type)) {
        setError(`Invalid file type. Please use: ${validTypes.join(', ')}`);
        return;
      }
      
      if (file.size > maxSize) {
        setError('File size must be less than 10MB');
        return;
      }
      
      // Set media type based on file
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      
      setFormData(prev => ({
        ...prev,
        file,
        mediaType
      }));
      setError("");
    }
  };

  const handleMediaUrlChange = (e) => {
    setFormData(prev => ({ ...prev, mediaUrl: e.target.value }));
  };

  const handleInterestChange = (e) => {
    const interests = e.target.value.split(',').map(item => item.trim()).filter(Boolean);
    setFormData(prev => ({ ...prev, interests }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const submitData = new FormData();
      
      // Add text content
      if (formData.content) {
        submitData.append('content', formData.content);
      }
      
      // Add privacy setting
      submitData.append('visibility', formData.visibility);
      
      // Add interests
      if (formData.interests.length > 0) {
        submitData.append('interests', formData.interests);
      }
      
      // Add file if selected
      if (formData.file) {
        submitData.append('media', formData.file);
      }
      
      // Add media URL if provided
      if (formData.mediaUrl) {
        submitData.append('mediaUrl', formData.mediaUrl);
      }

      // Call the post creation API using proper service
      const response = await postService.createPost({
        content: formData.content,
        visibility: formData.visibility,
        interests: formData.interests,
        media: formData.file,
        mediaUrl: formData.mediaUrl
      });

      if (response.error) {
        setError(response.message || 'Failed to create post');
      } else {
        onPostCreated(response);
        setFormData({
          content: "",
          visibility: "public",
          interests: [],
          mediaType: "",
          mediaUrl: "",
          file: null
        });
      }
    } catch (err) {
      setError(err.message || 'An error occurred while creating post');
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearMedia = () => {
    setFormData(prev => ({ ...prev, file: null, mediaType: "", mediaUrl: "" }));
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
            <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-transparent bg-clip-text text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              Create Post
            </span>
          </h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-800 dark:text-red-200 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Content Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                What's on your mind?
              </label>
              <textarea
                value={formData.content}
                onChange={handleInputChange}
                name="content"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white resize-none"
                placeholder="Share your thoughts, achievements, or professional updates..."
              />
            </div>

            {/* Privacy Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Users className="inline w-4 h-4 mr-2" />
                  Who can see this post?
                </label>
                <select
                  value={formData.visibility}
                  onChange={handleInputChange}
                  name="visibility"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="public">
                    🌍 Public - Everyone can see
                  </option>
                  <option value="connections">
                    🔗 Connections - Only your connections can see
                  </option>
                  <option value="private">
                    👤 Private - Only you can see
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Globe className="inline w-4 h-4 mr-2" />
                  Interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.interests.join(', ')}
                  onChange={handleInterestChange}
                  name="interests"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Web Development, React, Design, Marketing..."
                />
              </div>
            </div>

            {/* Media Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Image className="inline w-4 h-4 mr-2" />
                Add Media (Image/Video)
              </label>
              
              <div className="space-y-4">
                {/* File Upload */}
                <div>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*,video/*"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white file:mr-4 file:text-gray-500 file:dark:text-gray-400"
                  />
                  {formData.file && (
                    <div className="mt-2 flex items-center gap-4">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Selected: {formData.file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Size: {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={clearMedia}
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>

                {/* Media URL Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Video className="inline w-4 h-4 mr-2" />
                    Or add media URL
                  </label>
                  <input
                    type="url"
                    value={formData.mediaUrl}
                    onChange={handleMediaUrlChange}
                    name="mediaUrl"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isSubmitting || (!formData.content.trim() && !formData.file && !formData.mediaUrl)}
                className="px-8 py-3"
              >
                {isSubmitting ? 'Publishing...' : 'Publish Post'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
