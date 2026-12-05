import {LogoutOutlined, MenuOutlined, UserOutlined} from '@ant-design/icons';
import {Avatar, Button, Drawer, Dropdown, Grid, Layout} from 'antd';
import React, {useContext, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {Context} from "../../context";
import {useThemeMode} from "../../ThemeProvider";
import {MenuLayout} from "./menu_items";
import {RouteLayout} from "./route";
import {ScannerStatusIndicator} from './ScannerStatusIndicator';
import {pageTitle} from "./pageTitle";
import {Banner} from "./banner";
import {PropertyTypesProvider} from "../warhouse/property/propertyTypes";

const {Content} = Layout;

const SunIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
    </svg>
);

const MoonIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>
    </svg>
);

const Brand = ({compact = false}: { compact?: boolean }) => (
    <Link to='/' className='flex items-center gap-3 shrink-0'>
        <span className='grid place-items-center h-9 w-9 shrink-0 rounded-[10px] bg-white border'
              style={{borderColor: 'var(--border)'}}>
            <img src={require('./icon.png')} alt='' className='h-7 w-7 object-contain'/>
        </span>
        {!compact && (
            <div className='min-w-0 leading-tight'>
                <div className='text-[15px] font-semibold truncate' style={{color: 'var(--text)'}}>عقاب عسلویه</div>
                <div className='text-xs truncate' style={{color: 'var(--text-muted)'}}>سامانه مدیریت</div>
            </div>
        )}
    </Link>
);

const LayoutForm: React.FC = () => {
    const context = useContext(Context)
    const {mode, toggle} = useThemeMode()
    const location = useLocation()
    const screens = Grid.useBreakpoint()
    // below 992px the horizontal menu would not fit: use a hamburger + drawer instead
    const isMobile = !screens.lg
    const [drawerOpen, setDrawerOpen] = useState<boolean>(false)

    const initial = (context.fullName || '').trim().charAt(0)

    return (
        <Layout className='min-h-screen' style={{background: 'var(--bg)'}}>
            <Banner/>

            <header
                className='sticky top-0 z-50 flex h-14 items-center gap-3 px-3 sm:px-6 border-b'
                style={{background: 'var(--surface)', borderColor: 'var(--border)'}}
            >
                {isMobile && (
                    <Button
                        type='text'
                        aria-label='باز و بسته کردن منو'
                        icon={<MenuOutlined/>}
                        onClick={() => setDrawerOpen(o => !o)}
                    />
                )}

                <Brand compact={isMobile}/>

                {/* desktop: the menu lives right in the top bar */}
                {!isMobile && (
                    <MenuLayout mode='horizontal' theme='light'/>
                )}

                <div className='ms-auto flex items-center gap-1 sm:gap-2 shrink-0'>
                    <ScannerStatusIndicator/>
                    {/* the theme is a single colour now, so the light / dark toggle is hidden */}
                    <Dropdown
                        trigger={['click']}
                        placement='bottomLeft'
                        menu={{
                            items: [
                                {
                                    key: 'who',
                                    disabled: true,
                                    label: (
                                        <div className='py-1 leading-snug'>
                                            <div className='font-medium' style={{color: 'var(--text)'}}>{context.fullName}</div>
                                            <div className='text-xs' style={{color: 'var(--text-muted)'}}>{context.office}</div>
                                        </div>
                                    ),
                                },
                                {type: 'divider'},
                                {key: 'logout', icon: <LogoutOutlined/>, danger: true, label: <Link to='/logout'>خروج</Link>},
                            ],
                        }}
                    >
                        <Button type='text' className='!px-2 !h-10'>
                            <Avatar size={28} style={{background: 'var(--primary)', color: 'var(--on-primary)'}}
                                    icon={initial ? undefined : <UserOutlined/>}>
                                {initial}
                            </Avatar>
                            <span className='hidden sm:inline max-w-[140px] truncate'>{context.fullName}</span>
                        </Button>
                    </Dropdown>
                </div>
            </header>

            {/* mobile menu: slides in from the right (RTL start side) */}
            {isMobile && (
                <Drawer
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    placement='right'
                    width={260}
                    closable={false}
                    styles={{body: {padding: 0, background: 'var(--sider-bg)', display: 'flex', flexDirection: 'column'}}}
                >
                    <div className='flex items-center gap-3 px-4 pt-5 pb-4 shrink-0'>
                        <span className='grid place-items-center h-10 w-10 shrink-0 rounded-[10px] bg-white'>
                            <img src={require('./icon.png')} alt='' className='h-8 w-8 object-contain'/>
                        </span>
                        <div className='min-w-0 leading-tight'>
                            <div className='text-[15px] font-semibold truncate' style={{color: 'var(--text)'}}>عقاب عسلویه</div>
                            <div className='text-xs truncate' style={{color: 'var(--text-muted)'}}>سامانه مدیریت</div>
                        </div>
                    </div>
                    <MenuLayout mode='inline' theme='dark' onNavigate={() => setDrawerOpen(false)}/>
                </Drawer>
            )}

            <Content className='px-3 py-4 sm:px-6 sm:py-6' style={{overflow: 'initial'}}>
                <div className='mx-auto w-full max-w-[1500px]'>
                    {/* the property page draws its own title row (title + section buttons), so skip the default title there */}
                    {!['/warhouse/property', '/warhouse/property/report'].includes(location.pathname.replace(/\/+$/, '')) && (
                        <h1 className='m-0 mb-4 text-lg font-semibold' style={{color: 'var(--text)'}}>
                            {pageTitle(location.pathname)}
                        </h1>
                    )}
                    <PropertyTypesProvider>
                        <RouteLayout/>
                    </PropertyTypesProvider>
                </div>
            </Content>
        </Layout>
    );
};

export default LayoutForm;
