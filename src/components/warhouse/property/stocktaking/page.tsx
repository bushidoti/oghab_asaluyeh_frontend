import React, {useContext, useEffect, useState} from 'react';
import {Alert, Button, Checkbox, Empty, Input, message, Modal, Popconfirm, Space, Table} from 'antd';
import type {ColumnsType, ColumnType} from 'antd/es/table';
import axios from 'axios';
import {Context} from '../../../../context';
import Url from '../../../api-configue';

type Result = 'confirmed' | 'shortage' | 'surplus';

interface Entry {
    id: number;
    property_code: number;
    name: string;
    category: string;
    property_number: string;
    user: string;
    using_location: string;
    result: Result | null;
    description: string;
}

interface ReportRow {
    code: number;
    name: string;
    category: string;
    property_number: string;
    user: string;
    using_location: string;
    result: Result;
    description: string;
}

interface Report {
    inventory: string;
    opened_at: string;
    closed_at: string;
    opened_by: string;
    closed_by: string;
    total: number;
    counts: Record<Result, number>;
    rows: ReportRow[];
}

interface Cycle {
    id: number;
    inventory: string;
    status: 'open' | 'closed';
    opened_at: string;
    opened_by: string;
    closed_at: string | null;
    closed_by: string;
    report: Report | null;
    entries?: Entry[];
}

const RESULT_LABEL: Record<Result, string> = {
    confirmed: 'رویت شده',
    shortage: 'کسری',
    surplus: 'اضافه',
};

const auth = () => ({headers: {Authorization: 'Bearer ' + localStorage.getItem('access_token')}});

const fmt = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString('fa-IR') : '—');

const errorText = (error: any, fallback: string) => error?.response?.data?.detail ?? fallback;

