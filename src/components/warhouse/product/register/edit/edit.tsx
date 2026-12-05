import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, Input, InputNumber, InputRef, message, Select, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { createEditDocApi } from './editDocApi';
import { ConfigProvider } from 'antd';
import {
    DOCUMENT_TYPE_OPTIONS,
    OUTPUT_DOCUMENT_TYPE_OPTIONS,
    EditDocValues,
    OptionItem,
    Product,
    AllProductRow,
    ProductLine,
} from '../../types';
import './EditDoc.css';
import {Context} from "../../../../../context";
import {antdTheme} from "../../../../../theme";

/** The doc type is encoded in the URL (…/فاکتور/123 or …/حواله/123). */
function useDocTypeFromUrl() {
    return useMemo(() => decodeURIComponent(window.location.pathname.split('/').slice(-2)[0]), []);
}

/**
 * Recomputes a product's running balance for an edited line: start from the
 * inventory-wide balance, subtract what THIS document originally
 * contributed (so we don't double count), then apply the new value.
 */
function computeBaseBalance(productCode: number, systemID: number | string | undefined, rowDetailed: AllProductRow[]) {
    const totalInput = rowDetailed.filter((r) => r.product === productCode).reduce((sum, r) => sum + r.input, 0);
    const totalOutput = rowDetailed.filter((r) => r.product === productCode).reduce((sum, r) => sum + r.output, 0);
    const ownDocInput = rowDetailed
        .filter((r) => r.systemID === systemID && r.product === productCode)
        .reduce((sum, r) => sum + r.input, 0);
    return totalInput - totalOutput - ownDocInput;
}

