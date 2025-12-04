import React, { useEffect } from 'react';
import RootNavigation from './src/navigation/RootNavigation';
import { useAuthStore } from './src/store/authStore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

GoogleSignin.configure({
  webClientId: "1082505609174-00bteidlhnis537kunk3u50tmqnccirk.apps.googleusercontent.com",
  offlineAccess: true,
});

export default function App() {
  const loadToken = useAuthStore(state => state.loadToken);

  useEffect(() => {
    loadToken();
  }, []);

  return <RootNavigation />;
}
