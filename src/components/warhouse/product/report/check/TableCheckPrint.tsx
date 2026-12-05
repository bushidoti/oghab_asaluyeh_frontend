import React from 'react';
import type { CheckDoc } from './productCheckApi';
import '../../TablePrint.css';

interface TableCheckPrintProps {
    componentPDF: React.LegacyRef<HTMLTableElement> | undefined;
    Check: CheckDoc;
}

/**
 * Same caveat as the other print components in this app: I don't have your
 * actual ./table_check.tsx, only its prop signature from usage
 * (componentPDF + Check), so this is a best-effort rebuild matching this
 * page's columns. Swap in your real file if you have one.
 */
const TableCheckPrint: React.FC<TableCheckPrintProps> = ({ componentPDF, Check }) => {
    return (
        <div className="m-4 table-responsive text-nowrap rounded-3 wh-print-table-wrapper">
            <table
                className="table table-hover table-fixed text-center align-middle table-bordered border-primary bg-light"
                ref={componentPDF}
                style={{ direction: 'rtl' }}
            >
                <thead>
                    <tr>
                        <td colSpan={9} className="td">
                            حواله شماره {Check.code}
                        </td>
                    </tr>
                    <tr>
                        <th className="th" scope="col">ردیف</th>
                        <th className="th" scope="col">کد کالا</th>
                        <th className="th" scope="col">نام کالا</th>
                        <th className="th" scope="col">تعداد</th>
                        <th className="th" scope="col">مقیاس</th>
                        <th className="th" scope="col">گروه</th>
                        <th className="th" scope="col">مورد مصرف</th>
                        <th className="th" scope="col">تاریخ</th>
                        <th className="th" scope="col">گیرنده</th>
                    </tr>
                </thead>

                <tbody>
                    {Check.jsonData.map((row, i) => (
                        <tr key={row.product}>
                            <th className="th" scope="row">{i + 1}</th>
                            <td className="td">{row.product}</td>
                            <td className="td">{row.name}</td>
                            <td className="td">{row.output}</td>
                            <td className="td">{row.scale}</td>
                            <td className="td">{row.category}</td>
                            <td className="td">{row.consumable}</td>
                            <td className="td">{row.date}</td>
                            <td className="td">{row.receiver}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TableCheckPrint;
