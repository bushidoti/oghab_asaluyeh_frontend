import axios from 'axios';
import { attachTokenRefresh } from '../../../../authRefresh';
import qs from 'qs';
import Url from '../../../api-configue';
import type { FilterValue } from 'antd/es/table/interface';
import type { OptionItem } from '../types';

export interface ProductListRow {
    code: number;
    name: string;
    category: string;
    inventory: string;
    input: string;
    scale: string;
    output: string;
    left_stock: string;
}

export interface ProductListResponse {
    count: number;
    results: ProductListRow[];
}

export interface ProductListQuery {
    page: number;
    pageSize: number;
    filters: Record<string, FilterValue | null>;
    /** Users who aren't admin/viewer are always restricted to their own office. */
    office: string;
    canSeeAllOffices: boolean;
}

export function createMainProductApi(onForbidden: () => void) {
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
        getProducts: ({ page, pageSize, filters, office, canSeeAllOffices }: ProductListQuery) => {
            // Build ONE clean query object instead of concatenating two
            // separately-serialized strings (the previous version stringified
            // `filteredInfo` a second time as the *value* of an `inventory`
            // key, producing a malformed duplicate `inventory` param for
            // admin/viewer users). Restricted users are forced to their own
            // office; admin/viewer keep whatever inventory filter the table
            // itself already contributes via `filters`.
            const query: Record<string, unknown> = { ...filters, size: pageSize, page };
            if (!canSeeAllOffices) {
                query.inventory = office;
            }
            const search = qs.stringify(query, { encode: false, arrayFormat: 'comma' });
            return client.get<ProductListResponse>(`/api/product/?${search}`).then((r) => r.data);
        },

        getCategories: () => client.get<OptionItem[]>('/api/category-list').then((r) => r.data),
    };
}

export type MainProductApi = ReturnType<typeof createMainProductApi>;
