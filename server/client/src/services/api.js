import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json"
  }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("meetmux_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const isFormData =
    typeof FormData !== "undefined" &&
    config.data &&
    (config.data instanceof FormData || config.data?.constructor?.name === "FormData");
  if (isFormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("meetmux_token");
      localStorage.removeItem("meetmux_user");
    }
    return Promise.reject(error);
  }
);

// Service exports will be handled at the end of file

export const authService = {
  login: async (payload) => (await API.post("/auth/login", payload)).data,
  register: async (payload) => (await API.post("/auth/register", payload)).data,
  me: async () => (await API.get("/users/me")).data,
  updateMe: async (payload) => (await API.put("/users/me", payload)).data
};

export const postService = {
  getPosts: async (page = 1, limit = 12) => (await API.get(`/posts?page=${page}&limit=${limit}`)).data,
  getSmartFeed: async () => (await API.get("/posts/smart")).data,
  getTrendingPosts: async () => (await API.get("/posts/trending")).data,
  createPost: async (payload) => (await API.post("/posts", payload)).data,
  likePost: async (postId) => (await API.put(`/posts/${postId}/like`)).data,
  addComment: async (postId, text) => (await API.post(`/posts/${postId}/comment`, { text })).data,
  deletePost: async (postId) => (await API.delete(`/posts/${postId}`)).data
};

export const userService = {
  getNearbyUsers: async () => (await API.get("/users/nearby")).data,
  getSuggestedUsers: async () => (await API.get("/users/suggested")).data,
  search: async (query) => (await API.get(`/users/search?q=${encodeURIComponent(query)}`)).data,
  globalSearch: async (query) => (await API.get(`/users/search/global?q=${encodeURIComponent(query)}`)).data
};

export const connectionService = {
  getConnections: async () => (await API.get("/connections")).data,
  sendConnection: async (userId) => (await API.post(`/connections/send/${userId}`)).data,
  acceptConnection: async (userId) => (await API.post(`/connections/accept/${userId}`)).data,
  rejectConnection: async (userId) => (await API.post(`/connections/reject/${userId}`)).data
};

export const searchService = {
  searchUsers: async (query) => (await API.get(`/users/search?q=${encodeURIComponent(query)}`)).data
};

export const jobService = {
  getJobs: async (mode = "") => (await API.get(`/jobs${mode ? `?mode=${encodeURIComponent(mode)}` : ""}`)).data,
  createJob: async (payload) => (await API.post("/jobs", payload)).data,
  applyJob: async (jobId) => (await API.post(`/jobs/${jobId}/apply`)).data
};

export const notificationService = {
  getNotifications: async () => (await API.get("/notifications")).data,
  markRead: async () => (await API.put("/notifications/read")).data
};

export const chatService = {
  getConversation: async (userId) => (await API.get(`/chat/${userId}`)).data,
  sendMessage: async (userId, payload) => (await API.post(`/chat/${userId}`, payload)).data
};

export const swipeService = {
  getMySwipes: async () => (await API.get("/swipes")).data,
  swipe: async (targetId, direction) => (await API.post("/swipes", { targetId, direction })).data
};

export const uploadService = {
  uploadProfilePhoto: async (file) => {
    console.log('📸 UPLOAD: Profile photo upload service called');
    console.log('📸 UPLOAD: File:', file);
    console.log('📸 UPLOAD: File name:', file.name);
    console.log('📸 UPLOAD: File size:', file.size);
    console.log('📸 UPLOAD: File type:', file.type);
    
    try {
      console.log('📸 UPLOAD: Using secure upload endpoint');
      const formData = new FormData();
      formData.append("profilePhoto", file);
      
      const response = await API.post("/secure-upload-profile", formData);
      console.log('📸 UPLOAD: Upload response:', response);
      return response.data;
    } catch (error) {
      console.log('📸 UPLOAD: Upload failed:', error);
      console.log('📸 UPLOAD: Error response:', error.response);
      throw error;
    }
  },
  uploadCoverBanner: async (file) => {
    console.log('📸 UPLOAD: Cover banner upload service called');
    console.log('📸 UPLOAD: File:', file);
    console.log('📸 UPLOAD: File name:', file.name);
    console.log('📸 UPLOAD: File size:', file.size);
    console.log('📸 UPLOAD: File type:', file.type);
    
    try {
      console.log('📸 UPLOAD: Using secure banner upload endpoint');
      const formData = new FormData();
      formData.append("coverBanner", file);
      
      const response = await API.post("/secure-upload-banner", formData);
      console.log('📸 UPLOAD: Banner upload response:', response);
      return response.data;
    } catch (error) {
      console.log('📸 UPLOAD: Banner upload failed:', error);
      console.log('📸 UPLOAD: Error response:', error.response);
      throw error;
    }
  },
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    const response = await API.post("/secure-upload-resume", formData);
    return response.data;
  }
};

export { API };

