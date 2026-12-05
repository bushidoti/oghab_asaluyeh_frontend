import {Link} from "react-router-dom";
import {Menu, MenuProps} from "antd";
import {
    CloudSyncOutlined,
    FileOutlined,
    HomeOutlined,
    PieChartOutlined,
    PoweroffOutlined,
    SolutionOutlined,
    InboxOutlined,
    AppstoreOutlined,
    ContainerOutlined,
    DownloadOutlined,
} from '@ant-design/icons';
import React, {useContext, useState} from "react";
import {Context} from "../../context";

type MenuItem = Required<MenuProps>['items'][number];

function getItem(
    label: React.ReactNode,
    key: React.Key,
    icon?: React.ReactNode,
    children?: MenuItem[],
    disabled?: boolean,
    danger?: boolean,
): MenuItem {
    return {
        key,
        icon,
        children,
        label,
        disabled,
        danger,
    } as MenuItem;
}

const rootSubmenuKeys = ['sub1', 'sub4', 'sub5'];

/**
 * Top-level menu entries hidden for now. To show one again, delete its key from this set:
 * sub1 = مدیریت قراردادها, sub4 = مدیریت اسناد, 2 = پنل مدیریت, 3 = بکاپ, 21 = دانلود اسکنر
 */
const TEMPORARILY_HIDDEN = new Set<string>(['sub1', 'sub4', '2', '3', '21']);

interface MenuLayoutProps {
    /** 'horizontal' = top bar, 'inline' = vertical list (used inside the mobile drawer). */
    mode?: 'horizontal' | 'inline';
    theme?: 'light' | 'dark';
    /** called after a leaf item is clicked (lets the mobile drawer close itself) */
    onNavigate?: () => void;
}

