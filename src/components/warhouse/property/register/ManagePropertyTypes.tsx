import React, {useContext, useState} from 'react';
import axios, {AxiosError} from 'axios';
import {Button, Form, Input, List, message, Modal, Popconfirm, Select, Tag} from 'antd';
import {DeleteOutlined, PlusOutlined} from '@ant-design/icons';
import Url from '../../../api-configue';
import {Context} from '../../../../context';
import {BUILT_IN_GROUPS, usePropertyTypes} from '../propertyTypes';

interface Props {
    /** called with the new type's name so the register page can open its form right away */
    onCreated?: (name: string) => void;
}

const authHeaders = () => ({Authorization: 'Bearer ' + localStorage.getItem('access_token')});

/** First readable message from a DRF error ({field: [..]} or {detail}). */
const errorText = (error: unknown): string => {
    const data = (error as AxiosError<Record<string, unknown>>)?.response?.data;
    if (data && typeof data === 'object') {
        const first = Object.values(data)[0];
        const text = Array.isArray(first) ? first[0] : first;
        if (typeof text === 'string') return text;
    }
    return 'انجام نشد. دوباره تلاش کنید.';
};

/** Button + dialog where a manager adds a property type (and deletes unused ones). */
const ManagePropertyTypes: React.FC<Props> = ({onCreated}) => {
    const context = useContext(Context);
    const {custom, reload} = usePropertyTypes();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    if (context.permission !== 'مدیر') return null; // the server enforces this too

    const add = async (values: { name: string; group: string; template: string }) => {
        setSaving(true);
        try {
            const {data} = await axios.post(`${Url}/api/property-types/`, values, {headers: authHeaders()});
            await reload();
            message.success('نوع جدید اضافه شد.');
            form.resetFields();
            setOpen(false);
            onCreated?.(data.name);
        } catch (error) {
            message.error(errorText(error));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id: number) => {
        try {
            await axios.delete(`${Url}/api/property-types/${id}/`, {headers: authHeaders()});
            await reload();
            message.success('حذف شد.');
        } catch (error) {
            message.error(errorText(error));
        }
    };

    return (
        <>
            <Button size='large' icon={<PlusOutlined/>} onClick={() => setOpen(true)}>نوع جدید</Button>
            <Modal
                title='افزودن نوع اموال'
                open={open}
                onCancel={() => setOpen(false)}
                footer={null}
                destroyOnClose
                width={520}
            >
                <Form form={form} layout='vertical' requiredMark={false} onFinish={add} className='mt-4'>
                    <Form.Item name='name' label='نام نوع' extra='مثلاً: اثاثه ورزشی'
                               rules={[{required: true, message: 'نام را وارد کنید'}, {min: 2, message: 'حداقل ۲ حرف'}]}>
                        <Input maxLength={50} autoComplete='off'/>
                    </Form.Item>
                    <Form.Item name='group' label='در کدام گروه نمایش داده شود؟'
                               rules={[{required: true, message: 'گروه را انتخاب کنید'}]}>
                        <Select placeholder='انتخاب کنید'
                                options={BUILT_IN_GROUPS.map(group => ({value: group.label, label: group.label}))}/>
                    </Form.Item>
                    <Form.Item name='template' label='شبیه کدام نوع باشد؟'
                               extra='فرم ثبت، ستون‌های جدول و فرم ویرایش از همین نوع استفاده می‌شود.'
                               rules={[{required: true, message: 'یک نوع را انتخاب کنید'}]}>
                        <Select
                            showSearch
                            optionFilterProp='label'
                            placeholder='انتخاب کنید'
                            listHeight={320}
                            options={BUILT_IN_GROUPS.map(group => ({
                                label: group.label,
                                options: group.children.map(child => ({value: child.key, label: child.key})),
                            }))}
                            onChange={(value: string) => {
                                if (!form.getFieldValue('group')) {
                                    const group = BUILT_IN_GROUPS.find(g => g.children.some(c => c.key === value));
                                    if (group) form.setFieldValue('group', group.label);
                                }
                            }}
                        />
                    </Form.Item>
                    <Button type='primary' htmlType='submit' block loading={saving}>افزودن</Button>
                </Form>

                {custom.length > 0 && (
                    <div className='mt-6'>
                        <h4 className='mb-2 text-[15px] font-semibold' style={{color: 'var(--text)'}}>نوع‌های تعریف‌شده</h4>
                        <List
                            size='small'
                            dataSource={custom}
                            renderItem={type => (
                                <List.Item
                                    actions={[
                                        <Popconfirm key='del' title='این نوع حذف شود؟' okText='حذف' cancelText='انصراف'
                                                    onConfirm={() => void remove(type.id)}>
                                            <Button type='text' danger size='small' icon={<DeleteOutlined/>}
                                                    aria-label={`حذف ${type.name}`}/>
                                        </Popconfirm>,
                                    ]}
                                >
                                    <div className='flex flex-wrap items-center gap-2'>
                                        <span className='font-medium'>{type.name}</span>
                                        <Tag>{type.group}</Tag>
                                        <span className='text-xs' style={{color: 'var(--text-muted)'}}>
                                            شبیه: {type.template}
                                        </span>
                                    </div>
                                </List.Item>
                            )}
                        />
                        <p className='mt-2 text-xs' style={{color: 'var(--text-muted)'}}>
                            نوعی که برایش اموال ثبت شده باشد قابل حذف نیست.
                        </p>
                    </div>
                )}
            </Modal>
        </>
    );
};

export default ManagePropertyTypes;
