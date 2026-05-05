import axios from "axios";
import * as SecureStore from "expo-secure-store";

// Base URL of your backend
export const API_URL = "http://192.168.1.104:5000"; // Android Emulator → backend

// Save token securely
export const saveToken = async (token) => {
  await SecureStore.setItemAsync("access_token", token);
};

// Get token
export const getToken = async () => {
  return await SecureStore.getItemAsync("access_token");
};

// Remove token
export const removeToken = async () => {
  await SecureStore.deleteItemAsync("access_token");
};

// Create axios instance
const instance = axios.create({
  baseURL: API_URL,
});

// Request interceptor to attach token automatically
instance.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;
