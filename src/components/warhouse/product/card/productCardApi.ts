import axios from 'axios';
import { attachTokenRefresh } from '../../../../authRefresh';
import Url from '../../../api-configue';
import type { OptionItem, Product } from '../types';

export interface ProductLedgerRow {
    id: number;
    product: number;
    seller?: string;
    systemID: number;
    input: number;
    output: number;
    document_code?: string;
    document_type: string;
    date: string;
    operator: string;
    afterOperator: number;
    obsolete?: boolean;
    consumable?: string;
    buyer?: string;
    receiver?: string;
    amendment?: string;
    scale?: string;
}

export function createProductCardApi(onForbidden: () => void) {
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
        getProduct: (path: string) => client.get<Product>(`/api/product/${path}`).then((r) => r.data),

        getLedger: (productId: string, filterQuery: string) =>
            client
                .get<ProductLedgerRow[]>(
                    `/api/allproducts/?fields=product,seller,systemID,input,output,document_code,document_type,date,operator,afterOperator,obsolete,consumable,buyer,receiver,amendment,id,scale,&product=${productId}&${filterQuery}`
                )
                .then((r) => r.data),

        getConsumables: () => client.get<OptionItem[]>('/api/consumable-list').then((r) => r.data),
    };
}

export type ProductCardApi = ReturnType<typeof createProductCardApi>;
