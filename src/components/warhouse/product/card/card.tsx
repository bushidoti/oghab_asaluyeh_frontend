import { SearchOutlined } from '@ant-design/icons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import Highlighter from 'react-highlight-words';
import type { InputRef, TableProps } from 'antd';
import { Button, ConfigProvider, Form, Input, Space, Table } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import type { FilterConfirmProps, FilterValue } from 'antd/es/table/interface';
import 'dayjs/locale/fa';
import { Context } from '../../../../context';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import TablePrint from './table';
import qs from 'qs';
import { DatePicker as DatePickerJalali, JalaliLocaleListener } from 'antd-jalali';
import dayjs from 'dayjs';
import Edit from './edit';
import { createProductCardApi, ProductLedgerRow } from './productCardApi';
import { OptionItem } from '../types';
import './ProductCard.css';
import {antdTheme} from "../../../../theme";

interface DataType extends ProductLedgerRow {
    key?: React.Key;
}

type DataIndex = keyof DataType;

/** Human labels for the search box placeholder, per column. */
const SEARCH_PLACEHOLDERS: Partial<Record<DataIndex, string>> = {
    document_type: 'نوع سند',
    document_code: 'شناسه سند',
    buyer: 'خریدار',
    seller: 'فروشنده',
    receiver: 'گیرنده',
    amendment: 'اصلاحیه',
    scale: 'مقیاس',
    consumable: 'مورد مصرف',
};

const Card: React.FC = () => {
    const [searchText, setSearchText] = useState('');
    const [searchedColumn, setSearchedColumn] = useState('');
    const searchInput = useRef<InputRef>(null);
    const context = useContext(Context);
    const [loading, setLoading] = useState(true);
    const [filteredInfo, setFilteredInfo] = useState<Record<string, FilterValue | null>>({});
    const navigate = useNavigate();
    const componentPDF = useRef(null);
    const [optionConsumable, setOptionConsumable] = useState<OptionItem[]>([]);
    const [productSub, setProductSub] = useState<DataType[]>([]);
    const [form] = Form.useForm();

    const api = useRef(createProductCardApi(() => navigate('/no_access'))).current;

    const generatePDF = useReactToPrint({
        content: () => componentPDF.current,
        documentTitle: 'کالا ها',
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const filterQuery = qs.stringify(filteredInfo, { encode: false, arrayFormat: 'comma' });

            const [productData, ledger, consumables] = await Promise.all([
                api.getProduct(context.path),
                api.getLedger(context.path, filterQuery),
                api.getConsumables(),
            ]);

            form.setFieldsValue({
                product: {
                    code: productData.code,
                    name: productData.name,
                    scale: productData.scale,
                    category: productData.category,
                },
            });
            setProductSub(ledger);
            setOptionConsumable(consumables);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.path, JSON.stringify(filteredInfo)]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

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
            title: 'شماره ثبت سیستم',
            dataIndex: 'systemID',
            fixed: 'left',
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
        {
            align: 'center',
            title: 'ردیف',
            dataIndex: 'index',
            width: '4.88%',
            key: 'index',
            render: (_value, _record, index) => index + 1,
        },
        searchColumn('document_type', 'نوع سند', '5%'),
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
        {
            align: 'center',
            title: 'موجودی',
            dataIndex: 'afterOperator',
            width: '5%',
            key: 'afterOperator',
        },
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
    ];

    const clearFilters = () => setFilteredInfo({});
    const clearAll = () => setFilteredInfo({});

    const handleChange: TableProps<DataType>['onChange'] = (_pagination, filters) => {
        setFilteredInfo(filters);
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-card-page">
                <Edit form={form} />

                <div className="wh-toolbar">
                    <Button onClick={clearFilters}>پاک کردن فیتلر ها</Button>
                    <Button onClick={clearAll}>پاک کردن فیلتر و مرتب کننده ها</Button>
                    <Button type="primary" onClick={generatePDF}>
                        چاپ
                    </Button>
                </div>

                <Table
                    bordered
                    columns={columns}
                    dataSource={productSub}
                    title={() => `${form.getFieldValue(['product', 'name'])} ------- کد کالا ${form.getFieldValue(['product', 'code'])}`}
                    tableLayout="fixed"
                    scroll={{ x: 3010, y: '60vh' }}
                    rowKey="id"
                    onChange={handleChange}
                    loading={loading}
                    pagination={{ position: ['bottomCenter'] }}
                />

                <TablePrint componentPDF={componentPDF} productSub={productSub} form={form} />
            </div>
        </ConfigProvider>
    );
};

export default Card;