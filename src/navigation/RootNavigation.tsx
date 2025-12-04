import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailScreen';
import { useAuthStore } from '../store/authStore';

export type RootStackParamList = {
    Login: undefined;
    Home: undefined;
    Detail: { id: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigation() {
    const token = useAuthStore(state => state.token);
    const isExpired = useAuthStore((state) => state.isExpired);
    const logout = useAuthStore((state) => state.logout);
    const loadToken = useAuthStore((state) => state.loadToken);


    useEffect(() => {
        loadToken();
    }, []);

    useEffect(() => {
        if (token && isExpired()) {
            console.log("🔴 Token expired → auto logout");
            logout();
        }
    }, [token]);

    const isLoggedIn = token && !isExpired();

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: true }}>
                {!isLoggedIn ? (
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ headerShown: false }}
                    />
                ) : (
                    <>
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="Detail" component={DetailScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
