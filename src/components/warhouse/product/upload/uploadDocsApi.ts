import axios from 'axios';
import { attachTokenRefresh } from '../../../../authRefresh';
import Url from '../../../api-configue';
import type { ProductLine } from '../types';

export interface UploadDocOption {
    code: number;
    inventory: string;
    jsonData: ProductLine[];
}

export type UploadDocType = 'فاکتور' | 'حواله';

export function createUploadDocsApi(onForbidden: () => void) {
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
        getDocs: (docType: UploadDocType, inventory: string) => {
            const endpoint = docType === 'فاکتور' ? 'factorsproduct' : 'checksproduct';
            return client
                .get<UploadDocOption[]>(`/api/${endpoint}/?fields=code,inventory,jsonData&inventory=${inventory}`)
                .then((r) => r.data);
        },

        attachFactorImage: (code: number, factor: unknown) =>
            client.put(`/api/factorsproduct/${code}/`, { code, factor }),

        attachCheckImage: (code: number, checks: unknown) =>
            client.put(`/api/checksproduct/${code}/`, { code, checks }),
    };
}

export type UploadDocsApi = ReturnType<typeof createUploadDocsApi>;