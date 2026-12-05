import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CloseOutlined, PlusOutlined } from '@ant-design/icons';
import {
    Button,
    Checkbox,
    CheckboxProps,
    ConfigProvider,
    Divider,
    Flex,
    Form,
    Image,
    Input,
    InputNumber,
    InputRef,
    message,
    Select,
    Space,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { createInputFormApi } from './inputFormApi';
import { DOCUMENT_TYPE_OPTIONS, InputFormValues, OptionItem, Product, AllProductRow, ProductLine } from '../../types';
import './InputForm.css';
import {Context} from "../../../../../context";
import {antdTheme} from "../../../../../theme";

const FALLBACK_IMG =
    'data:image/png;base64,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';

/**
 * "Goods in" entry form. On submit it:
 *  1. computes the running balance (afterOperator) for each line,
 *  2. optionally files a factor (فاکتور) record when document_type is فاکتور,
 *  3. posts the movement rows to allproducts,
 *  4. optionally mirrors the same lines back out as a "حواله" (check-out)
 *     when "خروج همزمان" is ticked, and
 *  5. bumps whichever auto-increment counters were used.
 */
const InputForm: React.FC = () => {
    const [form] = Form.useForm<InputFormValues>();
    const inputRef = useRef<InputRef>(null);
    const navigate = useNavigate();
    const context = useContext(Context);

    // Inline "add new ..." mini-forms inside the product/category/consumable selects
    const [name, setName] = useState('');
    const [nameCons, setNameCons] = useState('');
    const [productName, setProductName] = useState('');
    const [productScale, setProductScale] = useState('');
    const [productCategory, setProductCategory] = useState('');

    const [option, setOption] = useState<OptionItem[]>([]);
    const [optionCons, setOptionCons] = useState<OptionItem[]>([]);
    const [listProduct, setListProduct] = useState<Product[]>([]);
    const [allProduct, setAllProduct] = useState<AllProductRow[]>([]);

    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const [autoOut, setAutoOut] = useState(false);
    const [isFactor, setIsFactor] = useState(false);

    const [autoIncrement, setAutoIncrement] = useState<number>();
    const [autoIncrementFactor, setAutoIncrementFactor] = useState<number>();
    const [autoIncrementCheck, setAutoIncrementCheck] = useState<number>();

    const api = useRef(createInputFormApi(() => navigate('/no_access'))).current;

    const filterOption = (input: string, option?: { label: string; value: string | number }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            // Independent reads — run in parallel instead of one-after-another.
            const [categories, products, consumables, allProducts, inc, incFactor, incCheck] = await Promise.all([
                api.getCategories(),
                api.getProducts(context.office),
                api.getConsumables(),
                api.getAllProducts(),
                api.getAutoIncrement(context.office),
                api.getAutoIncrementFactor(context.office),
                api.getAutoIncrementCheck(context.office),
            ]);

            setOption(categories);
            setListProduct(products);
            setOptionCons(consumables);
            setAllProduct(allProducts);

            form.setFieldsValue({
                code: inc.increment,
                FactorID: incFactor.increment,
                CheckID: incCheck.increment,
            } as Partial<InputFormValues>);
            setAutoIncrement(inc.id);
            setAutoIncrementFactor(incFactor.id);
            setAutoIncrementCheck(incCheck.id);
        } catch {
            // 403 is already redirected by the api client's interceptor.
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

    const focusInputSoon = () => setTimeout(() => inputRef.current?.focus(), 0);

    const handleAddCategory = async (e: React.MouseEvent) => {
        e.preventDefault();
        try {
            const res = await api.addCategory(name);
            if (res.status === 201) {
                message.success('اضافه شد');
                setName('');
                await fetchData();
                focusInputSoon();
            }
        } catch (error: any) {
            if (error?.response?.status === 400) message.error('! موجود است');
        }
    };

    const handleAddConsumable = async (e: React.MouseEvent) => {
        e.preventDefault();
        try {
            const res = await api.addConsumable(nameCons);
            if (res.status === 201) {
                message.success('اضافه شد');
                setNameCons('');
                await fetchData();
                focusInputSoon();
            }
        } catch (error: any) {
            if (error?.response?.status === 400) message.error('! موجود است');
        }
    };

    const handleAddProduct = async (e: React.MouseEvent) => {
        e.preventDefault();
        const code = form.getFieldValue('code');
        try {
            const res = await api.addProduct({
                code,
                name: productName,
                category: productCategory,
                scale: productScale,
                inventory: context.office,
            });
            if (res.status === 201) {
                message.success('اضافه شد');
                if (autoIncrement) {
                    await api.bumpAutoIncrement(autoIncrement, code + 1);
                    message.success('کد کالا بروز شد');
                }
                setProductCategory('');
                setProductName('');
                setProductScale('');
                await fetchData();
                focusInputSoon();
            }
        } catch {
            // handled by interceptor / silently ignored, matching prior behavior
        }
    };

    // Fetch details for the ONE row that changed, instead of re-fetching
    // every row on every change (the previous implementation refetched all
    // rows' details on any single row's selection).
    const handleProductSelect = async (code: number, rowIndex: number) => {
        const products = await api.getProductByCode(code);
        const found = products[0];
        if (!found) return;
        form.setFieldsValue({
            products: {
                [rowIndex]: { scale: found.scale, category: found.category, name: found.name },
            },
        } as Partial<InputFormValues>);
    };

    const onCheckboxChange: CheckboxProps['onChange'] = (e) => setAutoOut(e.target.checked);

    // window.ws is the bridge to the local scanner app. If that app isn't
    // running (or hasn't finished connecting), .send() throws — this used to
    // surface as an uncaught "Still in CONNECTING state" error with no
    // explanation for the operator. Now it fails as a clear message instead.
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

    const handleSubmit = async (values: InputFormValues) => {
        setLoading(true);
        try {
            const today = dayjs().locale('fa').format('YYYY-MM-DD');

            const incomingLines: ProductLine[] = values.products.map((line) => {
                const priorInput = allProduct
                    .filter((p) => p.product === line.product)
                    .reduce((sum, p) => sum + p.input, 0);
                const priorOutput = allProduct
                    .filter((p) => p.product === line.product)
                    .reduce((sum, p) => sum + p.output, 0);

                return {
                    ...line,
                    afterOperator: priorInput - priorOutput + (line.input ?? 0),
                    document_code: values.document_code,
                    document_type: values.document_type,
                    buyer: values.buyer,
                    seller: values.seller,
                    receiver: values.receiver,
                    systemID: isFactor ? values.FactorID : '',
                    factorCode: isFactor ? values.FactorID : '',
                    operator: 'ورود',
                    date: today,
                };
            });

            if (isFactor && values.FactorID != null) {
                await api.submitFactor({
                    code: values.FactorID,
                    inventory: context.office,
                    factor: context.compressed,
                    jsonData: incomingLines,
                });
                message.success('فاکتور ثبت شد.');
            }

            await api.postAllProducts(incomingLines);
            message.success('ثبت شد.');

            if (isFactor && autoIncrementFactor && values.FactorID != null) {
                await api.bumpAutoIncrementFactor(autoIncrementFactor, values.FactorID + 1);
                message.success('شمارنده فاکتور بروز شد');
            }

            if (autoOut) {
                const outgoingLines: ProductLine[] = incomingLines.map((line) => ({
                    ...line,
                    afterOperator: (line.afterOperator ?? 0) - (line.input ?? 0),
                    output: line.input ?? 0,
                    input: null,
                    buyer: '',
                    seller: '',
                    document_code: '',
                    receiver: values.receiver,
                    document_type: 'حواله',
                    systemID: values.CheckID,
                    checkCode: values.CheckID,
                    factorCode: null,
                    operator: 'خروج',
                    date: today,
                }));

                if (values.CheckID != null) {
                    await api.submitCheck({
                        code: values.CheckID,
                        inventory: context.office,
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
            }

            await handleResetSubmit();
        } catch (error: any) {
            if (error?.response?.status === 400) {
                message.error('عدم ثبت');
                await handleResetSubmit();
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-input-form">
                <Form
                    form={form}
                    onFinish={handleSubmit}
                    name="InputForm"
                    layout="vertical"
                    autoComplete="off"
                    onValuesChange={(changed, values) => {
                        if (changed) setIsFactor(values.document_type === 'فاکتور');
                    }}
                >
                    <div className={`wh-toggle-row ${autoOut ? 'is-active' : ''}`}>
                        <Checkbox onChange={onCheckboxChange}>خروج کالا های این فاکتور همزمان با ورود</Checkbox>
                    </div>

                    <div className="wh-section">
                        <div className="wh-section-title">مشخصات مدرک</div>
                        <div className="wh-header-grid">
                            <Form.Item name="code" label="کد کالای جدید" className="wh-counter">
                                <InputNumber disabled style={{ width: '100%' }} />
                            </Form.Item>

                            {isFactor && (
                                <Form.Item name="FactorID" label="شماره ثبت فاکتور" className="wh-counter">
                                    <InputNumber disabled style={{ width: '100%' }} />
                                </Form.Item>
                            )}

                            {autoOut && (
                                <Form.Item name="CheckID" label="شماره ثبت حواله" className="wh-counter">
                                    <InputNumber disabled style={{ width: '100%' }} />
                                </Form.Item>
                            )}

                            <Form.Item name="document_type" label="نوع مدرک" rules={[{ required: true }]}>
                                <Select placeholder="انتخاب کنید" options={[...DOCUMENT_TYPE_OPTIONS]} />
                            </Form.Item>

                            <Form.Item name="document_code" label="شناسه مدرک" rules={[{ required: true }]}>
                                <Input placeholder="شناسه مدرک" />
                            </Form.Item>

                            <Form.Item name="receiver" label="نام گیرنده" rules={[{ required: true }]}>
                                <Input placeholder="نام گیرنده" />
                            </Form.Item>

                            {isFactor && (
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

                        {isFactor && (
                            <>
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
                            </>
                        )}
                    </div>

                    <div className="wh-section">
                        <div className="wh-section-title">اقلام</div>
                        <Form.List name="products">
                            {(subFields, subOpt) => (
                                <Flex vertical gap={14}>
                                    {subFields.map((subField) => (
                                        <div
                                            key={subField.key}
                                            className={`wh-product-row ${autoOut ? 'has-consumable' : ''}`}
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
                                                    dropdownRender={(menu) => (
                                                        <>
                                                            {menu}
                                                            <Divider style={{ margin: '8px 0' }} />
                                                            <Space style={{ margin: 10 }}>
                                                                <Input
                                                                    placeholder="نام کالا"
                                                                    ref={inputRef}
                                                                    value={productName}
                                                                    onChange={(e) => setProductName(e.target.value)}
                                                                />
                                                                <Input
                                                                    placeholder="مقایس"
                                                                    value={productScale}
                                                                    onChange={(e) => setProductScale(e.target.value)}
                                                                />
                                                            </Space>
                                                            <Select
                                                                placeholder="گروه"
                                                                style={{ marginBottom: 10, width: '100%' }}
                                                                optionFilterProp="children"
                                                                showSearch
                                                                getPopupContainer={(trigger) => trigger.parentElement}
                                                                onChange={(value) => setProductCategory(value)}
                                                                filterOption={filterOption}
                                                                dropdownRender={(menu) => (
                                                                    <>
                                                                        {menu}
                                                                        <Divider style={{ margin: '8px 0' }} />
                                                                        <Space style={{ margin: 10 }}>
                                                                            <Input
                                                                                placeholder="آیتم مورد نظر را بنویسید"
                                                                                value={name}
                                                                                onChange={(e) => setName(e.target.value)}
                                                                            />
                                                                            <Button
                                                                                type="primary"
                                                                                icon={<PlusOutlined />}
                                                                                onClick={handleAddCategory}
                                                                            />
                                                                        </Space>
                                                                    </>
                                                                )}
                                                                options={option.map((item) => ({
                                                                    label: item.value,
                                                                    value: item.value,
                                                                }))}
                                                            />
                                                            <Button
                                                                type="primary"
                                                                block
                                                                icon={<PlusOutlined />}
                                                                onClick={handleAddProduct}
                                                            />
                                                        </>
                                                    )}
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
                                                name={[subField.name, 'input']}
                                                label="تعداد"
                                                rules={[{ required: true }]}
                                            >
                                                <InputNumber min={0} placeholder="تعداد" style={{ width: '100%' }} />
                                            </Form.Item>

                                            <Form.Item name={[subField.name, 'scale']} label="مقیاس">
                                                <Input placeholder="مقیاس" disabled />
                                            </Form.Item>

                                            {autoOut && (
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
                                                                        value={nameCons}
                                                                        onChange={(e) => setNameCons(e.target.value)}
                                                                    />
                                                                    <Button
                                                                        type="primary"
                                                                        icon={<PlusOutlined />}
                                                                        onClick={handleAddConsumable}
                                                                    />
                                                                </Space>
                                                            </>
                                                        )}
                                                        options={optionCons.map((item) => ({
                                                            label: item.value,
                                                            value: item.value,
                                                        }))}
                                                    />
                                                </Form.Item>
                                            )}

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

export default InputForm;