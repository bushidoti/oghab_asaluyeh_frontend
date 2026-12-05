import { SearchOutlined } from '@ant-design/icons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import Highlighter from 'react-highlight-words';
import type { InputRef, TablePaginationConfig, TableProps } from 'antd';
import { Button, ConfigProvider, Flex, Input, Select, Space, Table } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import type { FilterConfirmProps, FilterValue } from 'antd/es/table/interface';
import 'dayjs/locale/fa';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import ExportButtons from '../../../export/ExportButtons';
import ReportProductPrint from './ReportProductPrint';
import { DatePicker as DatePickerJalali, JalaliLocaleListener } from 'antd-jalali';
import dayjs from 'dayjs';
import { Context } from '../../../../context';
import { createReportProductApi, ReportRow } from './reportProductApi';
import { DESTINATION_OFFICE_OPTIONS, OptionItem } from '../types';
import './ReportProduct.css';
import {createUploadDocsApi, UploadDocOption, UploadDocType} from "../upload/uploadDocsApi";
import {antdTheme} from "../../../../theme";

interface DataType extends ReportRow {
    key?: React.Key;
}

type DataIndex = keyof DataType;

const SEARCH_PLACEHOLDERS: Partial<Record<DataIndex, string>> = {
    document_type: 'نوع سند',
    document_code: 'شناسه سند',
    name: 'نام کالا',
    product: 'کد کالا',
    buyer: 'خریدار',
    seller: 'فروشنده',
    receiver: 'گیرنده',
    amendment: 'اصلاحیه',
    scale: 'مقیاس',
};

/** Columns an operator can choose to hide from view (always-visible columns like ردیف/موجودی aren't offered). */
const HIDEABLE_COLUMN_OPTIONS = [
    { label: 'گروه', value: 'category' },
    { label: 'نوع سند', value: 'document_type' },
    { label: 'شماره ثبت سیستم', value: 'systemID' },
    { label: 'شناسه سند', value: 'document_code' },
    { label: 'تاریخ', value: 'date' },
    { label: 'عملیات', value: 'operator' },
    { label: 'مورد مصرف', value: 'consumable' },
    { label: 'خریدار', value: 'buyer' },
    { label: 'فروشنده', value: 'seller' },
    { label: 'گیرنده', value: 'receiver' },
    { label: 'اصلاحیه', value: 'amendment' },
];

const DOC_TYPE_OPTIONS: { value: UploadDocType; label: string }[] = [
    { value: 'حواله', label: 'حواله' },
    { value: 'فاکتور', label: 'فاکتور' },
];

