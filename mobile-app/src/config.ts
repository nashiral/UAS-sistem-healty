import { Platform } from 'react-native';

// When running in Expo web (dockerized), we want to hit the api-gateway relative path or the host path
// For Android emulator, 10.0.2.2 is localhost
export const API_URL = Platform.OS === 'web' 
  ? 'http://localhost:3000' 
  : 'http://192.168.1.16:3000';
