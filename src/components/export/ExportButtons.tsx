import React, {useState} from 'react';
import {Button, Dropdown, message} from 'antd';
import {DownloadOutlined, FileExcelOutlined, FilePdfOutlined} from '@ant-design/icons';
import {downloadExport, exportErrorMessage, ExportKind, ExportParams} from './exportFile';

interface Props {
    /** API resource name, e.g. "product", "allproducts", "documents", "property" */
    resource: string;
    /** The current table filters; a function is evaluated at click time so it is always up to date. */
    params?: ExportParams | (() => ExportParams);
    size?: 'small' | 'middle' | 'large';
}

/** "خروجی" dropdown: Excel (all columns) or PDF (first 12 columns) of exactly what the table filters show. */
const ExportButtons: React.FC<Props> = ({resource, params = {}, size}) => {
    const [loading, setLoading] = useState(false);

    const run = async (kind: ExportKind) => {
        setLoading(true);
        try {
            await downloadExport(resource, kind, typeof params === 'function' ? params() : params);
            message.success('فایل دریافت شد.');
        } catch (error) {
            message.error(await exportErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dropdown
            disabled={loading}
            menu={{
                items: [
                    {key: 'xlsx', label: 'Excel', icon: <FileExcelOutlined/>},
                    {key: 'pdf', label: 'PDF', icon: <FilePdfOutlined/>},
                ],
                onClick: ({key}) => void run(key as ExportKind),
            }}
        >
            <Button size={size} loading={loading} icon={<DownloadOutlined/>}>خروجی</Button>
        </Dropdown>
    );
};

export default ExportButtons;
