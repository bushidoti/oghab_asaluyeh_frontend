import React from 'react';
import type { ProductListRow } from './mainProductApi';
import '../TablePrint.css';

interface MainProductPrintProps {
    componentPDF: React.LegacyRef<HTMLTableElement> | undefined;
    products: ProductListRow[];
}

/**
 * I don't have your actual print component for this list view (the original
 * only showed the prop signature via a type error, not its contents), so
 * this is a best-effort rebuild matching this page's columns. If you already
 * have a working ./table.tsx here, keep it — just make sure MainProduct.tsx
 * below calls it with the same `products` prop name, or adjust the prop name
 * to match your existing file.
 */
const MainProductPrint: React.FC<MainProductPrintProps> = ({ componentPDF, products }) => {
    return (
        <div className="m-4 table-responsive text-nowrap rounded-3 wh-print-table-wrapper">
            <table
                className="table table-hover table-fixed text-center align-middle table-bordered border-primary bg-light"
                ref={componentPDF}
                style={{ direction: 'rtl' }}
            >
                <thead>
                    <tr>
                        <td colSpan={8} className="td">
                            فهرست کالاها
                        </td>
                    </tr>
                    <tr>
                        <th className="th" scope="col">ردیف</th>
                        <th className="th" scope="col">کد کالا</th>
                        <th className="th" scope="col">نام کالا</th>
                        <th className="th" scope="col">گروه</th>
                        <th className="th" scope="col">ورود</th>
                        <th className="th" scope="col">خروج</th>
                        <th className="th" scope="col">مانده</th>
                        <th className="th" scope="col">مقیاس</th>
                        <th className="th" scope="col">انبار</th>
                    </tr>
                </thead>

                <tbody>
                    {products.map((row, i) => (
                        <tr key={row.code}>
                            <th className="th" scope="row">{i + 1}</th>
                            <td className="td">{row.code}</td>
                            <td className="td">{row.name}</td>
                            <td className="td">{row.category}</td>
                            <td className="td">{row.input}</td>
                            <td className="td">{row.output}</td>
                            <td className="td">{row.left_stock}</td>
                            <td className="td">{row.scale}</td>
                            <td className="td">{row.inventory}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MainProductPrint;
