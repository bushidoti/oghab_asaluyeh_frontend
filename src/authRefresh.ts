import axios, {AxiosError, AxiosInstance, InternalAxiosRequestConfig} from "axios";
import Url from "./components/api-configue";

/**
 * Transparent token refresh.
 *
 * When a request answers 401 we exchange the stored refresh token for a new access token once
 * (shared by every request that fails at the same moment) and replay the failed request.
 * Only if the refresh itself fails does the original 401 reach the existing handlers, which log
 * the user out exactly as before.
 *
 * It is attached to the default axios instance automatically (import './authRefresh' in
 * index.tsx) and must be attached to every instance made with axios.create():
 *
 *     const client = axios.create({baseURL: Url});
 *     attachTokenRefresh(client);
 */
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// separate instance so the refresh call does not go through the interceptor below
const refreshClient = axios.create();
let refreshing: Promise<string> | null = null;

const refreshAccessToken = (): Promise<string> => {
    if (!refreshing) {
        const refresh = localStorage.getItem("refresh_token");
        if (!refresh) {
            return Promise.reject(new Error("no refresh token"));
        }
        refreshing = refreshClient
            .post(`${Url}/token/refresh/`, {refresh})
            .then(({data}) => {
                localStorage.setItem("access_token", data.access);
                // the server rotates refresh tokens; keep the new one
                if (data.refresh) {
                    localStorage.setItem("refresh_token", data.refresh);
                }
                axios.defaults.headers.common["Authorization"] = `Bearer ${data.access}`;
                return data.access as string;
            })
            .finally(() => {
                refreshing = null;
            });
    }
    return refreshing;
};

export const attachTokenRefresh = (instance: AxiosInstance): AxiosInstance => {
    instance.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const original = error.config as RetriableConfig | undefined;
            const isAuthCall = !!original?.url && /\/token\/(refresh\/)?$/.test(original.url);
            if (error.response?.status !== 401 || !original || original._retried || isAuthCall) {
                return Promise.reject(error);
            }
            original._retried = true;
            try {
                const access = await refreshAccessToken();
                original.headers.set("Authorization", `Bearer ${access}`);
                return instance.request(original);
            } catch {
                return Promise.reject(error); // refresh failed -> existing "log out" handlers run
            }
        }
    );
    return instance;
};

attachTokenRefresh(axios);
