import React from 'react';
import type { ReportRow } from './reportProductApi';
import '../TablePrint.css';

interface ReportProductPrintProps {
    componentPDF: React.LegacyRef<HTMLTableElement> | undefined;
    productSub: ReportRow[];
}

/**
 * Same caveat as MainProductPrint: the original only showed this component's
 * prop signature (componentPDF + productSub, no form/contract), not its
 * contents, so this is a best-effort rebuild spanning this page's full
 * column set. Swap in your real ./table.tsx here if you have one — just
 * keep the `productSub` prop name, or adjust ReportProduct.tsx to match.
 */
const ReportProductPrint: React.FC<ReportProductPrintProps> = ({ componentPDF, productSub }) => {
    return (
        <div className="m-4 table-responsive text-nowrap rounded-3 wh-print-table-wrapper">
            <table
                className="table table-hover table-fixed text-center align-middle table-bordered border-primary bg-light"
                ref={componentPDF}
                style={{ direction: 'rtl' }}
            >
                <thead>
                    <tr>
                        <td colSpan={16} className="td">
                            گزارش کالاها
                        </td>
                    </tr>
                    <tr>
                        <th className="th" scope="col">ردیف</th>
                        <th className="th" scope="col">نام کالا</th>
                        <th className="th" scope="col">کد کالا</th>
                        <th className="th" scope="col">گروه</th>
                        <th className="th" scope="col">نوع سند</th>
                        <th className="th" scope="col">شماره ثبت سیستم</th>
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
                        <th className="th" scope="col">انبار</th>
                    </tr>
                </thead>

                <tbody>
                    {productSub.map((row, i) => (
                        <tr key={row.id}>
                            <th className="th" scope="row">{i + 1}</th>
                            <td className="td">{row.name}</td>
                            <td className="td">{row.product}</td>
                            <td className="td">{row.category}</td>
                            <td className="td">{row.document_type}</td>
                            <td className="td">{row.systemID}</td>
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
                            <td className="td">{row.inventory}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReportProductPrint;
