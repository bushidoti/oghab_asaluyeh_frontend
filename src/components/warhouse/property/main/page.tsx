import React, {useContext, useEffect, useMemo, useRef, useState} from 'react';
import {SearchOutlined} from '@ant-design/icons';
import type {InputRef, TableProps} from 'antd';
import {Badge, Button, Input, message, Select, Space, Table, Tooltip} from 'antd';
import type {ColumnsType, ColumnType} from 'antd/es/table';
import type {FilterValue} from 'antd/es/table/interface';
import axios from 'axios';
import Highlighter from 'react-highlight-words';
import {useReactToPrint} from 'react-to-print';
import {useNavigate} from 'react-router-dom';
import {Context} from "../../../../context";
import Url from "../../../api-configue";
import ExportButtons from '../../../export/ExportButtons';
import {usePropertyTypes} from "../propertyTypes";
import SafetyEquipmentTable from "./tables/table_safety_equipment.";
import AirportEquipmentTable from "./tables/table_airport_equipment";
import VehicleTable from "./tables/vehicle_table";
import ElectronicFurnitureTable from "./tables/table_electronic";
import OfficeFurnitureTable from "./tables/table_office";
import FacilityFurnitureTable from "./tables/table_facility";
import AirportFurnitureTable from "./tables/table_airport";
import DigitalFurnitureTable from "./tables/table_digital";
import NoneIndustrialTable from "./tables/table_none_industrial";
import IndustrialTable from "./tables/table_industrial";
import BenefitTable from "./tables/table_benefit";
import SupportItemTable from "./tables/table_support";
import RegisterProperty from "../register/page";
import TransferProperty from "../transfer/page";
import {UploadPropertyFactor} from "../upload/upload";
import StocktakingSection from "../stocktaking/page";

type Section = 'register' | 'report' | 'transfer' | 'upload' | 'stocktaking';

/** The four sections, switched in place with buttons (the URL does not change). */
const SECTIONS: Array<{ key: Section; label: string; needs?: string[] }> = [
    {key: 'register', label: 'ثبت', needs: ['Can add property']},
    {key: 'report', label: 'گزارش'},
    {key: 'transfer', label: 'انتقال و دریافت'},
    {key: 'upload', label: 'بارگذاری فاکتور', needs: ['Can change property']},
    {key: 'stocktaking', label: 'انبارگردانی', needs: ['Can view property']},
];

/** Dropdown value that shows every category at once. */
const ALL = '__all__';

const OFFICES = ['دفتر مرکزی', 'چابهار', 'دزفول', 'جاسک', 'بیشه کلا', 'اورهال تهران', 'اورهال اصفهان'];

/** Which table each template (built-in type) uses. A custom type uses the table of its template. */
const TABLES: Record<string, React.ComponentType> = {
    'تجهیزات ایمنی': SafetyEquipmentTable,
    'تجهیزات فرودگاهی': AirportEquipmentTable,
    'خودرو اداری': VehicleTable,
    'خودرو فرودگاهی': VehicleTable,
    'هواپیما': VehicleTable,
    'اثاثه الکترونیکی': ElectronicFurnitureTable,
    'اثاثه اداری': OfficeFurnitureTable,
    'اثاثه تاسیساتی': FacilityFurnitureTable,
    'اثاثه فرودگاهی': AirportFurnitureTable,
    'اثاثه دیجیتالی': DigitalFurnitureTable,
    'ابزار آلات غیر صنعتی': NoneIndustrialTable,
    'ابزار آلات صنعتی': IndustrialTable,
    'اقلام پشتیبانی': SupportItemTable,
    'امتیازات': BenefitTable,
}

/** URL slug of each template's edit page (same slugs as route.tsx). */
const EDIT_SLUG: Record<string, string> = {
    'تجهیزات ایمنی': 'safety-equipment',
    'تجهیزات فرودگاهی': 'airport-equipment',
    'خودرو اداری': 'vehicle',
    'خودرو فرودگاهی': 'vehicle',
    'هواپیما': 'vehicle',
    'اثاثه الکترونیکی': 'electronic-furniture',
    'اثاثه اداری': 'office-furniture',
    'اثاثه تاسیساتی': 'facility-furniture',
    'اثاثه فرودگاهی': 'airport-furniture',
    'اثاثه دیجیتالی': 'digital-furniture',
    'ابزار آلات غیر صنعتی': 'none_industrial',
    'ابزار آلات صنعتی': 'industrial',
    'اقلام پشتیبانی': 'support-item',
    'امتیازات': 'benefit',
}