const StocktakingSection: React.FC = () => {
    const context = useContext(Context);
    const canChange = context.permissionD.includes('Can change property');

    const [loading, setLoading] = useState(true);
    const [cycles, setCycles] = useState<Cycle[]>([]);
    const [current, setCurrent] = useState<Cycle | null>(null);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [busy, setBusy] = useState(false);
    const [viewing, setViewing] = useState<Cycle | null>(null);

    const load = async () => {
        setLoading(true);
        try {
            const {data} = await axios.get<Cycle[]>(
                `${Url}/api/stocktaking/cycles/?inventory=${encodeURIComponent(context.office)}`, auth());
            setCycles(data);
            const open = data.find(c => c.status === 'open') ?? null;
            if (open) {
                const {data: detail} = await axios.get<Cycle>(`${Url}/api/stocktaking/cycles/${open.id}/`, auth());
                setCurrent(detail);
                setEntries(detail.entries ?? []);
            } else {
                setCurrent(null);
                setEntries([]);
            }
        } catch (error: any) {
            message.error(errorText(error, 'بارگذاری انبارگردانی انجام نشد'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.office]);

    const isOpen = current?.status === 'open';
    const editable = isOpen && canChange;
    const checkedCount = entries.filter(e => e.result).length;
    const allChecked = entries.length > 0 && checkedCount === entries.length;

    const start = async () => {
        setBusy(true);
        try {
            await axios.post(`${Url}/api/stocktaking/cycles/`, {inventory: context.office}, auth());
            message.success('دوره انبارگردانی شروع شد');
            await load();
        } catch (error: any) {
            message.error(errorText(error, 'شروع دوره انجام نشد'));
        } finally {
            setBusy(false);
        }
    };

    // the three checkboxes are one choice: ticking one clears the others
    const setResult = async (entry: Entry, result: Result | null) => {
        setEntries(prev => prev.map(e => (e.id === entry.id ? {...e, result} : e)));
        try {
            await axios.patch(`${Url}/api/stocktaking/entries/${entry.id}/`, {result}, auth());
        } catch (error: any) {
            message.error(errorText(error, 'ذخیره نشد'));
            await load();
        }
    };

    const setDescription = (id: number, description: string) =>
        setEntries(prev => prev.map(e => (e.id === id ? {...e, description} : e)));

    const saveDescription = async (entry: Entry) => {
        try {
            await axios.patch(`${Url}/api/stocktaking/entries/${entry.id}/`, {description: entry.description}, auth());
        } catch (error: any) {
            message.error(errorText(error, 'شرح ذخیره نشد'));
        }
    };

    const close = async () => {
        if (!current) return;
        setBusy(true);
        try {
            await axios.post(`${Url}/api/stocktaking/cycles/${current.id}/close/`, {}, auth());
            message.success('دوره بسته شد و گزارش ذخیره شد');
            await load();
        } catch (error: any) {
            message.error(errorText(error, 'بستن دوره انجام نشد'));
        } finally {
            setBusy(false);
        }
    };

    const resultColumn = (result: Result, title: string): ColumnType<Entry> => ({
        align: 'center',
        title,
        width: 90,
        render: (_v, entry) => (
            <Checkbox
                checked={entry.result === result}
                disabled={!editable}
                onChange={e => setResult(entry, e.target.checked ? result : null)}
            />
        ),
    });

    const columns: ColumnsType<Entry> = [
        {align: 'center', title: 'ردیف', width: 70, render: (_v, _r, index) => index + 1},
        {align: 'center', title: 'کد اموال', dataIndex: 'property_code', width: 120},
        {align: 'center', title: 'نام اموال', dataIndex: 'name'},
        {align: 'center', title: 'دسته', dataIndex: 'category'},
        {align: 'center', title: 'شماره اموال', dataIndex: 'property_number'},
        {align: 'center', title: 'یوزر', dataIndex: 'user'},
        resultColumn('confirmed', 'رویت شده'),
        resultColumn('shortage', 'کسری'),
        resultColumn('surplus', 'اضافه'),
        {
            align: 'center',
            title: 'شرح',
            width: 240,
            render: (_v, entry) => (
                <Input
                    size='small'
                    value={entry.description}
                    disabled={!editable}
                    onChange={e => setDescription(entry.id, e.target.value)}
                    onBlur={() => saveDescription(entry)}
                />
            ),
        },
    ];

    const reportColumns: ColumnsType<ReportRow> = [
        {align: 'center', title: 'ردیف', width: 70, render: (_v, _r, index) => index + 1},
        {align: 'center', title: 'کد اموال', dataIndex: 'code'},
        {align: 'center', title: 'نام اموال', dataIndex: 'name'},
        {align: 'center', title: 'دسته', dataIndex: 'category'},
        {align: 'center', title: 'شماره اموال', dataIndex: 'property_number'},
        {align: 'center', title: 'یوزر', dataIndex: 'user'},
        {align: 'center', title: 'نتیجه', dataIndex: 'result', render: r => RESULT_LABEL[r as Result]},
        {align: 'center', title: 'شرح', dataIndex: 'description'},
    ];

    const historyColumns: ColumnsType<Cycle> = [
        {align: 'center', title: 'شماره دوره', dataIndex: 'id'},
        {align: 'center', title: 'تاریخ شروع', render: (_v, c) => fmt(c.opened_at)},
        {align: 'center', title: 'تاریخ بستن', render: (_v, c) => fmt(c.closed_at)},
        {align: 'center', title: 'شروع کننده', dataIndex: 'opened_by'},
        {align: 'center', title: 'بستن کننده', dataIndex: 'closed_by'},
        {align: 'center', title: 'رویت شده', render: (_v, c) => c.report?.counts.confirmed ?? '—'},
        {align: 'center', title: 'کسری', render: (_v, c) => c.report?.counts.shortage ?? '—'},
        {align: 'center', title: 'اضافه', render: (_v, c) => c.report?.counts.surplus ?? '—'},
        {
            align: 'center',
            title: 'گزارش',
            render: (_v, c) => (c.report ? <Button type='link' onClick={() => setViewing(c)}>مشاهده</Button> : null),
        },
    ];

    const closedCycles = cycles.filter(c => c.status === 'closed');

    return (
        <Space direction='vertical' size='large' style={{display: 'flex'}}>
            {current ? (
                <>
                    <Space wrap>
                        <span><b>دوره #{current.id}</b></span>
                        <span>شروع: {fmt(current.opened_at)}</span>
                        <span>بررسی شده: {checkedCount} از {entries.length}</span>
                    </Space>

                    {!allChecked && (
                        <Alert
                            type='info'
                            showIcon
                            message='هر مورد باید یکی از گزینه‌های رویت شده، کسری یا اضافه را داشته باشد تا دوره بسته شود.'
                        />
                    )}

                    <Table
                        bordered
                        rowKey='id'
                        loading={loading}
                        columns={columns}
                        dataSource={entries}
                        scroll={{x: 'max-content'}}
                        pagination={{position: ['bottomCenter'], pageSize: 20}}
                    />

                    <div style={{display: 'flex', justifyContent: 'center'}}>
                        <Popconfirm
                            title='بستن دوره'
                            description='پس از بستن، نتایج قابل تغییر نیست و گزارش ذخیره می‌شود. ادامه می‌دهید؟'
                            okText='بله'
                            cancelText='خیر'
                            disabled={!allChecked || !canChange}
                            onConfirm={close}
                        >
                            <Button type='primary' size='large' disabled={!allChecked || !canChange} loading={busy}>
                                بستن دوره
                            </Button>
                        </Popconfirm>
                    </div>
                </>
            ) : (
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                    <Empty description='دوره انبارگردانی باز نیست'/>
                    <Button type='primary' disabled={!canChange} loading={busy} onClick={start}>
                        شروع دوره انبارگردانی
                    </Button>
                </div>
            )}

            <div>
                <h2 className='mb-3 text-base font-semibold' style={{color: 'var(--text)'}}>گزارش دوره‌های بسته شده</h2>
                <Table
                    rowKey='id'
                    loading={loading}
                    columns={historyColumns}
                    dataSource={closedCycles}
                    pagination={{position: ['bottomCenter']}}
                />
            </div>

            <Modal
                open={!!viewing}
                title={`گزارش دوره ${viewing?.id ?? ''}`}
                onCancel={() => setViewing(null)}
                footer={null}
                width={1000}
            >
                {viewing?.report && (
                    <Space direction='vertical' style={{display: 'flex'}}>
                        <Space wrap>
                            <span>انبار: {viewing.report.inventory}</span>
                            <span>شروع: {fmt(viewing.report.opened_at)}</span>
                            <span>بسته شدن: {fmt(viewing.report.closed_at)}</span>
                            <span>تعداد کل: {viewing.report.total}</span>
                            <span>رویت شده: {viewing.report.counts.confirmed}</span>
                            <span>کسری: {viewing.report.counts.shortage}</span>
                            <span>اضافه: {viewing.report.counts.surplus}</span>
                        </Space>
                        <Table
                            size='small'
                            rowKey='code'
                            columns={reportColumns}
                            dataSource={viewing.report.rows}
                            scroll={{x: 'max-content', y: '55vh'}}
                            pagination={{pageSize: 20}}
                        />
                    </Space>
                )}
            </Modal>
        </Space>
    );
};

export default StocktakingSection;
