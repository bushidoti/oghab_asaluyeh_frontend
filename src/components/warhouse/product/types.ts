export interface OptionItem {
    value: string;
}

export interface Product {
    id: number;
    code: number;
    name: string;
    category: string;
    scale: string;
    inventory: string;
    left_stock?: number;
}

export interface AllProductRow {
    id?: number;
    systemID?: number;
    product: number;
    input: number;
    output: number;
}

export interface AutoIncrementRecord {
    id: number;
    increment: number;
}

export interface ProductLine {
    product: number;
    name?: string;
    category?: string;
    scale?: string;
    input: number | null;
    output?: number;
    afterOperator?: number;
    consumable?: string;
    document_code?: string;
    document_type?: string;
    buyer?: string;
    seller?: string;
    receiver?: string;
    sender?: string;
    systemID?: string | number;
    factorCode?: number | string | null;
    checkCode?: number;
    operator?: string;
    date?: string;
    left_stock?: number;
    amendment?: string;
}

export const OUTPUT_DOCUMENT_TYPE_OPTIONS = [
    { value: 'حواله', label: 'حواله' },
    { value: 'متفرقه', label: 'متفرقه' },
    { value: 'انبارگردانی', label: 'انبارگردانی' },
    { value: 'سند', label: 'سند' },
] as const;

export interface OutputFormValues {
    CheckID?: number;
    document_type: 'حواله' | 'متفرقه' | 'انبارگردانی' | 'سند';
    document_code?: string;
    receiver?: string;
    products: ProductLine[];
}

export const DESTINATION_OFFICE_OPTIONS = [
    { label: 'دفتر مرکزی', value: 'دفتر مرکزی' },
    { label: 'چابهار', value: 'چابهار' },
    { label: 'دزفول', value: 'دزفول' },
    { label: 'جاسک', value: 'جاسک' },
    { label: 'بیشه کلا', value: 'بیشه کلا' },
    { label: 'اورهال تهران', value: 'اورهال تهران' },
    { label: 'اورهال اصفهان', value: 'اورهال اصفهان' },
] as const;

export interface SendFormValues {
    CheckID?: number;
    document_type: string; // fixed to 'حواله', kept editable-typed in case that changes later
    products: ProductLine[];
}

export interface InputFormValues {
    code: number;
    FactorID?: number;
    CheckID?: number;
    document_type: 'فاکتور' | 'متفرقه' | 'انبارگردانی' | 'سند';
    document_code: string;
    receiver: string;
    buyer?: string;
    seller?: string;
    products: ProductLine[];
}

export const DOCUMENT_TYPE_OPTIONS = [
    { value: 'فاکتور', label: 'فاکتور' },
    { value: 'متفرقه', label: 'متفرقه' },
    { value: 'انبارگردانی', label: 'انبارگردانی' },
    { value: 'سند', label: 'سند' },
] as const;

export interface DocRecord {
    code: number;
    jsonData: ProductLine[];
}

export interface EditDocValues {
    CheckID?: number;
    FactorID?: number;
    document_type: string;
    document_code?: string;
    receiver?: string;
    buyer?: string;
    seller?: string;
    products: ProductLine[];
}