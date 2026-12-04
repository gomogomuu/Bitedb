import api from "./api";

export function register(data) {
  // data: { username, email, password }
  return api.post("/register", data);
}

export function login(data) {
  // data: { email, password }
  return api.post("/login", data);
}
