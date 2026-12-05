import axios from 'axios';
import { attachTokenRefresh } from '../../../../../authRefresh';
import Url from '../../../../api-configue';
import type {
    AllProductRow,
    AutoIncrementRecord,
    OptionItem,
    Product,
    ProductLine,
} from '../../types';

/**
 * A single axios instance for this feature, with the auth header attached
 * once (instead of re-typed on every call) and 403 handled centrally.
 * onForbidden is injected so this file stays free of react-router.
 */
export function createInputFormApi(onForbidden: () => void) {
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
        getCategories: () => client.get<OptionItem[]>('/api/category-list').then((r) => r.data),
        addCategory: (value: string) => client.post('/api/category-list/', { value }),

        getConsumables: () => client.get<OptionItem[]>('/api/consumable-list').then((r) => r.data),
        addConsumable: (value: string) => client.post('/api/consumable-list/', { value }),

        getProducts: (inventory: string) =>
            client.get<Product[]>(`/api/product/?inventory=${inventory}`).then((r) => r.data),
        getProductByCode: (code: number) =>
            client.get<Product[]>(`/api/product/?code=${code}`).then((r) => r.data),
        addProduct: (payload: { code: number; name: string; category: string; scale: string; inventory: string }) =>
            client.post('/api/product/', payload),

        getAllProducts: () =>
            client.get<AllProductRow[]>('/api/allproducts/?fields=product,input,output').then((r) => r.data),
        postAllProducts: (rows: ProductLine[]) => client.post('/api/allproducts/', rows),

        getAutoIncrement: (inventory: string) =>
            client
                .get<AutoIncrementRecord[]>(`/api/autoincrementproduct/?inventory=${inventory}`)
                .then((r) => r.data[0]),
        bumpAutoIncrement: (id: number, next: number) =>
            client.put(`/api/autoincrementproduct/${id}/`, { increment: next }),

        getAutoIncrementFactor: (inventory: string) =>
            client
                .get<AutoIncrementRecord[]>(`/api/autoincrementproductfactor/?inventory=${inventory}`)
                .then((r) => r.data[0]),
        bumpAutoIncrementFactor: (id: number, next: number) =>
            client.put(`/api/autoincrementproductfactor/${id}/`, { increment: next }),

        getAutoIncrementCheck: (inventory: string) =>
            client
                .get<AutoIncrementRecord[]>(`/api/autoincrementproductcheck/?inventory=${inventory}`)
                .then((r) => r.data[0]),
        bumpAutoIncrementCheck: (id: number, next: number) =>
            client.put(`/api/autoincrementproductcheck/${id}/`, { increment: next }),

        submitFactor: (payload: { code: number; inventory: string; factor: unknown; jsonData: ProductLine[] }) =>
            client.post('/api/factorsproduct/', payload),
        submitCheck: (payload: { code: number; inventory: string; jsonData: ProductLine[] }) =>
            client.post('/api/checksproduct/', payload),
    };
}

export type InputFormApi = ReturnType<typeof createInputFormApi>;