interface PropertySummary {
    code: number;
    category: string;
    name: string;
    property_number: string;
    inventory: string;
    user: string;
    using_location: string;
    movement_status: string;
    movement_message: string;
}

/** Only the important fields: the backend's `?fields=` option drops the rest. */
const SUMMARY_FIELDS = 'code,category,name,property_number,inventory,user,using_location,movement_status,movement_message';

type SearchableKey = 'code' | 'category' | 'name' | 'property_number' | 'user' | 'using_location';

const SEARCH_LABELS: Record<SearchableKey, string> = {
    code: 'کد اموال',
    category: 'دسته',
    name: 'نام اموال',
    property_number: 'شماره اموال',
    user: 'یوزر',
    using_location: 'محل استفاده',
};

const HIDEABLE_COLUMNS = [
    {label: 'دسته', value: 'category'},
    {label: 'شماره اموال', value: 'property_number'},
    {label: 'انبار', value: 'inventory'},
    {label: 'یوزر', value: 'user'},
    {label: 'محل استفاده', value: 'using_location'},
    {label: 'وضعیت انتقال', value: 'movement_status'},
];

/** Client-side column search: a row passes if, for every filtered column, its text contains one of the typed values. */
const applyFilters = (rows: PropertySummary[], info: Record<string, FilterValue | null>) =>
    rows.filter(row =>
        Object.entries(info).every(([key, values]) => {
            if (!values || values.length === 0) return true;
            const text = String(row[key as keyof PropertySummary] ?? '').toLowerCase();
            return values.some(v => text.includes(String(v).toLowerCase()));
        })
    );

