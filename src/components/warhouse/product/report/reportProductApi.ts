import axios from 'axios';
import { attachTokenRefresh } from '../../../../authRefresh';
import qs from 'qs';
import Url from '../../../api-configue';
import type { FilterValue } from 'antd/es/table/interface';
import type { OptionItem } from '../types';
import {ProductLedgerRow} from "../card/productCardApi";

export interface ReportRow extends ProductLedgerRow {
    product: number;
    name: string;
    category: string;
    inventory: string;
}

export interface ReportResponse {
    count: number;
    results: ReportRow[];
}

export interface ReportQuery {
    page: number;
    pageSize: number;
    filters: Record<string, FilterValue | null>;
    office: string;
    canSeeAllOffices: boolean;
}

const REPORT_FIELDS =
    'product,name,inventory,seller,category,systemID,input,output,document_code,document_type,date,operator,afterOperator,obsolete,consumable,buyer,receiver,amendment,id,scale';

export function createReportProductApi(onForbidden: () => void) {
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
        getReport: ({ page, pageSize, filters, office, canSeeAllOffices }: ReportQuery) => {
            // Same fix as the main product list: one clean query object,
            // instead of stringifying `filters` a second time as the value
            // of an `inventory` key (which produced a malformed duplicate
            // `inventory` param for admin/viewer users in the original).
            const query: Record<string, unknown> = { ...filters, size: pageSize, page, fields: REPORT_FIELDS };
            if (!canSeeAllOffices) {
                query.inventory = office;
            }
            const search = qs.stringify(query, { encode: false, arrayFormat: 'comma' });
            return client.get<ReportResponse>(`/api/allproducts/?${search}`).then((r) => r.data);
        },

        getConsumables: () => client.get<OptionItem[]>('/api/consumable-list').then((r) => r.data),
        getCategories: () => client.get<OptionItem[]>('/api/category-list').then((r) => r.data),
    };
}

export type ReportProductApi = ReturnType<typeof createReportProductApi>;
