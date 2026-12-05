import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Flex, Form, Image, Input, InputNumber, message, Select, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { createSendFormApi } from './sendFormApi';
import { DESTINATION_OFFICE_OPTIONS, SendFormValues, Product, AllProductRow, ProductLine } from '../../types';
import './SendForm.css';
import {Context} from "../../../../../context";
import {antdTheme} from "../../../../../theme";

const FALLBACK_IMG =
    'data:image/png;base64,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';

/**
 * Inter-office transfer ("send") form: draws down local stock and files it
 * both as a check-out (حواله) and as a transmission record to the
 * receiving office.
 */
const SendForm: React.FC = () => {
    const [form] = Form.useForm<SendFormValues>();
    const navigate = useNavigate();
    const context = useContext(Context);

    const [listProduct, setListProduct] = useState<Product[]>([]);
    const [allProduct, setAllProduct] = useState<AllProductRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const [autoIncrementCheck, setAutoIncrementCheck] = useState<number>();

    const api = useRef(createSendFormApi(() => navigate('/no_access'))).current;

    const filterOption = (input: string, option?: { label: string; value: string | number }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [products, allProducts, inc] = await Promise.all([
                api.getProducts(context.office),
                api.getAllProducts(),
                api.getAutoIncrementCheck(context.office),
            ]);

            setListProduct(products);
            setAllProduct(allProducts);
            form.setFieldsValue({ CheckID: inc.increment, document_type: 'حواله' } as Partial<SendFormValues>);
            setAutoIncrementCheck(inc.id);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.office]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    const handleResetSubmit = async () => {
        form.resetFields();
        await fetchData();
    };

    // Fetches details for the row that changed only.
    const handleProductSelect = async (code: number, rowIndex: number) => {
        const products = await api.getProductByCode(code);
        const found = products[0];
        if (!found) return;
        form.setFieldsValue({
            products: { [rowIndex]: { scale: found.scale, category: found.category, name: found.name } },
        } as Partial<SendFormValues>);
    };

    const scanImage = () => {
        if (document.readyState !== 'complete') return;
        if (!window.ws || window.ws.readyState !== WebSocket.OPEN) {
            message.error('برنامه خاموش است');
            return;
        }
        try {
            window.ws.send('1100');
        } catch {
            message.error('برنامه خاموش است');
        }
    };

    const handleSubmit = async (values: SendFormValues) => {
        setLoading(true);
        try {
            const today = dayjs().locale('fa').format('YYYY-MM-DD');

            const outgoingLines: ProductLine[] = values.products.map((line) => {
                const priorInput = allProduct
                    .filter((p) => p.product === line.product)
                    .reduce((sum, p) => sum + p.input, 0);
                const priorOutput = allProduct
                    .filter((p) => p.product === line.product)
                    .reduce((sum, p) => sum + p.output, 0);

                return {
                    ...line,
                    afterOperator: priorInput - priorOutput - (line.output ?? 0),
                    document_type: values.document_type,
                    systemID: values.CheckID,
                    checkCode: values.CheckID,
                    operator: 'خروج',
                    sender: context.office,
                    receiver: line.consumable,
                    date: today,
                };
            });

            if (values.CheckID != null) {
                await api.submitCheck({
                    code: values.CheckID,
                    inventory: context.office,
                    checks: context.compressed,
                    jsonData: outgoingLines,
                });
                message.success('حواله ثبت شد.');
            }

            await api.postAllProducts(outgoingLines);
            message.success('ثبت شد.');

            if (autoIncrementCheck && values.CheckID != null) {
                await api.bumpAutoIncrementCheck(autoIncrementCheck, values.CheckID + 1);
                message.success('شمارنده حواله بروز شد');
            }

            const transmissionLines: ProductLine[] = outgoingLines.map((line) => ({
                ...line,
                receiver: line.consumable,
                input: line.output ?? null,
                sender: context.office,
                date: today,
            }));

            await api.submitTransmission(transmissionLines);
            message.success('انتقال یافت');

            await handleResetSubmit();
        } catch (error: any) {
            if (error?.response?.status !== 403) {
                message.error('عدم ثبت');
                await handleResetSubmit();
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-send-form">
                <Form form={form} onFinish={handleSubmit} name="SendForm" layout="vertical" autoComplete="off">
                    <div className="wh-section">
                        <div className="wh-section-title">مشخصات مدرک</div>
                        <div className="wh-header-grid">
                            <Form.Item name="CheckID" label="شماره ثبت حواله" className="wh-counter">
                                <InputNumber disabled style={{ width: '100%' }} />
                            </Form.Item>
                            <Form.Item name="document_type" label="نوع مدرک" className="wh-counter">
                                <Input disabled />
                            </Form.Item>
                        </div>

                        <Form.Item label="فایل" style={{ marginTop: 16, marginBottom: 0 }}>
                            <Space.Compact>
                                <Button type="primary" onClick={scanImage} loading={loading}>
                                    اسکن
                                </Button>
                                <Button onClick={() => setVisible(true)}>پیش نمایش</Button>
                            </Space.Compact>
                        </Form.Item>
                        <Image
                            width={200}
                            style={{ display: 'none' }}
                            src="error"
                            fallback={FALLBACK_IMG}
                            preview={{
                                visible,
                                src: context.compressed,
                                onVisibleChange: (value) => setVisible(value),
                            }}
                        />
                    </div>

                    <div className="wh-section">
                        <div className="wh-section-title">اقلام</div>
                        <Form.List name="products">
                            {(subFields, subOpt) => (
                                <Flex vertical gap={14}>
                                    {subFields.map((subField) => (
                                        <div key={subField.key} className="wh-product-row">
                                            <Form.Item
                                                name={[subField.name, 'product']}
                                                label="نام کالا"
                                                rules={[{ required: true }]}
                                            >
                                                <Select
                                                    placeholder="انتخاب کنید"
                                                    optionFilterProp="children"
                                                    showSearch
                                                    filterOption={filterOption}
                                                    onChange={(value) => handleProductSelect(value, subField.name)}
                                                    options={listProduct.map((item) => ({
                                                        label: item.name,
                                                        value: item.code,
                                                    }))}
                                                />
                                            </Form.Item>

                                            <Form.Item name={[subField.name, 'category']} label="گروه">
                                                <Input placeholder="گروه" disabled />
                                            </Form.Item>

                                            <Form.Item
                                                name={[subField.name, 'output']}
                                                label="تعداد"
                                                rules={[{ required: true }]}
                                            >
                                                <InputNumber min={1} placeholder="تعداد" style={{ width: '100%' }} />
                                            </Form.Item>

                                            <Form.Item name={[subField.name, 'scale']} label="مقیاس">
                                                <Input placeholder="مقیاس" disabled />
                                            </Form.Item>

                                            <Form.Item
                                                name={[subField.name, 'consumable']}
                                                label="مقصد (شعبه دریافت‌کننده)"
                                                rules={[{ required: true }]}
                                            >
                                                <Select
                                                    placeholder="انتخاب کنید"
                                                    optionFilterProp="children"
                                                    showSearch
                                                    filterOption={filterOption}
                                                    options={[...DESTINATION_OFFICE_OPTIONS]}
                                                />
                                            </Form.Item>

                                            <CloseOutlined
                                                className="wh-product-row-remove"
                                                onClick={() => subOpt.remove(subField.name)}
                                            />
                                        </div>
                                    ))}

                                    <Button type="dashed" loading={loading} onClick={() => subOpt.add()} block>
                                        اضافه کردن سطر +
                                    </Button>

                                    <div className="wh-submit-bar">
                                        <Button type="primary" block htmlType="submit" loading={loading}>
                                            ثبت
                                        </Button>
                                    </div>
                                </Flex>
                            )}
                        </Form.List>
                    </div>
                </Form>
            </div>
        </ConfigProvider>
    );
};

export default SendForm;