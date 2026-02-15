import { axiosInstance } from "./axios";

// --- Auth API ---

export const signup = async (signupData) => {
  const response = await axiosInstance.post("/auth/signup", signupData);
  return response.data;
};

export const login = async (loginData) => {
  const response = await axiosInstance.post("/auth/login", loginData);
  return response.data;
};

export const logout = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};

export const getAuthUser = async () => {
  try {
    const res = await axiosInstance.get("/auth/me");
    return res.data;
  } catch (error) {
    console.log("Error in getAuthUser:", error);
    return null;
  }
};

// --- Bookmarks API ---

export const getBookmarks = async ({ tag, page = 1, limit = 10 }) => {
  const params = { page, limit };
  if (tag) params.tag = tag;
  const response = await axiosInstance.get("/bookmarks", { params });
  return response.data;
};

export const createBookmark = async (bookmarkData) => {
  const response = await axiosInstance.post("/bookmarks", bookmarkData);
  return response.data;
};

export const updateBookmark = async ({ id, ...bookmarkData }) => {
  const response = await axiosInstance.put(`/bookmarks/${id}`, bookmarkData);
  return response.data;
};

export const deleteBookmark = async (id) => {
  const response = await axiosInstance.delete(`/bookmarks/${id}`);
  return response.data;
};