export const EditDoc: React.FC = () => {
    const context = useContext(Context);
    const navigate = useNavigate();
    const docType = useDocTypeFromUrl();
    const isCheck = docType !== 'فاکتور';

    const [form] = Form.useForm<EditDocValues>();
    const inputRef = useRef<InputRef>(null);

    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [option, setOption] = useState<OptionItem[]>([]);
    const [listProduct, setListProduct] = useState<Product[]>([]);
    const [docProductRows, setDocProductRows] = useState<AllProductRow[]>([]); // this doc's own allproducts rows (has row ids)
    const [rowDetailed, setRowDetailed] = useState<AllProductRow[]>([]); // whole-inventory rows, for balance recompute

    const api = useRef(createEditDocApi(() => navigate('/no_access'))).current;

    const filterOption = (input: string, option?: { label: string; value: string | number }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const doc = isCheck ? await api.getCheck(context.path) : await api.getFactor(context.path);
            const firstLine = doc.jsonData[0];

            if (isCheck) {
                form.setFieldsValue({
                    CheckID: doc.code,
                    receiver: firstLine?.receiver,
                    document_type: 'حواله',
                    products: doc.jsonData,
                } as Partial<EditDocValues>);
            } else {
                form.setFieldsValue({
                    FactorID: doc.code,
                    receiver: firstLine?.receiver,
                    seller: firstLine?.seller,
                    buyer: firstLine?.buyer,
                    document_code: firstLine?.document_code,
                    document_type: 'فاکتور',
                    products: doc.jsonData,
                } as Partial<EditDocValues>);
            }

            const [docRows, allRows, consumables, products] = await Promise.all([
                api.getDocProductRows(context.office, context.path, docType),
                api.getAllProductRows(context.office),
                api.getConsumables(),
                api.getProducts(context.office),
            ]);

            setDocProductRows(docRows);
            setRowDetailed(allRows);
            setOption(consumables);
            setListProduct(products);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.office, context.path, docType, isCheck]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    const handleAddConsumable = async (e: React.MouseEvent) => {
        e.preventDefault();
        try {
            const res = await api.addConsumable(name);
            if (res.status === 201) {
                message.success('اضافه شد');
                setName('');
                await fetchData();
                setTimeout(() => inputRef.current?.focus(), 0);
            }
        } catch (error: any) {
            if (error?.response?.status === 405) message.error('موجود است!');
        }
    };

    // Fetches details for the row that changed only.
    const handleProductSelect = async (code: number, rowIndex: number) => {
        const products = await api.getProductByCode(code);
        const found = products[0];
        if (!found) return;
        form.setFieldsValue({
            products: { [rowIndex]: { scale: found.scale, category: found.category, name: found.name } },
        } as Partial<EditDocValues>);
    };

    const handleSubmit = async (values: EditDocValues) => {
        setLoading(true);
        try {
            const updatedLines: ProductLine[] = values.products.map((line) => {
                const balance = computeBaseBalance(line.product, line.systemID, rowDetailed);
                if (isCheck) {
                    return {
                        ...line,
                        receiver: values.receiver,
                        amendment: 'اصلاح شده',
                        afterOperator: balance - (line.output ?? 0),
                    };
                }
                return {
                    ...line,
                    receiver: values.receiver,
                    buyer: values.buyer,
                    seller: values.seller,
                    document_code: values.document_code,
                    amendment: 'اصلاح شده',
                    afterOperator: balance + (line.input ?? 0),
                };
            });

            if (isCheck && values.CheckID != null) {
                await api.updateCheck(values.CheckID, { code: values.CheckID, jsonData: updatedLines });
            } else if (values.FactorID != null) {
                await api.updateFactor(values.FactorID, { code: values.FactorID, jsonData: updatedLines });
            }
            message.success('ویرایش شد!');

            // Each original allproducts row (docProductRows) corresponds
            // positionally to the same-index edited line.
            await Promise.all(
                docProductRows.map((row, i) =>
                    row.id != null && updatedLines[i] ? api.updateProductRow(row.id, updatedLines[i]) : null
                )
            );
            message.success('ویرایش شد.');
        } catch (error: any) {
            if (error?.response?.status === 400) message.error('عدم ثبت');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-edit-form">
                <div className="wh-amend-banner">این مدرک قبلاً ثبت شده — ذخیره، نسخه اصلاح‌شده را جایگزین می‌کند.</div>

                <Form
                    form={form}
                    name={isCheck ? 'OutputForm' : 'InputForm'}
                    layout="vertical"
                    onFinish={handleSubmit}
                    autoComplete="off"
                >
                    <div className="wh-section">
                        <div className="wh-section-title">مشخصات مدرک</div>
                        <div className="wh-header-grid">
                            {isCheck ? (
                                <Form.Item name="CheckID" label="شماره ثبت حواله" className="wh-counter">
                                    <InputNumber disabled style={{ width: '100%' }} />
                                </Form.Item>
                            ) : (
                                <Form.Item name="FactorID" label="شماره ثبت فاکتور" className="wh-counter">
                                    <InputNumber disabled style={{ width: '100%' }} />
                                </Form.Item>
                            )}

                            <Form.Item
                                name="document_type"
                                label="نوع مدرک"
                                rules={[{ required: true }]}
                                className="wh-counter"
                            >
                                <Select
                                    disabled
                                    placeholder="انتخاب کنید"
                                    options={(isCheck ? OUTPUT_DOCUMENT_TYPE_OPTIONS : DOCUMENT_TYPE_OPTIONS).map(
                                        (opt) => ({ value: opt.value, label: opt.label })
                                    )}
                                />
                            </Form.Item>

                            {!isCheck && (
                                <Form.Item name="document_code" label="شناسه مدرک" rules={[{ required: true }]}>
                                    <Input placeholder="شناسه مدرک" />
                                </Form.Item>
                            )}

                            <Form.Item name="receiver" label="نام گیرنده" rules={[{ required: true }]}>
                                <Input placeholder="نام گیرنده" />
                            </Form.Item>

                            {!isCheck && (
                                <>
                                    <Form.Item name="buyer" label="خریدار" rules={[{ required: true }]}>
                                        <Input placeholder="نام خریدار" />
                                    </Form.Item>
                                    <Form.Item name="seller" label="فروشنده" rules={[{ required: true }]}>
                                        <Input placeholder="فروشنده" />
                                    </Form.Item>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="wh-section">
                        <div className="wh-section-title">اقلام</div>
                        <Form.List name="products">
                            {(subFields) => (
                                <Flex vertical gap={14}>
                                    {subFields.map((subField) => (
                                        <div
                                            key={subField.key}
                                            className={`wh-product-row ${isCheck ? '' : 'wh-product-row-compact'}`}
                                        >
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
                                                        label: `${item.name} کد: ${item.code}`,
                                                        value: item.code,
                                                    }))}
                                                />
                                            </Form.Item>

                                            <Form.Item name={[subField.name, 'category']} label="گروه">
                                                <Input placeholder="گروه" disabled />
                                            </Form.Item>

                                            <Form.Item
                                                name={[subField.name, isCheck ? 'output' : 'input']}
                                                label="تعداد"
                                                rules={[{ required: true }]}
                                            >
                                                <InputNumber min={0} placeholder="تعداد" style={{ width: '100%' }} />
                                            </Form.Item>

                                            <Form.Item name={[subField.name, 'scale']} label="مقیاس">
                                                <Input placeholder="مقیاس" disabled />
                                            </Form.Item>

                                            {isCheck && (
                                                <Form.Item
                                                    name={[subField.name, 'consumable']}
                                                    label="مورد مصرف"
                                                    rules={[{ required: true }]}
                                                >
                                                    <Select
                                                        placeholder="انتخاب کنید"
                                                        optionFilterProp="children"
                                                        showSearch
                                                        filterOption={filterOption}
                                                        dropdownRender={(menu) => (
                                                            <>
                                                                {menu}
                                                                <Divider style={{ margin: '8px 0' }} />
                                                                <Space style={{ margin: 10 }}>
                                                                    <Input
                                                                        placeholder="آیتم مورد نظر را بنویسید"
                                                                        ref={inputRef}
                                                                        value={name}
                                                                        onChange={(e) => setName(e.target.value)}
                                                                    />
                                                                    <Button
                                                                        type="primary"
                                                                        icon={<PlusOutlined />}
                                                                        onClick={handleAddConsumable}
                                                                    />
                                                                </Space>
                                                            </>
                                                        )}
                                                        options={option.map((item) => ({
                                                            label: item.value,
                                                            value: item.value,
                                                        }))}
                                                    />
                                                </Form.Item>
                                            )}
                                        </div>
                                    ))}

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