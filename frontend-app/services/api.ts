import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getBaseUrl = () => {
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
            return `http://${window.location.hostname}:5000`;
        }
        return 'http://localhost:5000';
    }
    // สำหรับ Android/iOS ให้ใช้ IP ของเครื่อง (อัปเดตให้ตรงกับ IP ของคุณ)
    return 'http://192.168.1.125:5000';
};

export const API_URL = `${getBaseUrl()}/api`;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { username: string; email: string; password: string }) =>
        api.post('/auth/register', data),

    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),

    getProfile: () => api.get('/auth/profile'),

    updateProfile: (formData: FormData) =>
        api.put('/auth/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    getUsers: () => api.get('/auth/users'),

    getAllUsers: () => api.get('/auth/users'), // Alias for consistency
};

// Book API
export const bookAPI = {
    getAll: (params?: { category?: string; status?: string }) =>
        api.get('/books', { params }),

    getById: (id: string) => api.get(`/books/${id}`),

    create: (formData: FormData) =>
        api.post('/books', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: string, formData: FormData) =>
        api.put(`/books/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    delete: (id: string) => api.delete(`/books/${id}`),
};

// Transaction API (Borrow/Return)
export const transactionAPI = {
    getHistory: () => api.get('/transactions/history'),

    getDashboard: () => api.get('/transactions/dashboard'),

    borrow: (bookId: string, borrowDays: number) => api.post('/transactions/borrow', { bookId, borrowDays }),

    returnBook: (transactionId: string) => api.post(`/transactions/return/${transactionId}`),
};

export default api;
