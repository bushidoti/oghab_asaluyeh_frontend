import React, {useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {Alert, Button, Card, Empty, Input, message, Popconfirm, Select, Space, Table} from 'antd';
import type {ColumnsType} from 'antd/es/table';
import {QuestionCircleOutlined, SendOutlined} from '@ant-design/icons';
import axios from 'axios';
import {useNavigate} from 'react-router-dom';
import Url from '../../../api-configue';
import {Context} from '../../../../context';

const {TextArea} = Input;

/** Must match PROPERTY_WAREHOUSE_CODES in the backend settings exactly. */
const OFFICES = ['دفتر مرکزی', 'چابهار', 'دزفول', 'جاسک', 'بیشه کلا', 'اورهال تهران', 'اورهال اصفهان'];

const PENDING = 'در انتظار تایید';

const auth = () => ({headers: {Authorization: 'Bearer ' + localStorage.getItem('access_token')}});

interface PropertyRow {
    code: number;
    name: string;
    category: string;
    inventory: string;
    dst_inventory: string;
    movement_status: string;
    movement_description: string;
    movement_message: string;

    [key: string]: any;
}

/* ------------------------------------------------------------------ */
/*  Send: pick a property from a searchable list, choose destination   */
/* ------------------------------------------------------------------ */
const SendSection: React.FC<{ refreshKey: number; onSent: () => void }> = ({refreshKey, onSent}) => {
    const [loadingList, setLoadingList] = useState(true);
    const [list, setList] = useState<PropertyRow[]>([]);
    const [code, setCode] = useState<number | null>(null);
    const [destiny, setDestiny] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [busy, setBusy] = useState(false);

    // every property the user can see, so the dropdown can be searched by code or name
    useEffect(() => {
        let cancelled = false;
        setLoadingList(true);
        axios.get<PropertyRow[]>(`${Url}/api/property/?fields=code,name,category,inventory,dst_inventory,movement_status`, auth())
            .then(({data}) => {
                if (!cancelled) setList(data);
            })
            .catch(() => {
                if (!cancelled) message.error('لیست اموال بارگذاری نشد');
            })
            .finally(() => {
                if (!cancelled) setLoadingList(false);
            });
        return () => {
            cancelled = true;
        };
    }, [refreshKey]);

    // items already waiting for a receiver can't be sent again
    const sendable = useMemo(() => list.filter(row => row.movement_status !== PENDING), [list]);

    const found = useMemo(() => sendable.find(row => row.code === code) ?? null, [sendable, code]);

    const canSend = !!found && destiny !== '' && description.trim() !== '';

    const send = async () => {
        if (!found) return;
        setBusy(true);
        try {
            await axios.patch(`${Url}/api/property/${found.code}/`, {
                movement_status: PENDING,
                dst_inventory: destiny,
                movement_description: description,
            }, auth());
            message.success('انتقال ثبت شد');
            setCode(null);
            setDestiny('');
            setDescription('');
            onSent();
        } catch (error: any) {
            message.error(error?.response?.status === 403 ? 'دسترسی لازم را ندارید' : 'ثبت انتقال انجام نشد');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Space direction='vertical' size='middle' style={{display: 'flex'}}>
            <Select<number>
                showSearch
                allowClear
                loading={loadingList}
                placeholder='کد یا نام اموال را جستجو و انتخاب کنید'
                className='w-full max-w-[560px]'
                value={code ?? undefined}
                onChange={value => {
                    setCode(value ?? null);
                    setDestiny('');
                    setDescription('');
                }}
                // matches typed text against the whole label, which contains the code, name and category
                filterOption={(input, option) =>
                    String(option?.label ?? '').toLowerCase().includes(input.trim().toLowerCase())
                }
                notFoundContent={loadingList ? 'در حال بارگذاری…' : 'موردی یافت نشد'}
                options={sendable.map(row => ({
                    value: row.code,
                    label: `${row.code} - ${row.name ?? ''} (${row.category ?? ''})`,
                }))}
            />

            {found && (
                <>
                    <div className='flex flex-wrap gap-x-8 gap-y-1 text-[13.5px]'>
                        <span><b>کد:</b> {found.code}</span>
                        <span><b>نام:</b> {found.name}</span>
                        <span><b>دسته:</b> {found.category}</span>
                        <span><b>انبار فعلی:</b> {found.inventory}</span>
                    </div>

                    <div className='flex flex-wrap items-start gap-3'>
                        <Select
                            placeholder='مقصد'
                            style={{width: 180}}
                            value={destiny || undefined}
                            onChange={setDestiny}
                            options={OFFICES
                                .filter(office => office !== found.inventory)
                                .map(office => ({value: office, label: office}))}
                        />
                        <TextArea
                            className='w-[280px]'
                            placeholder='توضیحات'
                            autoSize
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                        <Popconfirm
                            title='ارسال اموال'
                            description={`ارسال «${found.name}» به ${destiny || '…'} ؟`}
                            okText='بله'
                            cancelText='خیر'
                            disabled={!canSend}
                            onConfirm={send}
                        >
                            <Button type='primary' icon={<SendOutlined/>} disabled={!canSend} loading={busy}>
                                ثبت انتقال
                            </Button>
                        </Popconfirm>
                    </div>
                </>
            )}
        </Space>
    );
};

/* ------------------------------------------------------------------ */
/*  Receive: properties other offices sent to MY office                */
/* ------------------------------------------------------------------ */
const ReceiveSection: React.FC<{ refreshKey: number }> = ({refreshKey}) => {
    const context = useContext(Context);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [rows, setRows] = useState<PropertyRow[]>([]);
    const [counters, setCounters] = useState<any[]>([]);

    const fetchData = useCallback(async () => {
        try {
            const [props, incr] = await Promise.all([
                axios.get(`${Url}/api/property/?movement_status=${PENDING}&dst_inventory=${context.office}`, auth()),
                axios.get(`${Url}/api/autoincrement_property/?inventory=${context.office}`, auth()),
            ]);
            setRows(props.data);
            setCounters(incr.data);
        } catch (error: any) {
            if (error?.response?.status === 403) navigate('/no_access');
        } finally {
            setLoading(false);
        }
    }, [context.office, navigate]);

    useEffect(() => {
        void fetchData();
    }, [fetchData, refreshKey]);

    const reject = async (record: PropertyRow) => {
        try {
            await axios.patch(`${Url}/api/property/${record.code}/`, {
                movement_status: 'رد شد',
                dst_inventory: '',
                movement_description: '',
            }, auth());
            message.error('رد شد');
        } catch {
            message.error('رد کردن انجام نشد');
        }
        await fetchData();
    };

    const receive = async (record: PropertyRow) => {
        const counter = counters.find(c => c.name === record.category);
        if (!counter) {
            message.error('شمارنده این دسته برای انبار شما تعریف نشده است');
            return;
        }
        const sourceCode = record.code;
        try {
            // 1) take the next code atomically (no two users can get the same one)
            const {data: next} = await axios.post(`${Url}/api/autoincrement_property/${counter.id}/next/`, {}, auth());
            // 2) create the property in my office
            await axios.post(`${Url}/api/property/`, {
                ...record,
                code: next.increment,
                inventory: context.office,
                movement_status: 'دریافت شد',
                dst_inventory: '',
                movement_description: '',
                movement_message: `دریافت شده از انبار ${record.inventory} با کد ${sourceCode}`,
            }, auth());
            // 3) only now close the transfer on the sender's record
            await axios.patch(`${Url}/api/property/${sourceCode}/`, {
                movement_status: 'ارسال شده',
                movement_message: `ارسال شده به ${context.office} `,
                dst_inventory: '',
                movement_description: '',
            }, auth());
            message.success('دریافت شد');
        } catch {
            message.error('دریافت انجام نشد؛ دوباره تلاش کنید');
        }
        await fetchData();
    };

    const columns: ColumnsType<PropertyRow> = [
        {align: 'center', title: 'ردیف', width: 70, render: (_v, _r, index) => index + 1},
        {align: 'center', title: 'دسته', dataIndex: 'category'},
        {align: 'center', title: 'کد اموال', dataIndex: 'code'},
        {align: 'center', title: 'نام اموال', dataIndex: 'name'},
        {align: 'center', title: 'مبدا', dataIndex: 'inventory'},
        {align: 'center', title: 'مقصد', dataIndex: 'dst_inventory'},
        {align: 'center', title: 'شرح', dataIndex: 'movement_description'},
        {
            align: 'center',
            title: 'عملیات',
            render: (_v, record) => (
                <Space>
                    <Popconfirm
                        title='رد کردن اموال'
                        description='آیا از رد کردن اموال و برگشت مطمئنید ؟'
                        icon={<QuestionCircleOutlined style={{color: 'red'}}/>}
                        okText='بله'
                        cancelText='خیر'
                        onConfirm={() => reject(record)}
                    >
                        <Button htmlType='button' danger type='primary'>رد</Button>
                    </Popconfirm>
                    <Popconfirm
                        title='دریافت اموال'
                        description='آیا از صحت اطلاعات و دریافت اموال مطمئنید ؟'
                        okText='بله'
                        cancelText='خیر'
                        onConfirm={() => receive(record)}
                    >
                        <Button htmlType='button' type='primary'>تایید</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <Table
            loading={loading}
            columns={columns}
            rowKey='code'
            scroll={{x: 'max-content'}}
            locale={{emptyText: <Empty description='اموالی برای دریافت وجود ندارد'/>}}
            pagination={{position: ['bottomCenter']}}
            dataSource={rows}
        />
    );
};

/* ------------------------------------------------------------------ */
/*  The single page                                                    */
/* ------------------------------------------------------------------ */
const TransferProperty: React.FC = () => {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <Space direction='vertical' size='large' style={{display: 'flex'}}>
            <Card title='ارسال اموال به انبار دیگر'>
                <SendSection refreshKey={refreshKey} onSent={() => setRefreshKey(k => k + 1)}/>
            </Card>
            <Card title='دریافت اموال ارسال‌شده برای انبار شما'>
                <ReceiveSection refreshKey={refreshKey}/>
            </Card>
        </Space>
    );
};

export default TransferProperty;