export const MenuLayout = ({mode = 'inline', theme = 'dark', onNavigate}: MenuLayoutProps) => {
    const context = useContext(Context)
    const [openKeys, setOpenKeys] = useState(['']);
    const horizontal = mode === 'horizontal';

    const onOpenChange: MenuProps['onOpenChange'] = (keys) => {
        const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
        if (latestOpenKey && rootSubmenuKeys.indexOf(latestOpenKey!) === -1) {
            setOpenKeys(keys);
        } else {
            setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
        }
    };

    // true when the user holds NONE of the given permissions (=> item disabled)
    const lacks = (...perms: string[]) => !perms.some((p) => context.permissionD.includes(p));
    const blocked = (...perms: string[]): React.CSSProperties => (lacks(...perms) ? {pointerEvents: 'none'} : {});
    const isAdmin = context.permission === 'مدیر';

    const items: MenuItem[] = [
        getItem(<Link to='/'>خانه</Link>, '/', <HomeOutlined/>),
        getItem('مدیریت قراردادها', 'sub1', <SolutionOutlined/>, [

            getItem(<Link to='../contract'>قراردادها</Link>, '/contract', null, [
                getItem(<Link to='../contract/register' style={blocked('Can add document')}>ثبت</Link>, '/contract/register', undefined, undefined, lacks('Can add document')),
                getItem(<Link to='../contract/report'>گزارش</Link>, '/contract/report'),
                getItem(<Link to='../contract/upload' style={blocked('Can change document')}>بارگذاری قرارداد</Link>, '/contract/upload', undefined, undefined, lacks('Can change document')),
            ]),

            getItem(<Link to='../personal'>مدارک اشخاص</Link>, '/personal', null, [
                getItem(<Link to='../personal/register' style={blocked('Can add person')}>ثبت</Link>, '/personal/register', undefined, undefined, lacks('Can add person')),
                getItem(<Link to='../personal/report'>گزارش</Link>, '/personal/report'),
                getItem(<Link to='../personal/upload' style={blocked('Can change person')}>بارگذاری مدارک</Link>, '/personal/upload', undefined, undefined, lacks('Can change person')),
            ]),
        ], lacks('Can view document', 'Can view person')),

        getItem('مدیریت اسناد', 'sub4', <FileOutlined/>, [
            getItem(<Link to='../document/register' style={blocked('Can add immovable', 'Can add movable')}>ثبت اسناد اموال</Link>, '/document/register', undefined, undefined, lacks('Can add immovable', 'Can add movable')),
            getItem(<Link to='../document/report'>گزارش اسناد</Link>, '/document/report'),
            getItem(<Link to='../document/upload' style={blocked('Can change immovable', 'Can change movable')}>بارگذاری اسناد</Link>, '/document/upload', undefined, undefined, lacks('Can change immovable', 'Can change movable')),
        ], lacks('Can view immovable', 'Can view movable')),

        getItem('انبارداری', 'sub5', <InboxOutlined/>, [
            getItem(<Link to='../warhouse/product'>انبار</Link>, '/warhouse/product', <AppstoreOutlined/>, [
                getItem(<Link to='../warhouse/product/register' style={blocked('Can add product')}>ثبت</Link>, '/warhouse/product/register', undefined, undefined, lacks('Can add product')),
                getItem(<Link to='../warhouse/product/report'>گزارش</Link>, '/warhouse/product/report'),
                getItem(<Link to='../warhouse/product/upload' style={blocked('Can change product')}>بارگذاری مدارک</Link>, '/warhouse/product/upload', undefined, undefined, lacks('Can change product')),
            ]),
            // one entry: the property page holds its own buttons (ثبت, گزارش, انتقال و دریافت, بارگذاری فاکتور)
            getItem(<Link to='../warhouse/property' style={blocked('Can view property')}>اموال</Link>, '/warhouse/property', <ContainerOutlined/>, undefined, lacks('Can view property')),
        ], lacks('Can view property', 'Can view product')),

        getItem(<Link target={"_blank"} style={!isAdmin ? {pointerEvents: 'none'} : {}} to='https://api.oghab-asaluyeh.ir/admin/'>پنل مدیریت</Link>, '2', <PieChartOutlined/>, undefined, !isAdmin),
        getItem(<Link target={"_blank"} style={!isAdmin ? {pointerEvents: 'none'} : {}}
                      to='http://www.oghab-asaluyeh.ir:2082/cpsess6008508683/frontend/jupiter/backup/wizard-backup-type.html?login=1&post_login=3837540636687'>بکاپ</Link>,
            '3', <CloudSyncOutlined/>, undefined, !isAdmin),
        getItem(<a href='https://www.oghab-asaluyeh.ir/scanner.zip'>دانلود اسکنر</a>, '21', <DownloadOutlined/>, undefined, undefined),

        // logout already lives in the user dropdown of the top bar, so only the drawer keeps it
        ...(horizontal ? [] : [
            {type: 'divider'} as MenuItem,
            getItem(<Link to='../logout'>خروج</Link>, '22', <PoweroffOutlined/>, undefined, undefined, true),
        ]),
    ];

    // dividers have no key, so they are kept
    const visibleItems = items.filter(item => item !== null && !TEMPORARILY_HIDDEN.has(String(item.key)));

    if (horizontal) {
        return (
            <Menu
                theme={theme}
                mode="horizontal"
                // antd moves items that don't fit into a "..." overflow menu automatically
                className='!bg-transparent !border-0 flex-1 min-w-0 text-[13.5px]'
                defaultSelectedKeys={[window.location.pathname]}
                items={visibleItems}
                onClick={onNavigate}
            />
        )
    }

    return (
        <Menu
            theme={theme}
            className='!bg-transparent !border-0 flex-1 min-h-0 overflow-y-auto overflow-x-hidden pb-4 text-[13.5px] [&_.ant-menu-title-content]:truncate'
            defaultSelectedKeys={[window.location.pathname]}
            mode="inline"
            items={visibleItems}
            openKeys={openKeys}
            onOpenChange={onOpenChange}
            onClick={onNavigate}
        />
    )
}
