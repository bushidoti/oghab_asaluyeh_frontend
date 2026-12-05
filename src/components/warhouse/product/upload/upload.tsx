import { Button, ConfigProvider, Image, message, Select } from 'antd';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Context } from '../../../../context';
import { useNavigate } from 'react-router-dom';
import { createUploadDocsApi, UploadDocOption, UploadDocType } from './uploadDocsApi';
import './UploadProductDocs.css';
import {antdTheme} from "../../../../theme";

const FALLBACK_IMG =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3PTWBSGcbGzM6GCKqlIBRV0dHRJFarQ0eUT8LH4BnRU0NHR0UEFVdIlFRV7TzRksomPY8uykTk/zewQfKw/9znv4yvJynLv4uLiV2dBoDiBf4qP3/ARuCRABEFAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghggQAQZQKAnYEaQBAQaASKIAQJEkAEEegJmBElAoBEgghgg0Aj8i0JO4OzsrPv69Wv+hi2qPHr0qNvf39+iI97soRIh4f3z58/u7du3SXX7Xt7Z2enevHmzfQe+oSN2apSAPj09TSrb+XKI/f379+08+A0cNRE2ANkupk+ACNPvkSPcAAEibACyXUyfABGm3yNHuAECRNgAZLuYPgEirKlHu7u7XdyytGwHAd8jjNyng4OD7vnz51dbPT8/7z58+NB9+/bt6jU/TI+AGWHEnrx48eJ/EsSmHzx40L18+fLyzxF3ZVMjEyDCiEDjMYZZS5wiPXnyZFbJaxMhQIQRGzHvWR7XCyOCXsOmiDAi1HmPMMQjDpbpEiDCiL358eNHurW/5SnWdIBbXiDCiA38/Pnzrce2YyZ4//59F3ePLNMl4PbpiL2J0L979+7yDtHDhw8vtzzvdGnEXdvUigSIsCLAWavHp/+qM0BcXMd/q25n1vF57TYBp0a3mUzilePj4+7k5KSLb6gt6ydAhPUzXnoPR0dHl79WGTNCfBnn1uvSCJdegQhLI1vvCk+fPu2ePXt2tZOYEV6/fn31dz+shwAR1sP1cqvLntbEN9MxA9xcYjsxS1jWR4AIa2Ibzx0tc44fYX/16lV6NDFLXH+YL32jwiACRBiEbf5KcXoTIsQSpzXx4N28Ja4BQoK7rgXiydbHjx/P25TaQAJEGAguWy0+2Q8PD6/Ki4R8EVl+bzBOnZY95fq9rj9zAkTI2SxdidBHqG9+skdw43borCXO/ZcJdraPWdv22uIEiLA4q7nvvCug8WTqzQveOH26fodo7g6uFe/a17W3+nFBAkRYENRdb1vkkz1CH9cPsVy/jrhr27PqMYvENYNlHAIesRiBYwRy0V+8iXP8+/fvX11Mr7L7ECueb/r48eMqm7FuI2BGWDEG8cm+7G3NEOfmdcTQw4h9/55lhm7DekRYKQPZF2ArbXTAyu4kDYB2YxUzwg0gi/41ztHnfQG26HbGel/crVrm7tNY+/1btkOEAZ2M05r4FB7r9GbAIdxaZYrHdOsgJ/wCEQY0J74TmOKnbxxT9n3FgGGWWsVdowHtjt9Nnvf7yQM2aZU/TIAIAxrw6dOnAWtZZcoEnBpNuTuObWMEiLAx1HY0ZQJEmHJ3HNvGCBBhY6jtaMoEiJB0Z29vL6ls58vxPcO8/zfrdo5qvKO+d3Fx8Wu8zf1dW4p/cPzLly/dtv9Ts/EbcvGAHhHyfBIhZ6NSiIBTo0LNNtScABFyNiqFCBChULMNNSdAhJyNSiECRCjUbEPNCRAhZ6NSiAARCjXbUHMCRMjZqBQiQIRCzTbUnAARcjYqhQgQoVCzDTUnQIScjUohAkQo1GxDzQkQIWejUogAEQo121BzAkTI2agUIkCEQs021JwAEXI2KoUIEKFQsw01J0CEnI1KIQJEKNRsQ80JECFno1KIABEKNdtQcwJEyNmoFCJAhELNNtScABFyNiqFCBChULMNNSdAhJyNSiECRCjUbEPNCRAhZ6NSiAARCjXbUHMCRMjZqBQiQIRCzTbUnAARcjYqhQgQoVCzDTUnQIScjUohAkQo1GxDzQkQIWejUogAEQo121BzAkTI2agUIkCEQs021JwAEXI2KoUIEKFQsw01J0CEnI1KIQJEKNRsQ80JECFno1KIABEKNdtQcwJEyNmoFCJAhELNNtScABFyNiqFCBChULMNNSdAhJyNSiEC/wGgKKC4YMA4TAAAAABJRU5ErkJggg==';

