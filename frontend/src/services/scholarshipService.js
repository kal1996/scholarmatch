import api from "../api";

export async function getScholarships() {
  const response = await api.get("/scholarships");
  return response.data;
}