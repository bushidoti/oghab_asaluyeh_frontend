import React, {useContext, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import axios from 'axios';
import {
    AppstoreOutlined,
    CheckCircleOutlined,
    ContainerOutlined,
    FileOutlined,
    LeftOutlined,
    SolutionOutlined,
    WarningOutlined,
    ClockCircleOutlined,
} from '@ant-design/icons';
import Url from '../api-configue';
import {Context} from '../../context';

interface Section {
    title: string;
    desc: string;
    to: string;
    icon: React.ReactNode;
    /** any one of these permissions makes the section visible (same rules as the menu) */
    needs: string[];
}

const sections: Section[] = [
    {title: 'انبار', desc: 'کالاها، ورود و خروج، موجودی', to: '/warhouse/product', icon: <AppstoreOutlined/>, needs: ['Can view product']},
    {title: 'اموال', desc: 'ثبت و پیگیری اموال و دارایی‌ها', to: '/warhouse/property', icon: <ContainerOutlined/>, needs: ['Can view property']},
    {title: 'قراردادها', desc: 'قراردادها و مدارک اشخاص', to: '/contract', icon: <SolutionOutlined/>, needs: ['Can view document', 'Can view person']},
    {title: 'اسناد', desc: 'گزارش اسناد اموال منقول و غیرمنقول', to: '/document/report', icon: <FileOutlined/>, needs: ['Can view movable', 'Can view immovable']},
];

/** "پنجشنبه ۱۲ آذر ۱۴۰۵" - built from parts so the order is the same in every browser. */
const persianDate = (date: Date): string => {
    const parts = new Intl.DateTimeFormat('fa-IR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})
        .formatToParts(date)
        .reduce<Record<string, string>>((acc, part) => ({...acc, [part.type]: part.value}), {});
    return [parts.weekday, parts.day, parts.month, parts.year].filter(Boolean).join(' ');
};

interface Dashboard {
    warehouse?: { low_stock: number; low_stock_threshold: number };
    property?: { pending_transfers: number };
}

interface Attention {
    key: string;
    tone: 'warning' | 'info';
    icon: React.ReactNode;
    text: string;
    to: string;
}

const Home: React.FC = () => {
    const context = useContext(Context);
    const [dashboard, setDashboard] = useState<Dashboard | null | undefined>(undefined); // undefined = loading

    useEffect(() => {
        let cancelled = false;
        axios.get(`${Url}/api/dashboard/`, {
            headers: {Authorization: 'Bearer ' + localStorage.getItem('access_token')},
        })
            .then(({data}) => !cancelled && setDashboard(data))
            .catch(() => !cancelled && setDashboard(null)); // older backend or no access: just hide the panel
        return () => {
            cancelled = true;
        };
    }, []);

    const today = persianDate(new Date());
    const visible = sections.filter(s => s.needs.some(p => context.permissionD.includes(p as never)));

    const attention: Attention[] = [];
    if (dashboard?.warehouse && dashboard.warehouse.low_stock > 0) {
        attention.push({
            key: 'low',
            tone: 'warning',
            icon: <WarningOutlined/>,
            text: `${dashboard.warehouse.low_stock.toLocaleString('fa-IR')} کالا موجودی کم دارد (${dashboard.warehouse.low_stock_threshold.toLocaleString('fa-IR')} یا کمتر)`,
            to: '/warhouse/product',
        });
    }
    if (dashboard?.property && dashboard.property.pending_transfers > 0) {
        attention.push({
            key: 'pending',
            tone: 'info',
            icon: <ClockCircleOutlined/>,
            text: `${dashboard.property.pending_transfers.toLocaleString('fa-IR')} مورد اموال منتظر تأیید است`,
            to: '/warhouse/property/sent',
        });
    }

    return (
        <div className='flex flex-col gap-8'>
            <div>
                <h2 className='text-xl sm:text-2xl font-semibold m-0' style={{color: 'var(--text)'}}>
                    به سامانه مدیریتی شرکت فرودگاهی عقاب عسلویه خوش آمدید!
                </h2>
                <p className='mt-1 text-sm' style={{color: 'var(--text-muted)'}}>
                    {today}{context.office ? ` — ${context.office}` : ''}
                </p>
            </div>

            {dashboard !== null && (
                <section aria-labelledby='attention-title'>
                    <h3 id='attention-title' className='mb-3 text-[15px] font-semibold' style={{color: 'var(--text)'}}>
                        نیاز به توجه
                    </h3>
                    <div className='ui-sheet overflow-hidden'>
                        {dashboard === undefined && (
                            <div className='px-4 py-4 text-sm' style={{color: 'var(--text-muted)'}}>در حال بررسی…</div>
                        )}
                        {dashboard !== undefined && attention.length === 0 && (
                            <div className='flex items-center gap-3 px-4 py-4 text-sm' style={{color: 'var(--text-muted)'}}>
                                <CheckCircleOutlined style={{color: 'var(--success)', fontSize: 18}}/>
                                فعلاً موردی نیاز به اقدام ندارد.
                            </div>
                        )}
                        {attention.map((item, index) => (
                            <Link
                                key={item.key}
                                to={item.to}
                                className='flex items-center gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-[var(--surface-muted)]'
                                style={{
                                    color: 'var(--text)',
                                    borderTop: index === 0 ? 0 : '1px solid var(--border)',
                                }}
                            >
                                <span style={{color: item.tone === 'warning' ? 'var(--warning)' : 'var(--primary)', fontSize: 18}}>
                                    {item.icon}
                                </span>
                                <span className='flex-1'>{item.text}</span>
                                <LeftOutlined style={{color: 'var(--text-disabled)', fontSize: 12}}/>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <section aria-labelledby='sections-title'>
                <h3 id='sections-title' className='mb-3 text-[15px] font-semibold' style={{color: 'var(--text)'}}>
                    بخش‌ها
                </h3>
                <div className='ui-sheet overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-px'
                     style={{background: 'var(--border)'}}>
                    {(visible.length ? visible : sections).map(item => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className='group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-[var(--surface-muted)]'
                            style={{background: 'var(--surface)'}}
                        >
                            <span
                                className='grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-lg'
                                style={{background: 'var(--primary-subtle)', color: 'var(--primary)'}}
                            >
                                {item.icon}
                            </span>
                            <span className='min-w-0 flex-1'>
                                <span className='block text-[15px] font-semibold' style={{color: 'var(--text)'}}>{item.title}</span>
                                <span className='block text-[13px]' style={{color: 'var(--text-muted)'}}>{item.desc}</span>
                            </span>
                            <LeftOutlined style={{color: 'var(--text-disabled)', fontSize: 12}}/>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
