import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

export async function getProfile(username) {
  const response = await api.get(`/api/users/${encodeURIComponent(username)}`);

  return response.data;
}

export async function followUser(username) {
  const response = await api.post(
    `/api/users/follow/${encodeURIComponent(username)}`,
  );

  return response.data;
}

export async function unfollowUser(username) {
  const response = await api.delete(
    `/api/users/follow/${encodeURIComponent(username)}`,
  );

  return response.data;
}

export async function updateMyProfile(formData) {
  const response = await api.patch("/api/users/me", formData);

  return response.data;
}
