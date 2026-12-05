import React from "react";
import {DateObject} from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

interface Person {
  id?: number,
  prePaidPrice?: number,
  contractPrice?: number,
  commitmentPrice?: number,
  durationContract?: number,
  goodPrice?: number,
  name?: string,
  typeBail2?: string,
  typeBail1?: string,
  full_name?: string,
  date?: string,
  type_form?: string,
  expireDate: string,
  contractNumber: string,
  clearedDate?: string,
  national_id?: string,
  typeBail?: string,
  dateContract?: string,
  firstBail2?: string,
  secondBail2?: string,
  topicContract?: string,
  office?: string,
  job?: string,
  typeContract?: string,
  type?: string,
  firstBail?: string,
  secondBail?: string,
  sex?: string,
  clearedStatus?: boolean,
  receivedDocument?: boolean,
}

const TablePrint = (props: { componentPDF: React.LegacyRef<HTMLDivElement> | undefined, contract: Person[]; }) => {
    const date = new DateObject({calendar: persian})
    const printedAt = new DateObject({calendar: persian, locale: persian_fa}).format('YYYY/MM/DD')

    return (
        <div style={{display: 'none'}}>
            <style>{`
                @page {
                    size: A4 landscape;
                    margin: 10mm;
                }
                .print-report {
                    direction: rtl;
                    font-family: Tahoma, Arial, sans-serif;
                    color: #111;
                }
                .print-report .print-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: baseline;
                    border-bottom: 2px solid #C9861F;
                    padding-bottom: 4pt;
                    margin-bottom: 6pt;
                }
                .print-report .print-title {
                    font-size: 12pt;
                    font-weight: bold;
                }
                .print-report .print-meta {
                    font-size: 8pt;
                    color: #555;
                }
                .print-report table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: fixed;
                    font-size: 6.5pt;
                }
                .print-report thead {
                    display: table-header-group;
                }
                .print-report tr {
                    page-break-inside: avoid;
                }
                .print-report th,
                .print-report td {
                    border: 0.5pt solid #999;
                    padding: 3pt 2pt;
                    text-align: center;
                    overflow-wrap: break-word;
                }
                .print-report thead th {
                    background-color: #E8A03D;
                    color: #111;
                    font-weight: bold;
                    font-size: 6.5pt;
                }
                .print-report tbody tr:nth-child(even) {
                    background-color: #F5F5F4;
                }
                .print-report .row-cleared {
                    background-color: #FDE2E2 !important;
                }
                .print-report .row-expired {
                    background-color: #FFF3C4 !important;
                }
                .print-report .print-legend {
                    display: flex;
                    gap: 12pt;
                    margin-top: 6pt;
                    font-size: 7pt;
                }
                .print-report .legend-swatch {
                    display: inline-block;
                    width: 8pt;
                    height: 8pt;
                    margin-left: 3pt;
                    border: 0.5pt solid #999;
                    vertical-align: middle;
                }
            `}</style>

            <div className="print-report" ref={props.componentPDF}>
                <div className="print-header">
                    <span className="print-title">گزارش قراردادها</span>
                    <span className="print-meta">تاریخ چاپ: {printedAt}</span>
                </div>

                <table className="table">
                    <thead>
                    <tr>
                        <th scope="col">ردیف</th>
                        <th scope="col">شماره ثبت</th>
                        <th scope="col">شماره قرارداد</th>
                        <th scope="col">فرم</th>
                        <th scope="col">نام و نشان</th>
                        <th scope="col">موضوع قرارداد</th>
                        <th scope="col">نوع قرارداد</th>
                        <th scope="col">تایخ قرارداد</th>
                        <th scope="col">مبلغ قرارداد</th>
                        <th scope="col">مبلغ پیش پرداخت</th>
                        <th scope="col">مدت قرارداد</th>
                        <th scope="col">مبلغ حسن انجام کار</th>
                        <th scope="col">نوع ضمانت</th>
                        <th scope="col">مشخصه ضمانت</th>
                        <th scope="col">مبلغ تعهد انجام کار</th>
                        <th scope="col">نوع ضمانت</th>
                        <th scope="col">مشخصه ضمانت</th>
                        <th scope="col">وضعیت تسویه</th>
                        <th scope="col">تاریخ تسویه</th>
                        <th scope="col">وضعیت مدرک</th>
                    </tr>
                    </thead>

                    <tbody>
                    {props.contract.map((data, i) => (
                        <tr key={data.id}
                            className={
                                data.clearedStatus
                                    ? 'row-cleared'
                                    : (date.format().replaceAll('/', '-') > data.expireDate ? 'row-expired' : '')
                            }>
                            <th scope="row">{i + 1}</th>
                            <td>{data.id}</td>
                            <td>{data.contractNumber}</td>
                            <td>{data.type_form}</td>
                            <td>{data.name}</td>
                            <td>{data.topicContract}</td>
                            <td>{data.typeContract}</td>
                            <td>{data.dateContract}</td>
                            <td>{data.contractPrice}</td>
                            <td>{data.prePaidPrice}</td>
                            <td>{data.durationContract}</td>
                            <td>{data.goodPrice}</td>
                            <td>{data.typeBail1}</td>
                            <td>{data.firstBail} _ {data.secondBail}</td>
                            <td>{data.commitmentPrice}</td>
                            <td>{data.typeBail2}</td>
                            <td>{data.firstBail2} _ {data.secondBail2}</td>
                            <td>{data.clearedStatus ? 'تسویه شده' : 'تسویه نشده'}</td>
                            <td>{data.clearedDate}</td>
                            <td>{data.receivedDocument ? 'تحویل داده شده' : 'تحویل داده نشده'}</td>
                        </tr>
                    ))
                    }
                    </tbody>
                </table>

                <div className="print-legend">
                    <span><span className="legend-swatch" style={{backgroundColor: '#FDE2E2'}}/>تسویه شده</span>
                    <span><span className="legend-swatch" style={{backgroundColor: '#FFF3C4'}}/>منقضی و تسویه‌نشده</span>
                </div>
            </div>
        </div>
    )
}

export default TablePrint;