const DOC_TYPE_OPTIONS: { value: UploadDocType; label: string }[] = [
    { value: 'فاکتور', label: 'فاکتور' },
    { value: 'حواله', label: 'حواله' },
];

/**
 * Backfills a scanned image onto a factor/check record that was submitted
 * before the physical document was scanned (e.g. captured on paper on the
 * floor, uploaded once someone's back at a scanner).
 */
export const UploadProductDocs: React.FC = () => {
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<UploadDocType | ''>('');
    const [selectedDocSub, setSelectedDocSub] = useState<number | undefined>(undefined);
    const [listDocs, setListDocs] = useState<UploadDocOption[]>([]);
    const navigate = useNavigate();
    const context = useContext(Context);

    const api = useRef(createUploadDocsApi(() => navigate('/no_access'))).current;

    const filterOption = (input: string, option?: { label: string; value: string | number }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const fetchDocs = useCallback(async () => {
        if (selectedDoc === '') return;
        setLoading(true);
        try {
            const inventory = context.permission === 'مدیر' ? '' : context.office;
            const docs = await api.getDocs(selectedDoc, inventory);
            setListDocs(docs);
        } catch {
            // 403 already handled by the api client's interceptor
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDoc, context.office, context.permission]);

    useEffect(() => {
        void fetchDocs();
    }, [fetchDocs]);

    const handleDocTypeChange = (value: UploadDocType) => {
        setSelectedDoc(value);
        setSelectedDocSub(undefined); // previous selection belonged to the other list — don't carry it over
        setListDocs([]);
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

    const handleUpload = async () => {
        if (selectedDocSub === undefined) return;
        setLoading(true);
        try {
            if (selectedDoc === 'فاکتور') {
                await api.attachFactorImage(selectedDocSub, context.compressed);
                message.success('فاکتور بروز شد.');
            } else if (selectedDoc === 'حواله') {
                await api.attachCheckImage(selectedDocSub, context.compressed);
                message.success('حواله بروز شد.');
            }
        } catch (error: any) {
            if (error?.response?.status === 400) message.error('عدم ثبت');
        } finally {
            setLoading(false);
        }
    };

    const noDocChosen = selectedDoc === '' || selectedDocSub === undefined;

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-upload-docs">
                <div className="wh-upload-toolbar">
                    <Select
                        placeholder="نوع مدرک"
                        value={selectedDoc || undefined}
                        onChange={handleDocTypeChange}
                        options={DOC_TYPE_OPTIONS}
                        style={{ width: 160 }}
                    />

                    <Select
                        className="wh-upload-doc-select"
                        placeholder={selectedDoc ? `${selectedDoc} انتخاب کنید` : 'ابتدا نوع مدرک را انتخاب کنید'}
                        optionFilterProp="children"
                        allowClear
                        showSearch
                        disabled={selectedDoc === ''}
                        loading={loading}
                        value={selectedDocSub}
                        onChange={(value: number | undefined) => setSelectedDocSub(value)}
                        filterOption={filterOption}
                        options={listDocs.map((item) => ({
                            label: `کد سیستم ${item.code} شناسه ${selectedDoc} ${
                                selectedDoc === 'فاکتور' ? item.jsonData[0]?.document_code : item.jsonData[0]?.checkCode
                            } انبار ${item.inventory}`,
                            value: item.code,
                        }))}
                    />

                    <Button type="primary" disabled={noDocChosen} onClick={scanImage} loading={loading}>
                        اسکن
                    </Button>
                    <Button disabled={noDocChosen} onClick={() => setVisible(true)} loading={loading}>
                        پیش نمایش
                    </Button>
                    <Button
                        type="dashed"
                        htmlType="submit"
                        disabled={noDocChosen || context.compressed === ''}
                        onClick={handleUpload}
                        loading={loading}
                    >
                        بارگزاری
                    </Button>
                </div>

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
        </ConfigProvider>
    );
};