/* ------------------------------------------------------------------ */
/*  All categories at once                                             */
/* ------------------------------------------------------------------ */
const AllPropertiesTable: React.FC<{ typeSelect: React.ReactNode }> = ({typeSelect}) => {
    const context = useContext(Context);
    const navigate = useNavigate();
    const {templateOf} = usePropertyTypes();
    const [loading, setLoading] = useState(true);
    const [rows, setRows] = useState<PropertySummary[]>([]);
    const [filteredInfo, setFilteredInfo] = useState<Record<string, FilterValue | null>>({});
    const [searchText, setSearchText] = useState('');
    const [searchedColumn, setSearchedColumn] = useState('');
    const [hidden, setHidden] = useState<string[]>([]);
    const searchInput = useRef<InputRef>(null);
    const printRef = useRef<HTMLDivElement>(null);

    // same rule as the category tables: managers / viewers see every office, everybody else only their own
    const seesAllOffices = context.permission === 'مدیر' || context.permission === 'مشاهده';

    const handlePrint = useReactToPrint({content: () => printRef.current, documentTitle: 'همه اموال'});

    useEffect(() => {
        let cancelled = false;
        const officeFilter = seesAllOffices ? '' : `&inventory=${encodeURIComponent(context.office)}`;
        setLoading(true);
        axios.get<PropertySummary[]>(`${Url}/api/property/?fields=${SUMMARY_FIELDS}${officeFilter}`, {
            headers: {Authorization: 'Bearer ' + localStorage.getItem('access_token')},
        })
            .then(({data}) => {
                if (!cancelled) setRows(data);
            })
            .catch(error => {
                if (error?.response?.status === 403) navigate('/no_access');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [navigate, seesAllOffices, context.office]);

    const visible = useMemo(() => applyFilters(rows, filteredInfo), [rows, filteredInfo]);

    const openProperty = (record: PropertySummary) => {
        const slug = EDIT_SLUG[templateOf(record.category)];
        if (!slug) {
            message.error('صفحه ویرایش این دسته پیدا نشد');
            return;
        }
        context.setCurrentProperty(record.code);
        navigate(`/warhouse/property/${slug}/edit/${record.code}`);
    };

    const searchProps = (dataIndex: SearchableKey): ColumnType<PropertySummary> => ({
        filterDropdown: ({selectedKeys, setSelectedKeys, confirm, clearFilters, close}) => (
            <div style={{padding: 8}} onKeyDown={e => e.stopPropagation()}>
                <Input
                    ref={searchInput}
                    placeholder={`جستجو ${SEARCH_LABELS[dataIndex]}`}
                    value={selectedKeys[0]}
                    onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => {
                        confirm();
                        setSearchText(String(selectedKeys[0] ?? ''));
                        setSearchedColumn(dataIndex);
                    }}
                    style={{marginBottom: 8, display: 'block'}}
                />
                <Space>
                    <Button
                        type='primary'
                        size='small'
                        icon={<SearchOutlined/>}
                        style={{width: 90}}
                        onClick={() => {
                            confirm();
                            setSearchText(String(selectedKeys[0] ?? ''));
                            setSearchedColumn(dataIndex);
                        }}
                    >
                        جستجو
                    </Button>
                    <Button size='small' style={{width: 90}} onClick={() => clearFilters && clearFilters()}>
                        تنظیم مجدد
                    </Button>
                    <Button type='link' size='small' onClick={() => close()}>بستن</Button>
                </Space>
            </div>
        ),
        filterIcon: (filtered: boolean) => (
            <SearchOutlined style={{color: filtered ? 'var(--primary)' : undefined}}/>
        ),
        filteredValue: filteredInfo[dataIndex] || null,
        onFilterDropdownOpenChange: visibleDropdown => {
            if (visibleDropdown) setTimeout(() => searchInput.current?.select(), 100);
        },
    });

    const highlight = (dataIndex: SearchableKey, text: React.ReactNode) =>
        searchedColumn === dataIndex && searchText ? (
            <Highlighter
                highlightStyle={{backgroundColor: '#ffc069', padding: 0}}
                searchWords={[searchText]}
                autoEscape
                textToHighlight={text ? String(text) : ''}
            />
        ) : (
            text
        );

    const columns: ColumnsType<PropertySummary> = [
        {
            align: 'center',
            title: 'ردیف',
            fixed: 'left',
            width: 70,
            key: 'index',
            render: (_v, record, index) => {
                if (record.movement_status === 'ارسال شده') {
                    return (
                        <Tooltip title={record.movement_message}>
                            <Space><Badge color='red' status='processing'/> {index + 1}</Space>
                        </Tooltip>
                    );
                }
                if (record.movement_status === 'دریافت شد') {
                    return (
                        <Tooltip title={record.movement_message}>
                            <Space><Badge color='green' status='processing'/> {index + 1}</Space>
                        </Tooltip>
                    );
                }
                return index + 1;
            },
        },
        {
            align: 'center',
            title: 'کد اموال',
            dataIndex: 'code',
            key: 'code',
            fixed: 'left',
            width: 120,
            ...searchProps('code'),
            render: (_v, record) => (
                <Button
                    type='link'
                    disabled={record.movement_status === 'ارسال شده'}
                    onClick={() => openProperty(record)}
                >
                    {highlight('code', record.code)}
                </Button>
            ),
        },
        {
            align: 'center',
            title: 'نام اموال',
            dataIndex: 'name',
            key: 'name',
            fixed: 'left',
            width: 160,
            ...searchProps('name'),
            render: text => highlight('name', text),
        },
        {
            align: 'center',
            title: 'دسته',
            dataIndex: 'category',
            key: 'category',
            width: 160,
            ...searchProps('category'),
            render: text => highlight('category', text),
        },
        {
            align: 'center',
            title: 'شماره اموال',
            dataIndex: 'property_number',
            key: 'property_number',
            width: 130,
            ...searchProps('property_number'),
            render: text => highlight('property_number', text),
        },
        {
            align: 'center',
            title: 'انبار',
            dataIndex: 'inventory',
            key: 'inventory',
            width: 140,
            // office filter list, like the category tables (managers / viewers only; others are fixed to their office)
            filters: seesAllOffices ? OFFICES.map(office => ({text: office, value: office})) : undefined,
            filteredValue: seesAllOffices ? filteredInfo.inventory || null : undefined,
        },
        {
            align: 'center',
            title: 'یوزر',
            dataIndex: 'user',
            key: 'user',
            width: 130,
            ...searchProps('user'),
            render: text => highlight('user', text),
        },
        {
            align: 'center',
            title: 'محل استفاده',
            dataIndex: 'using_location',
            key: 'using_location',
            width: 150,
            ...searchProps('using_location'),
            render: text => highlight('using_location', text),
        },
        {
            align: 'center',
            title: 'وضعیت انتقال',
            dataIndex: 'movement_status',
            key: 'movement_status',
            width: 140,
        },
    ];

    const handleChange: TableProps<PropertySummary>['onChange'] = (_pagination, filters) => {
        setFilteredInfo(filters);
    };

    return (
        <>
            {/* one row: نوع اموال + the same buttons the other tables have */}
            <Space className='mt-2' wrap style={{marginBottom: 16}}>
                {typeSelect}
                <Badge color='red' status='processing' text='به معنی ارسال شده'/>
                <Button onClick={() => setFilteredInfo({})}>پاک کردن فیلتر ها</Button>
                <Button onClick={() => {
                    setFilteredInfo({});
                    setHidden([]);
                    setSearchText('');
                    setSearchedColumn('');
                }}>
                    پاک کردن فیلتر و مرتب کننده ها
                </Button>
                <ExportButtons
                    resource='property'
                    params={() => ({...filteredInfo, ...(seesAllOffices ? {} : {inventory: context.office})})}
                />
                <Button onClick={() => handlePrint()}>چاپ</Button>
            </Space>

            {/* second row: choose which columns to hide */}
            <div style={{marginBottom: 16}}>
                <Select
                    mode='multiple'
                    allowClear
                    style={{width: 400}}
                    maxTagCount={2}
                    value={hidden}
                    placeholder='ستون هایی که میخواهید نمایش داده نشود انتخاب کنید.'
                    onChange={(values: string[]) => setHidden(values)}
                    options={HIDEABLE_COLUMNS}
                />
            </div>

            <Table
                bordered
                loading={loading}
                columns={columns.filter(col => !hidden.includes(col.key as string))}
                dataSource={visible}
                rowKey='code'
                tableLayout='fixed'
                scroll={{x: 1300, y: '60vh'}}
                onChange={handleChange}
                pagination={{position: ['bottomCenter'], pageSize: 10, showSizeChanger: true}}
            />

            {/* off-screen print copy of the rows currently shown */}
            <div ref={printRef} style={{position: 'absolute', left: -10000, top: 0, width: 1000, background: '#fff', color: '#000'}}>
                <h3 style={{textAlign: 'center'}}>همه اموال</h3>
                <table style={{width: '100%', borderCollapse: 'collapse', fontSize: 11, direction: 'rtl'}} border={1}>
                    <thead>
                    <tr>
                        <th>ردیف</th>
                        <th>کد اموال</th>
                        <th>نام اموال</th>
                        <th>دسته</th>
                        <th>شماره اموال</th>
                        <th>انبار</th>
                        <th>یوزر</th>
                        <th>محل استفاده</th>
                        <th>وضعیت انتقال</th>
                    </tr>
                    </thead>
                    <tbody>
                    {visible.map((row, index) => (
                        <tr key={row.code}>
                            <td>{index + 1}</td>
                            <td>{row.code}</td>
                            <td>{row.name}</td>
                            <td>{row.category}</td>
                            <td>{row.property_number}</td>
                            <td>{row.inventory}</td>
                            <td>{row.user}</td>
                            <td>{row.using_location}</td>
                            <td>{row.movement_status}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

/* ------------------------------------------------------------------ */
/*  Page: one dropdown. "همه اموال" is the default; picking a category */
/*  filters down to that category's detailed table.                    */
/* ------------------------------------------------------------------ */
const MainProperty: React.FC = () => {
    const context = useContext(Context)
    const {groups, templateOf} = usePropertyTypes()
    // Start on "all" every time the page is entered. Nothing is rendered until that has been applied,
    // otherwise the previously-open category table would flash (and fetch) for one render first.
    const [ready, setReady] = useState(false)
    const [section, setSection] = useState<Section>('report')

    useEffect(() => {
        context.setCurrentPropertyTable(ALL)
        setReady(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const options = [
        {label: 'همه اموال', value: ALL},
        ...groups.map(group => ({
            label: group.label,
            options: group.children.map(child => ({value: child.key, label: child.key})),
        })),
    ]

    const icons: Record<string, React.ReactNode> = Object.fromEntries(
        groups.flatMap(group => group.children.map(child => [child.key, child.icon]))
    )

    const selected = context.currentPropertyTable || ALL
    const showAll = selected === ALL
    // named CategoryTable so it does not shadow antd's Table imported above
    const CategoryTable = showAll ? null : TABLES[templateOf(selected)]

    const typeSelect = (
        <Select
            id='property-table-select'
            className='min-w-[260px] max-w-[360px]'
            showSearch
            placeholder='نوع اموال را انتخاب کنید'
            optionFilterProp='label'
            notFoundContent='موردی یافت نشد'
            listHeight={440}
            value={selected}
            onChange={(value: string) => context.setCurrentPropertyTable(value)}
            options={options}
            optionRender={option => option.value === ALL ? (
                <span style={{fontWeight: 600}}>{option.label}</span>
            ) : (
                <Space size={8}>
                    <span style={{color: 'var(--text-muted)', display: 'inline-flex'}}>
                        {icons[option.value as string]}
                    </span>
                    {option.label}
                </Space>
            )}
        />
    )

    if (!ready) return null

    // same permission rule as the old menu: a button is disabled when the user lacks every listed permission
    const canUse = (needs?: string[]) => !needs || needs.some(p => context.permissionD.includes(p))

    const report = showAll ? (
        <AllPropertiesTable typeSelect={typeSelect}/>
    ) : (
        <>
            {/*
              Category tables bring their own toolbar (first child below). On wide screens the grid puts the
              نوع اموال select in the same row as that toolbar, exactly like the "all" view; on narrow screens
              it simply stacks above it. Assumes each category table renders its toolbar first.
            */}
            <style>{`
                .prop-host { display: block; }
                .prop-host > .prop-type { margin-bottom: 16px; }
                @media (min-width: 1450px) {
                    .prop-host { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 12px; align-items: start; }
                    .prop-host > .prop-type { grid-column: 1; grid-row: 1; margin: 8px 0 0; }
                    .prop-host > .prop-type label { display: none; }
                    .prop-host > :nth-child(2) { grid-column: 2; grid-row: 1; }
                    .prop-host > :nth-child(n+3) { grid-column: 1 / -1; }
                }
            `}</style>
            <div className='prop-host'>
                <div className='prop-type flex flex-col gap-1'>
                    <label htmlFor='property-table-select' className='text-[13px]' style={{color: 'var(--text-muted)'}}>
                        نوع اموال
                    </label>
                    {typeSelect}
                </div>
                {CategoryTable ? <CategoryTable/> : null}
            </div>
        </>
    )

    const body =
        section === 'register' ? <RegisterProperty/> :
        section === 'transfer' ? <TransferProperty/> :
        section === 'upload' ? <UploadPropertyFactor/> :
        section === 'stocktaking' ? <StocktakingSection/> :
        report;

    return (
        <>
            {/* title on the start side, section buttons centred in the same row */}
            <div className='mb-4 grid items-center gap-3' style={{gridTemplateColumns: '1fr auto 1fr'}}>
                <h1 className='m-0 text-lg font-semibold' style={{color: 'var(--text)'}}>اموال</h1>
                <Space wrap style={{justifySelf: 'center'}}>
                    {SECTIONS.map(s => (
                        <Button
                            key={s.key}
                            type={section === s.key ? 'primary' : 'default'}
                            disabled={!canUse(s.needs)}
                            onClick={() => setSection(s.key)}
                        >
                            {s.label}
                        </Button>
                    ))}
                </Space>
            </div>
            {body}
        </>
    )
};

export default MainProperty;
