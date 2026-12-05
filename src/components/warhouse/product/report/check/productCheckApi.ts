import axios from 'axios';
import { attachTokenRefresh } from '../../../../../authRefresh';
import type { DocRecord } from '../../types';
import Url from "../../../../api-configue";

export interface CheckDoc extends DocRecord {
    checks: string;
    inventory: string;
}

export function createProductCheckApi(onForbidden: () => void) {
    const client = axios.create({ baseURL: Url });
    attachTokenRefresh(client);

    client.interceptors.request.use((config) => {
        const token = localStorage.getItem('access_token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    });

    client.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error?.response?.status === 403) onForbidden();
            return Promise.reject(error);
        }
    );

    return {
        getCheck: (path: string) => client.get<CheckDoc>(`/api/checksproduct/${path}/`).then((r) => r.data),
    };
}

export type ProductCheckApi = ReturnType<typeof createProductCheckApi>;
