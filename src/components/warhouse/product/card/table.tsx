import React from 'react';
import type { FormInstance } from 'antd';
import type { ProductLedgerRow } from './productCardApi';
import '../TablePrint.css';

interface TablePrintProps {
    componentPDF: React.LegacyRef<HTMLTableElement> | undefined;
    productSub: ProductLedgerRow[];
    form: FormInstance;
}

/**
 * Hidden table used only as the source node for react-to-print — it's never
 * shown on screen (see .wh-print-table-wrapper), only rendered onto paper.
 * Deliberately plain/light regardless of the app's dark theme: legibility
 * on white paper, not on a warehouse monitor, is what matters here.
 */
const TablePrint: React.FC<TablePrintProps> = ({ componentPDF, productSub, form }) => {
    return (
        <div className="m-4 table-responsive text-nowrap rounded-3 wh-print-table-wrapper">
            <table
                className="table table-hover table-fixed text-center align-middle table-bordered border-primary bg-light"
                ref={componentPDF}
                style={{ direction: 'rtl' }}
            >
                <thead>
                    <tr>
                        <td colSpan={13} className="td">
                            {form.getFieldValue(['product', 'name'])} ------- کد کالا {form.getFieldValue(['product', 'code'])}
                        </td>
                    </tr>
                    <tr>
                        <th className="th" scope="col">ردیف</th>
                        <th className="th" scope="col">نوع سند</th>
                        <th className="th" scope="col">شناسه سند</th>
                        <th className="th" scope="col">تاریخ</th>
                        <th className="th" scope="col">عملیات</th>
                        <th className="th" scope="col">مقیاس</th>
                        <th className="th" scope="col">تعداد</th>
                        <th className="th" scope="col">موجودی</th>
                        <th className="th" scope="col">مورد مصرف</th>
                        <th className="th" scope="col">خریدار</th>
                        <th className="th" scope="col">فروشنده</th>
                        <th className="th" scope="col">گیرنده</th>
                        <th className="th" scope="col">اصلاحیه</th>
                    </tr>
                </thead>

                <tbody>
                    {productSub.map((row, i) => (
                        <tr key={row.id}>
                            <th className="th" scope="row">{i + 1}</th>
                            <td className="td">{row.document_type}</td>
                            <td className="td">{row.document_code}</td>
                            <td className="td">{row.date}</td>
                            <td className="td">{row.operator}</td>
                            <td className="td">{row.scale}</td>
                            <td className="td">{row.operator === 'خروج' ? row.output : row.input}</td>
                            <td className="td">{row.afterOperator}</td>
                            <td className="td">{row.consumable}</td>
                            <td className="td">{row.buyer}</td>
                            <td className="td">{row.seller}</td>
                            <td className="td">{row.receiver}</td>
                            <td className="td">{row.amendment}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TablePrint;