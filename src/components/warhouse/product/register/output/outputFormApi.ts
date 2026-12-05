import axios from 'axios';
import { attachTokenRefresh } from '../../../../../authRefresh';
import type { AllProductRow, AutoIncrementRecord, OptionItem, Product, ProductLine } from '../../types';
import Url from "../../../../api-configue";

export function createOutputFormApi(onForbidden: () => void) {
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
        getConsumables: () => client.get<OptionItem[]>('/api/consumable-list').then((r) => r.data),
        addConsumable: (value: string) => client.post('/api/consumable-list/', { value }),

        getProducts: (inventory: string) =>
            client.get<Product[]>(`/api/product/?inventory=${inventory}`).then((r) => r.data),
        getProductByCode: (code: number) =>
            client.get<Product[]>(`/api/product/?code=${code}`).then((r) => r.data),

        getAllProducts: (inventory: string) =>
            client
                .get<AllProductRow[]>(`/api/allproducts/?fields=product,input,output&inventory=${inventory}`)
                .then((r) => r.data),
        postAllProducts: (rows: ProductLine[]) => client.post('/api/allproducts/', rows),

        getAutoIncrementCheck: (inventory: string) =>
            client
                .get<AutoIncrementRecord[]>(`/api/autoincrementproductcheck/?inventory=${inventory}`)
                .then((r) => r.data[0]),
        bumpAutoIncrementCheck: (id: number, next: number) =>
            client.put(`/api/autoincrementproductcheck/${id}/`, { increment: next }),

        submitCheck: (payload: { code: number; inventory: string; checks: unknown; jsonData: ProductLine[] }) =>
            client.post('/api/checksproduct/', payload),
    };
}

export type OutputFormApi = ReturnType<typeof createOutputFormApi>;
