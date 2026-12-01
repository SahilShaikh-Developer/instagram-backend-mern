import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

export async function searchUsers(q) {
  const response = await api.get("/api/users/search", {
    params: { q },
  });

  return response.data;
}