const ReportProduct: React.FC = () => {
    const [searchText, setSearchText] = useState('');
    const [selectedDoc, setSelectedDoc] = useState<UploadDocType | ''>('');
    const [selectedDocSub, setSelectedDocSub] = useState<number | undefined>(undefined);
    const [searchedColumn, setSearchedColumn] = useState('');
    const searchInput = useRef<InputRef>(null);
    const [pagination, setPagination] = useState<TablePaginationConfig>({ current: 1, pageSize: 10 });
    const [loading, setLoading] = useState(false);
    const [filteredInfo, setFilteredInfo] = useState<Record<string, FilterValue | null>>({});
    const navigate = useNavigate();
    const componentPDF = useRef(null);
    const [optionConsumable, setOptionConsumable] = useState<OptionItem[]>([]);
    const [results, setResults] = useState<DataType[]>([]);
    const [total, setTotal] = useState(0);
    const [optionCategory, setOptionCategory] = useState<OptionItem[]>([]);
    const context = useContext(Context);
    const [filteredColumns, setFilteredColumns] = useState<string[]>([]);
    const [listDocs, setListDocs] = useState<UploadDocOption[]>([]);

    const api = useRef(createReportProductApi(() => navigate('/no_access'))).current;
    const docsApi = useRef(createUploadDocsApi(() => navigate('/no_access'))).current;

    const canSeeAllOffices = context.permission === 'مدیر' || context.permission === 'مشاهده';

    const generatePDF = useReactToPrint({
        content: () => componentPDF.current,
        documentTitle: 'کالا ها',
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [report, consumables, categories] = await Promise.all([
                api.getReport({
                    page: pagination.current ?? 1,
                    pageSize: pagination.pageSize ?? 10,
                    filters: filteredInfo,
                    office: context.office,
                    canSeeAllOffices,
                }),
                api.getConsumables(),
                api.getCategories(),
            ]);

            setResults(report.results);
            setTotal(report.count);
            setOptionConsumable(consumables);
            setOptionCategory(categories);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.office, canSeeAllOffices, JSON.stringify(filteredInfo), pagination.current, pagination.pageSize]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    const fetchDocList = useCallback(async () => {
        if (selectedDoc === '') return;
        setLoading(true);
        try {
            const inventory = context.permission === 'مدیر' ? '' : context.office;
            const docs = await docsApi.getDocs(selectedDoc, inventory);
            setListDocs(docs);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDoc, context.office, context.permission]);

    useEffect(() => {
        void fetchDocList();
    }, [fetchDocList]);

    const handleDocTypeChange = (value: UploadDocType) => {
        setSelectedDoc(value);
        setSelectedDocSub(undefined);
        setListDocs([]);
    };

    const handleDocSubChange = (value: number | undefined) => {
        setSelectedDocSub(value);
        if (value == null) return;
        if (selectedDoc === 'فاکتور') {
            context.setCurrentProductFactor(value);
        } else if (selectedDoc === 'حواله') {
            context.setCurrentProductCheck(value);
        }
    };

    const handleViewDoc = () => {
        if (selectedDoc === 'فاکتور') {
            navigate(`/warhouse/product/factor/${context.currentProductFactor}`);
        } else if (selectedDoc === 'حواله') {
            navigate(`/warhouse/product/check/${context.currentProductCheck}`);
        }
    };

    const handleSearch = (
        selectedKeys: string[],
        confirm: (param?: FilterConfirmProps) => void,
        dataIndex: DataIndex
    ) => {
        confirm();
        setSearchText(selectedKeys[0]);
        setSearchedColumn(dataIndex);
    };

    const handleReset = (clearFilters: () => void) => {
        clearFilters();
        setSearchText('');
    };

    const filterOption = (input: string, option?: { label: string; value: string | number }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const getColumnSearchProps = (dataIndex: DataIndex): ColumnType<DataType> => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
            <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
                {dataIndex === 'date' ? (
                    <>
                        <JalaliLocaleListener />
                        <DatePickerJalali
                            onChange={(dateString: string) => {
                                const formatted = dateString ? dayjs(dateString).locale('fa').format('YYYY-MM-DD') : '';
                                setSelectedKeys(formatted ? [formatted] : []);
                            }}
                            onPressEnter={() => handleSearch(selectedKeys as string[], confirm, dataIndex)}
                        />
                    </>
                ) : (
                    <Input
                        ref={searchInput}
                        placeholder={`جستجو ${SEARCH_PLACEHOLDERS[dataIndex] ?? ''}`}
                        value={selectedKeys[0]}
                        onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                        onPressEnter={() => handleSearch(selectedKeys as string[], confirm, dataIndex)}
                        style={{ marginBottom: 8, display: 'block' }}
                    />
                )}

                <Space>
                    <Button
                        type="primary"
                        onClick={() => handleSearch(selectedKeys as string[], confirm, dataIndex)}
                        icon={<SearchOutlined />}
                        size="small"
                        style={{ width: 90 }}
                    >
                        جستجو
                    </Button>
                    <Button onClick={() => clearFilters && handleReset(clearFilters)} size="small" style={{ width: 90 }}>
                        تنظیم مجدد
                    </Button>
                    <Button
                        type="link"
                        size="small"
                        onClick={() => {
                            confirm({ closeDropdown: false });
                            setSearchText((selectedKeys as string[])[0]);
                            setSearchedColumn(dataIndex);
                        }}
                    >
                        فیلتر
                    </Button>
                    <Button type="link" size="small" onClick={() => close()}>
                        بستن
                    </Button>
                </Space>
            </div>
        ),
        filterIcon: (filtered: boolean) => (
            <SearchOutlined style={{ color: filtered ? 'var(--wh-accent)' : undefined }} />
        ),
        onFilter: (value, record) =>
            (record[dataIndex] ?? '')
                .toString()
                .toLowerCase()
                .includes((value as string).toLowerCase()),
        onFilterDropdownOpenChange: (visible) => {
            if (visible) {
                setTimeout(() => searchInput.current?.select(), 100);
            }
        },
        render: (text) =>
            searchedColumn === dataIndex ? (
                <Highlighter
                    highlightStyle={{ backgroundColor: 'var(--wh-accent)', color: '#1B1815', padding: 0 }}
                    searchWords={[searchText]}
                    autoEscape
                    textToHighlight={text ? text.toString() : ''}
                />
            ) : (
                text
            ),
    });

    /** Shorthand for the many columns that are just "center-aligned + text search". */
    const searchColumn = (dataIndex: DataIndex, title: string, width: string): ColumnsType<DataType>[number] => ({
        align: 'center',
        title,
        dataIndex,
        width,
        key: dataIndex,
        ...getColumnSearchProps(dataIndex),
        filteredValue: filteredInfo[dataIndex] || null,
    });

    const columns: ColumnsType<DataType> = [
        {
            align: 'center',
            title: 'ردیف',
            dataIndex: 'index',
            fixed: 'left',
            width: '3%',
            key: 'index',
            render: (_value, _record, index) => index + 1,
        },
        searchColumn('name', 'نام کالا', '5%'),
        {
            align: 'center',
            title: 'کد کالا',
            dataIndex: 'product',
            width: '4.88%',
            key: 'product_contain',
            ...getColumnSearchProps('product'),
            filteredValue: filteredInfo.product_contain || null,
        },
        {
            align: 'center',
            title: 'گروه',
            dataIndex: 'category',
            width: '5%',
            key: 'category',
            filters: optionCategory.map((item) => ({ text: item.value, value: item.value })),
            filteredValue: filteredInfo.category || null,
            onFilter: (value, record) => record.category === value,
        },
        searchColumn('document_type', 'نوع سند', '5%'),
        {
            align: 'center',
            title: 'شماره ثبت سیستم',
            dataIndex: 'systemID',
            width: '5%',
            key: 'systemID',
            render: (_value, record) => (
                <Button
                    type="link"
                    onClick={() => {
                        if (record.document_type === 'فاکتور') {
                            context.setCurrentProductFactor(record.systemID);
                        } else if (record.document_type === 'حواله') {
                            context.setCurrentProductCheck(record.systemID);
                        }
                        context.setCurrentProductDoc(record.document_type);
                        navigate(`/warhouse/product/editDoc/${record.document_type}/${record.systemID}`);
                    }}
                >
                    {record.systemID}
                </Button>
            ),
        },
        searchColumn('document_code', 'شناسه سند', '7%'),
        searchColumn('date', 'تاریخ', '5%'),
        {
            align: 'center',
            title: 'عملیات',
            dataIndex: 'operator',
            width: '6%',
            key: 'operator',
            filters: [
                { text: 'ورود', value: 'ورود' },
                { text: 'خروج', value: 'خروج' },
                { text: 'ثبت اولیه', value: 'ثبت اولیه' },
            ],
            onFilter: (value, record) => record.operator === value,
            filteredValue: filteredInfo.operator || null,
        },
        searchColumn('scale', 'مقیاس', '7%'),
        {
            align: 'center',
            title: 'تعداد',
            dataIndex: 'count',
            width: '5%',
            key: 'count',
            render: (_value, record) => (record.operator === 'خروج' ? record.output : record.input),
        },
        { align: 'center', title: 'موجودی', dataIndex: 'afterOperator', width: '5%', key: 'afterOperator' },
        {
            align: 'center',
            title: 'مورد مصرف',
            dataIndex: 'consumable',
            width: '7%',
            key: 'consumable',
            filters: optionConsumable.map((item) => ({ text: item.value, value: item.value })),
            filteredValue: filteredInfo.consumable || null,
            onFilter: (value, record) => record.consumable === value,
        },
        searchColumn('buyer', 'خریدار', '7%'),
        searchColumn('seller', 'فروشنده', '7%'),
        searchColumn('receiver', 'گیرنده', '7%'),
        searchColumn('amendment', 'اصلاحیه', '7%'),
        {
            align: 'center',
            title: 'انبار',
            dataIndex: 'inventory',
            fixed: 'right',
            width: '5%',
            key: 'inventory',
            filters: DESTINATION_OFFICE_OPTIONS.map((item) => ({ text: item.label, value: item.value })),
            filteredValue: canSeeAllOffices ? filteredInfo.inventory || null : [context.office],
            onFilter: (value, record) => record.inventory === value,
        },
    ];

    const clearFilters = () => setFilteredInfo({});
    const clearAll = () => setFilteredInfo({});

    const handleChange: TableProps<DataType>['onChange'] = (nextPagination, filters) => {
        setFilteredInfo(filters);
        setPagination(nextPagination);
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-report-page">
                <div className="wh-toolbar">
                    <Button onClick={clearFilters}>پاک کردن فیتلر ها</Button>
                    <Button onClick={clearAll}>پاک کردن فیلتر و مرتب کننده ها</Button>
                    <ExportButtons resource="allproducts" params={() => ({...filteredInfo, ...(canSeeAllOffices ? {} : {inventory: context.office})})}/>
                    <Button type="primary" onClick={generatePDF}>
                        چاپ
                    </Button>
                </div>

                <Flex wrap="wrap" gap="large" className="wh-report-filters">
                    <Space.Compact>
                        <Select
                            style={{ width: 170 }}
                            loading={loading}
                            value={selectedDoc || undefined}
                            onChange={handleDocTypeChange}
                            placeholder="مدرک مورد نظر"
                            options={DOC_TYPE_OPTIONS}
                        />
                        <Select
                            placeholder={selectedDoc ? `${selectedDoc} انتخاب کنید` : 'ابتدا نوع مدرک را انتخاب کنید'}
                            optionFilterProp="children"
                            style={{ width: 400 }}
                            allowClear
                            showSearch
                            disabled={selectedDoc === ''}
                            loading={loading}
                            value={selectedDocSub}
                            onChange={handleDocSubChange}
                            filterOption={filterOption}
                            options={listDocs.map((item) => ({
                                label: `کد سیستم ${item.code} شناسه ${selectedDoc} ${
                                    selectedDoc === 'فاکتور' ? item.jsonData[0]?.document_code : item.jsonData[0]?.checkCode
                                } انبار ${item.inventory}`,
                                value: item.code,
                            }))}
                        />
                        <Button
                            type="primary"
                            loading={loading}
                            disabled={selectedDoc === '' || selectedDocSub == null}
                            onClick={handleViewDoc}
                        >
                            مشاهده
                        </Button>
                    </Space.Compact>

                    <Select
                        mode="multiple"
                        allowClear
                        style={{ width: 400 }}
                        maxTagCount={2}
                        placeholder="ستون هایی که میخواهید نمایش داده نشود انتخاب کنید."
                        onChange={(value: string[]) => setFilteredColumns(value)}
                        options={HIDEABLE_COLUMN_OPTIONS}
                    />
                </Flex>

                <Table
                    bordered
                    columns={columns.filter((col) => !filteredColumns.includes(col.key as string))}
                    dataSource={results}
                    tableLayout="fixed"
                    scroll={{ x: 3010, y: '60vh' }}
                    rowKey="id"
                    onChange={handleChange}
                    loading={loading}
                    pagination={{ ...pagination, position: ['bottomCenter'], total, showSizeChanger: true }}
                />

                <ReportProductPrint componentPDF={componentPDF} productSub={results} />
            </div>
        </ConfigProvider>
    );
};

export default ReportProduct;