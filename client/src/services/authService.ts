// SafeSphere AI - Auth Service

import api from './api';
import type { User, AuthTokens, LoginRequest, RegisterRequest, ApiResponse } from '../types';

const TOKEN_KEY = 'safesphere_tokens';
const USER_KEY = 'safesphere_user';

export const authService = {
  async login(credentials: LoginRequest): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>(
      '/auth/login',
      credentials
    );
    const { user, tokens } = response.data.data;
    authService.storeTokens(tokens);
    authService.storeUser(user);
    return { user, tokens };
  },

  async register(data: RegisterRequest): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>(
      '/auth/register',
      data
    );
    const { user, tokens } = response.data.data;
    authService.storeTokens(tokens);
    authService.storeUser(user);
    return { user, tokens };
  },

  async refreshToken(): Promise<AuthTokens> {
    const tokens = authService.getTokens();
    if (!tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }
    const response = await api.post<ApiResponse<AuthTokens>>('/auth/refresh', {
      refreshToken: tokens.refreshToken,
    });
    const newTokens = response.data.data;
    authService.storeTokens(newTokens);
    return newTokens;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continue with local cleanup even if API call fails
    } finally {
      authService.clearStorage();
    }
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    const user = response.data.data;
    authService.storeUser(user);
    return user;
  },

  storeTokens(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  },

  getTokens(): AuthTokens | null {
    const data = localStorage.getItem(TOKEN_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data) as AuthTokens;
    } catch {
      return null;
    }
  },

  storeUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  getStoredUser(): User | null {
    const data = localStorage.getItem(USER_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data) as User;
    } catch {
      return null;
    }
  },

  clearStorage(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isAuthenticated(): boolean {
    return !!authService.getTokens()?.accessToken;
  },
};

export default authService;
