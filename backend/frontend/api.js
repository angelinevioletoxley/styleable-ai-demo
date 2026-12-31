// React app ke liye API client. Base URL deploy par badal dein.
export const API = "http://localhost:4000";

function userId() {
  let id = localStorage.getItem("styleable-user");
  if (!id) localStorage.setItem("styleable-user", (id = crypto.randomUUID()));
  return id;
}

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: { "X-User-Id": userId(), ...options.headers },
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body.detail === "string" ? body.detail : "Input check karein.");
  return body;
}

const form = (fields) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.append(k, v));
  return f;
};

export const fullUrl = (path) => API + path;
export const getOutfits = (category) => request(`/api/outfits${category ? `?category=${category}` : ""}`);
export const getOutfit = (id) => request(`/api/outfits/${id}`);
export const getWardrobe = () => request("/api/wardrobe");
export const addItem = ({ name, category, image }) =>
  request("/api/wardrobe", { method: "POST", body: form({ name, category, image }) });
export const deleteItem = (id) => request(`/api/wardrobe/${id}`, { method: "DELETE" });

// consent sirf tab true ho jab user ne checkbox tick kiya ho.
export async function tryOn({ person, garment, consent }) {
  const res = await request("/api/tryon", { method: "POST", body: form({ person, garment, consent }) });
  return res.resultUrl; // data URL, seedha <img src> mein lagayein
}
