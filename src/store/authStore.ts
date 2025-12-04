import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { encode } from "base-64";
import { Alert } from "react-native";

interface AuthState {
    isSigningIn: boolean;
    token: string | null;
    email: string | null;
    expiresAt: number | null;

    loadToken: () => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    loginGoogle: () => Promise<void>;
    logout: () => Promise<void>;

    isExpired: () => boolean;
}

const VALID_USER = {
  email: "admin@wom.com",
  password: "admin12345",
};

export const useAuthStore = create<AuthState>((set, get) => ({
    token: null,
    email: null,
    expiresAt: null,
    isSigningIn: false,

    loadToken: async () => {
        const token = await AsyncStorage.getItem("token");
        const email = await AsyncStorage.getItem("email");
        const rawExp = await AsyncStorage.getItem("expiresAt");

        const expiresAt = rawExp ? Number(rawExp) : null;

        if (expiresAt && Date.now() > expiresAt) {
            await AsyncStorage.multiRemove(["token", "email", "expiresAt"]);
            set({ token: null, email: null, expiresAt: null });
            return;
        }

        if (token && email) {
            set({ token, email, expiresAt });
        }
    },

    login: async (email, password) => {
        if (!email || !password) {
            Alert.alert("Validation", "Email and password are required.");
            return;
        }

        if (email !== VALID_USER.email || password !== VALID_USER.password) {
            Alert.alert("Invalid email or password");
            return;
        }

        const header = { alg: "HS256", typ: "JWT" };
        const payload = {
            email,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
        };

        const encodeURLSafe = (obj: any) =>
            encode(JSON.stringify(obj))
                .replace(/\+/g, "-")
                .replace(/\//g, "_")
                .replace(/=+$/, "");

        const unsigned = `${encodeURLSafe(header)}.${encodeURLSafe(payload)}`;
        const signature = Math.random().toString(36).substring(2); // Fake signature
        const fakeJWT = `${unsigned}.${signature}`;

        const expiresAt = payload.exp * 1000;

        await AsyncStorage.multiSet([
            ["token", fakeJWT],
            ["email", email],
            ["expiresAt", expiresAt.toString()],
        ]);

        set({ token: fakeJWT, email, expiresAt });
    },

loginGoogle: async () => {
    const state = get();
    if (state.isSigningIn) return;

    try {
        set({ isSigningIn: true });

        await GoogleSignin.hasPlayServices();

        const silentUser = await GoogleSignin.signInSilently().catch(() => null);
        if (silentUser?.data) {
            console.log(silentUser.data.user);
            
            const tokens = await GoogleSignin.getTokens();
            await AsyncStorage.setItem("token", tokens.accessToken);

            set({
                token: tokens.accessToken,
                email: silentUser.data?.user.email,
                isSigningIn: false
            });

            return;
        }

        const userInfo = await GoogleSignin.signIn();
        const tokens = await GoogleSignin.getTokens();

        await AsyncStorage.setItem("token", tokens.accessToken);

        set({
            token: tokens.accessToken,
            email: userInfo.data?.user.email,
            isSigningIn: false,
        });

    } catch (err) {
        console.log("Google login error:", JSON.stringify(err,null,2));
        set({ isSigningIn: false });
    }
},


    logout: async () => {
        try {
            await GoogleSignin.signOut();
        } catch { }

        await AsyncStorage.multiRemove(["token", "email", "expiresAt"]);

        set({ token: null, email: null, expiresAt: null });
    },

    isExpired: () => {
        const exp = get().expiresAt;
        if (!exp) return false;
        return Date.now() > exp;
    },
}));
