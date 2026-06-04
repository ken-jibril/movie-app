import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

// Base URL for the Jellyfin/Emby server - will be set per server instance
let baseUrl = '';
let accessToken = '';
let userId = '';
let deviceId = 'jellyfin-mobile-client';

// Generate a device ID if not already stored
const getOrCreateDeviceId = async () => {
  let storedDeviceId = await SecureStore.getItemAsync('deviceId');
  if (!storedDeviceId) {
    // Generate a random device ID
    storedDeviceId = 'jellyfin-' + Math.random().toString(36).substr(2, 9);
    await SecureStore.setItemAsync('deviceId', storedDeviceId);
  }
  return storedDeviceId;
};

// Initialize the service with server credentials
export const initializeService = async (serverUrl, username, password) => {
  baseUrl = serverUrl.endsWith('/') ? serverUrl.slice(0, -1) : serverUrl;
  deviceId = await getOrCreateDeviceId();
  
  try {
    // Authenticate with the server
    const response = await axios.post(`${baseUrl}/Users/AuthenticateByName`, {
      Username: username,
      Password: password,
    });
    
    accessToken = response.data.AccessToken;
    userId = response.data.User.Id;
    
    // Store credentials securely
    await SecureStore.setItemAsync('serverUrl', baseUrl);
    await SecureStore.setItemAsync('username', username);
    // Note: We don't store the password for security reasons
    await SecureStore.setItemAsync('accessToken', accessToken);
    await SecureStore.setItemAsync('userId', userId);
    
    return { success: true, user: response.data.User };
  } catch (error) {
    console.error('Jellyfin authentication error:', error);
    throw new Error('Failed to authenticate with server');
  }
};

// Load stored credentials
export const loadCredentials = async () => {
  try {
    const serverUrl = await SecureStore.getItemAsync('serverUrl');
    const username = await SecureStore.getItemAsync('username');
    const accessToken = await SecureStore.getItemAsync('accessToken');
    const userId = await SecureStore.getItemAsync('userId');
    
    if (serverUrl && username && accessToken && userId) {
      baseUrl = serverUrl;
      // Note: In a real app, you might want to refresh the token here
      // For now, we'll assume the token is still valid
      return { serverUrl, username, accessToken, userId };
    }
    return null;
  } catch (error) {
    console.error('Error loading credentials:', error);
    return null;
  }
};

// Clear stored credentials
export const clearCredentials = async () => {
  await SecureStore.deleteItemAsync('serverUrl');
  await SecureStore.deleteItemAsync('username');
  await SecureStore.deleteItemAsync('accessToken');
  await SecureStore.deleteItemAsync('userId');
  baseUrl = '';
  accessToken = '';
  userId = '';
};

// Make authenticated API requests
const apiClient = axios.create({
  timeout: 10000,
});

// Add request interceptor to attach auth token
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) {
    config.headers.Authorization = `MediaBrowser Token="${token}"`;
  }
  return config;
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      throw new Error('Network error - please check your connection');
    }
    
    // Handle authentication errors
    if (error.response.status === 401) {
      throw new Error('Authentication failed - please log in again');
    }
    
    // Handle server errors
    if (error.response.status >= 500) {
      throw new Error('Server error - please try again later');
    }
    
    // Handle other errors
    throw new Error(error.response.data?.error?.Message || error.message || 'An unknown error occurred');
  }
);

// Get movie library
export const getMovieLibrary = async (sortBy = 'ProductionYear', sortOrder = 'Descending') => {
  try {
    const response = await apiClient.get(`${baseUrl}/Users/${userId}/Items`, {
      params: {
        IncludeItemTypes: 'Movie',
        Recursive: true,
        SortBy: sortBy,
        SortOrder: sortOrder,
        Fields: 'PrimaryImageAspectRatio,Overview,Genres,ProductionYear,RunTimeTicks,CommunityRating,OfficialRating',
        Limit: 100,
      },
    });
    return response.data.Items;
  } catch (error) {
    console.error('Error fetching movie library:', error);
    throw error;
  }
};

// Get movie details
export const getMovieDetails = async (movieId) => {
  try {
    const response = await apiClient.get(`${baseUrl}/Items/${movieId}`, {
      params: {
        Fields: 'PrimaryImageAspectRatio,Overview,Genres,ProductionYear,RunTimeTicks,CommunityRating,OfficialRating,People,Studios,PremiereDate',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw error;
  }
};

// Get movie stream URL
export const getMovieStreamUrl = async (movieId, videoCodec = 'h264', audioCodec = 'aac', container = 'mp4') => {
  try {
    const response = await apiClient.get(`${baseUrl}/Items/${movieId}/Download`, {
      params: {
        VideoCodec: videoCodec,
        AudioCodec: audioCodec,
        Container: container,
        TranscodingMaxAudioChannels: 2,
        TranscodingAudioBitrate: 192000,
        TranscodingVideoBitrate: 10000000, // 10 Mbps
      },
      responseType: 'stream',
    });
    // Return the URL for the blob (in a real app, you'd create an object URL)
    // For now, we'll return the response data which contains the stream
    return response.data;
  } catch (error) {
    console.error('Error getting movie stream:', error);
    throw error;
  }
};

// Search movies
export const searchMovies = async (searchTerm) => {
  try {
    const response = await apiClient.get(`${baseUrl}/Users/${userId}/Items`, {
      params: {
        IncludeItemTypes: 'Movie',
        Recursive: true,
        SearchTerm: searchTerm,
        SortBy: 'ProductionYear',
        SortOrder: 'Descending',
        Fields: 'PrimaryImageAspectRatio,Overview,Genres,ProductionYear',
        Limit: 20,
      },
    });
    return response.data.Items;
  } catch (error) {
    console.error('Error searching movies:', error);
    throw error;
  }
};

// Get download URL for offline viewing
export const getDownloadUrl = async (movieId) => {
  try {
    // Check if server allows downloads (this would require checking server settings)
    // For now, we'll return the same URL as streaming but note it's for download
    const response = await apiClient.get(`${baseUrl}/Items/${movieId}/Download`, {
      params: {
        VideoCodec: 'h264',
        AudioCodec: 'aac',
        Container: 'mp4',
      },
      responseType: 'stream',
    });
    return response.data;
  } catch (error) {
    console.error('Error getting download URL:', error);
    throw error;
  }
};

export default {
  initializeService,
  loadCredentials,
  clearCredentials,
  getMovieLibrary,
  getMovieDetails,
  getMovieStreamUrl,
  searchMovies,
  getDownloadUrl,
};