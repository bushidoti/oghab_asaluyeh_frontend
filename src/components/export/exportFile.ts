import axios, {AxiosError} from 'axios';
import qs from 'qs';
import {Capacitor} from '@capacitor/core';
import Url from '../api-configue';

export type ExportKind = 'xlsx' | 'pdf';
export type ExportParams = Record<string, unknown>;

export class NativeExportUnsupported extends Error {
}

/** Drop empty filter values so the URL only carries real filters. */
const cleanParams = (params: ExportParams): ExportParams =>
    Object.fromEntries(
        Object.entries(params).filter(([, value]) =>
            value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)
        )
    );

const fileNameFrom = (disposition: string | undefined, fallback: string): string => {
    const match = disposition?.match(/filename="?([^";]+)"?/i);
    return match ? match[1] : fallback;
};

/** Turn a failed blob request into a readable message (the server's JSON error arrives as a Blob). */
export const exportErrorMessage = async (error: unknown): Promise<string> => {
    if (error instanceof NativeExportUnsupported) {
        return 'دریافت فایل در نسخه موبایل هنوز پشتیبانی نمی‌شود؛ لطفاً از نسخه وب استفاده کنید.';
    }
    const response = (error as AxiosError)?.response;
    if (response?.status === 403) return 'دسترسی لازم را ندارید.';
    if (response?.status === 400 || response?.status === 404) {
        try {
            const text = await (response.data as Blob).text();
            const detail = JSON.parse(text)?.detail;
            if (detail) return String(detail);
        } catch {
            /* fall through */
        }
    }
    return 'دریافت فایل ناموفق بود. دوباره تلاش کنید.';
};

/**
 * Download  GET /api/<resource>/export/?as=xlsx|pdf&<filters>
 * `params` are the same filters the list screen sends (without page / size / fields).
 */
export async function downloadExport(resource: string, kind: ExportKind, params: ExportParams = {}): Promise<void> {
    if (Capacitor.isNativePlatform()) {
        throw new NativeExportUnsupported();
    }
    const query = qs.stringify({...cleanParams(params), as: kind}, {encode: false, arrayFormat: 'comma'});
    const response = await axios.get(`${Url}/api/${resource}/export/?${query}`, {
        responseType: 'blob',
        headers: {Authorization: `Bearer ${localStorage.getItem('access_token')}`},
    });

    const name = fileNameFrom(response.headers['content-disposition'], `${resource}.${kind}`);
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(response.data as Blob);
    link.href = objectUrl;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}
