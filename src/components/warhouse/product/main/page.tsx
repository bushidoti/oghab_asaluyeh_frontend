import { SearchOutlined } from '@ant-design/icons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import Highlighter from 'react-highlight-words';
import type { InputRef, TablePaginationConfig, TableProps } from 'antd';
import { Button, ConfigProvider, Input, Space, Table } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import type { FilterConfirmProps, FilterValue, SorterResult } from 'antd/es/table/interface';
import 'dayjs/locale/fa';
import { Context } from '../../../../context';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import ExportButtons from '../../../export/ExportButtons';
import MainProductPrint from './MainProductPrint';
import { createMainProductApi, ProductListRow } from './mainProductApi';
import { DESTINATION_OFFICE_OPTIONS, OptionItem } from '../types';
import './MainProduct.css';
import {antdTheme} from "../../../../theme";

interface DataType extends ProductListRow {
    key?: React.Key;
}

type DataIndex = keyof DataType;

const SEARCH_PLACEHOLDERS: Partial<Record<DataIndex, string>> = {
    code: 'کد کالا',
    name: 'نام کالا',
};

const MainProduct: React.FC = () => {
    const [searchText, setSearchText] = useState('');
    const [searchedColumn, setSearchedColumn] = useState('');
    const searchInput = useRef<InputRef>(null);
    const [results, setResults] = useState<DataType[]>([]);
    const [total, setTotal] = useState(0);
    const [pagination, setPagination] = useState<TablePaginationConfig>({ current: 1, pageSize: 10 });
    const context = useContext(Context);
    const [loading, setLoading] = useState(false);
    const [filteredInfo, setFilteredInfo] = useState<Record<string, FilterValue | null>>({});
    const [sortedInfo, setSortedInfo] = useState<SorterResult<DataType>>({});
    const navigate = useNavigate();
    const componentPDF = useRef(null);
    const [optionCategory, setOptionCategory] = useState<OptionItem[]>([]);

    const api = useRef(createMainProductApi(() => navigate('/no_access'))).current;

    const canSeeAllOffices = context.permission === 'مدیر' || context.permission === 'مشاهده';

    const generatePDF = useReactToPrint({
        content: () => componentPDF.current,
        documentTitle: 'کالا ها',
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [productPage, categories] = await Promise.all([
                api.getProducts({
                    page: pagination.current ?? 1,
                    pageSize: pagination.pageSize ?? 10,
                    filters: filteredInfo,
                    office: context.office,
                    canSeeAllOffices,
                }),
                api.getCategories(),
            ]);

            setResults(productPage.results);
            setTotal(productPage.count);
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
                <Input
                    ref={searchInput}
                    placeholder={`جستجو ${SEARCH_PLACEHOLDERS[dataIndex] ?? ''}`}
                    value={selectedKeys[0]}
                    onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => handleSearch(selectedKeys as string[], confirm, dataIndex)}
                    style={{ marginBottom: 8, display: 'block' }}
                />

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

    const columns: ColumnsType<DataType> = [
        {
            align: 'center',
            title: 'کد کالا',
            dataIndex: 'code',
            fixed: 'left',
            width: '4.88%',
            key: 'code',
            ...getColumnSearchProps('code'),
            sorter: (a, b) => a.code - b.code,
            sortOrder: sortedInfo.columnKey === 'code' ? sortedInfo.order : null,
            sortDirections: ['descend', 'ascend'],
            filteredValue: filteredInfo.code || null,
        },
        {
            align: 'center',
            title: 'نام کالا',
            dataIndex: 'name',
            fixed: 'left',
            ellipsis: true,
            width: '7%',
            key: 'name',
            ...getColumnSearchProps('name'),
            filteredValue: filteredInfo.name || null,
            render: (_value, record) => (
                <Button
                    type="link"
                    onClick={() => {
                        context.setCurrentProduct(record.code);
                        navigate(`/warhouse/product/edit/${record.code}`);
                    }}
                >
                    {record.name}
                </Button>
            ),
        },
        {
            align: 'center',
            title: 'گروه',
            width: '4.55%',
            dataIndex: 'category',
            key: 'category',
            filters: optionCategory.map((item) => ({ text: item.value, value: item.value })),
            filteredValue: filteredInfo.category || null,
            onFilter: (value, record) => record.category === value,
        },
        { align: 'center', title: 'ورود', width: '4.55%', dataIndex: 'input', key: 'input' },
        { align: 'center', title: 'خروج', width: '4.55%', dataIndex: 'output', key: 'output' },
        { align: 'center', title: 'مانده', width: '4.55%', dataIndex: 'left_stock', key: 'left_stock' },
        { align: 'center', title: 'مقیاس', width: '4.55%', dataIndex: 'scale', key: 'scale' },
        {
            align: 'center',
            title: 'انبار',
            width: '4.55%',
            fixed: 'right',
            dataIndex: 'inventory',
            key: 'inventory',
            filters: DESTINATION_OFFICE_OPTIONS.map((item) => ({ text: item.label, value: item.value })),
            filteredValue: canSeeAllOffices ? filteredInfo.inventory || null : [context.office],
            onFilter: (value, record) => record.inventory === value,
        },
    ];

    const clearFilters = () => setFilteredInfo({});
    const clearAll = () => {
        setFilteredInfo({});
        setSortedInfo({});
    };

    const handleChange: TableProps<DataType>['onChange'] = (nextPagination, filters, sorter) => {
        setFilteredInfo(filters);
        setSortedInfo(sorter as SorterResult<DataType>);
        setPagination(nextPagination);
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-product-list-page">
                <div className="wh-toolbar">
                    <Button onClick={clearFilters}>پاک کردن فیتلر ها</Button>
                    <Button onClick={clearAll}>پاک کردن فیلتر و مرتب کننده ها</Button>
                    <ExportButtons resource="product" params={() => ({...filteredInfo, ...(canSeeAllOffices ? {} : {inventory: context.office})})}/>
                    <Button type="primary" onClick={generatePDF}>
                        چاپ
                    </Button>
                </div>

                <Table
                    bordered
                    columns={columns}
                    dataSource={results}
                    tableLayout="fixed"
                    scroll={{ x: 1000, y: '60vh' }}
                    rowKey="code"
                    onChange={handleChange}
                    loading={loading}
                    pagination={{ ...pagination, position: ['bottomCenter'], total, showSizeChanger: true }}
                />

                <MainProductPrint componentPDF={componentPDF} products={results} />
            </div>
        </ConfigProvider>
    );
};

export default MainProduct;