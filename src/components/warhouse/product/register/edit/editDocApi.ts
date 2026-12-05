import axios from 'axios';
import { attachTokenRefresh } from '../../../../../authRefresh';
import type { AllProductRow, DocRecord, OptionItem, Product, ProductLine } from '../../types';
import Url from "../../../../api-configue";

export function createEditDocApi(onForbidden: () => void) {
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
        getFactor: (path: string) => client.get<DocRecord>(`/api/factorsproduct/${path}/`).then((r) => r.data),
        getCheck: (path: string) => client.get<DocRecord>(`/api/checksproduct/${path}/`).then((r) => r.data),

        updateFactor: (id: number, payload: { code: number; jsonData: ProductLine[] }) =>
            client.put(`/api/factorsproduct/${id}/`, payload),
        updateCheck: (id: number, payload: { code: number; jsonData: ProductLine[] }) =>
            client.put(`/api/checksproduct/${id}/`, payload),

        // The specific allproducts rows this document originally created —
        // used both to know their row ids (for the PUTs below) and to back
        // out this document's own contribution when recomputing balances.
        getDocProductRows: (inventory: string, path: string, documentType: string) =>
            client
                .get<AllProductRow[]>(
                    `/api/allproducts/?fields=id,systemID,product,input,output&systemID=${path}&inventory=${inventory}&document_type=${documentType}`
                )
                .then((r) => r.data),

        getAllProductRows: (inventory: string) =>
            client
                .get<AllProductRow[]>(`/api/allproducts/?fields=id,systemID,product,input,output&inventory=${inventory}`)
                .then((r) => r.data),

        updateProductRow: (id: number, payload: ProductLine) => client.put(`/api/allproducts/${id}/`, payload),

        getConsumables: () => client.get<OptionItem[]>('/api/consumable-list').then((r) => r.data),
        addConsumable: (value: string) => client.post('/api/consumable-list/', { value }),

        getProducts: (inventory: string) =>
            client.get<Product[]>(`/api/product/?inventory=${inventory}`).then((r) => r.data),
        getProductByCode: (code: number) =>
            client.get<Product[]>(`/api/product/?code=${code}`).then((r) => r.data),
    };
}

export type EditDocApi = ReturnType<typeof createEditDocApi>;
