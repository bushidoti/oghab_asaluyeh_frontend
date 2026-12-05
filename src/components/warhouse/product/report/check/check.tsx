import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Button, ConfigProvider, Image, message, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import TableCheckPrint from './TableCheckPrint';
import { createProductCheckApi, CheckDoc } from './productCheckApi';
import type { ProductLine } from '../../types';
import './ProductCheck.css';
import {Context} from "../../../../../context";
import {antdTheme} from "../../../../../theme";

const FALLBACK_IMG =
    'data:image/png;base64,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';

/**
 * Views a single check (حواله) document: its scanned image (preview,
 * download, print) and the line items that were checked out on it.
 */
const ProductCheck: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const navigate = useNavigate();
    const [check, setCheck] = useState<CheckDoc>();
    const context = useContext(Context);
    const [visible, setVisible] = useState(false);
    const componentPDF = useRef(null);

    const api = useRef(createProductCheckApi(() => navigate('/no_access'))).current;

    const generatePDF = useReactToPrint({
        content: () => componentPDF.current,
        documentTitle: 'کالا ها',
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.getCheck(context.path);
            setCheck(data);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [context.path]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    // Previously this fetched the image into a Blob and then discarded it,
    // re-requesting the ORIGINAL remote URL for the actual download — the
    // fetch did nothing useful. For a cross-origin image, the `download`
    // attribute is commonly ignored by the browser unless the href is a
    // same-origin object URL, so the "download" could silently just open
    // the image in a new tab instead. Now the fetched Blob is what actually
    // gets downloaded.
    const handleDownload = async () => {
        if (!check?.checks) return;
        setDownloading(true);
        try {
            const response = await fetch(check.checks);
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = `${check.code}.jpg`;
            link.click();
            URL.revokeObjectURL(objectUrl);
        } catch {
            message.error('دانلود ناموفق بود');
        } finally {
            setDownloading(false);
        }
    };

    const columns: ColumnsType<ProductLine> = [
        {
            align: 'center',
            title: 'ردیف',
            dataIndex: 'index',
            fixed: 'left',
            width: '4.88%',
            key: 'index',
            render: (_value, _record, index) => index + 1,
        },
        { title: 'کد کالا', align: 'center', dataIndex: 'product', key: 'product' },
        { title: 'نام کالا', align: 'center', dataIndex: 'name', key: 'name' },
        { title: 'تعداد', align: 'center', dataIndex: 'output', key: 'output' },
        { title: 'مقیاس', align: 'center', dataIndex: 'scale', key: 'scale' },
        { title: 'گروه', align: 'center', dataIndex: 'category', key: 'category' },
        { title: 'مورد مصرف', align: 'center', dataIndex: 'consumable', key: 'consumable' },
        { title: 'تاریخ', align: 'center', dataIndex: 'date', key: 'date' },
        { title: 'گیرنده', align: 'center', dataIndex: 'receiver', key: 'receiver' },
    ];

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-check-page">
                <div className="wh-toolbar">
                    <Button type="primary" loading={loading} onClick={() => setVisible(true)}>
                        مشاهده
                    </Button>
                    <Button onClick={handleDownload} loading={downloading} disabled={!check?.checks}>
                        دانلود
                    </Button>
                    <Button onClick={generatePDF}>چاپ</Button>
                </div>

                <Image
                    width={200}
                    style={{ display: 'none' }}
                    src="error"
                    fallback={FALLBACK_IMG}
                    preview={{
                        visible,
                        src: check?.checks,
                        onVisibleChange: (value) => setVisible(value),
                    }}
                />

                <Table
                    bordered
                    loading={loading}
                    columns={columns}
                    rowKey="product"
                    pagination={{ position: ['bottomCenter'] }}
                    dataSource={check?.jsonData}
                />

                {check !== undefined && <TableCheckPrint componentPDF={componentPDF} Check={check} />}
            </div>
        </ConfigProvider>
    );
};

export default ProductCheck;