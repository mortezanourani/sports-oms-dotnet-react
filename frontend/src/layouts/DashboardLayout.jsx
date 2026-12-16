import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    Avatar,
    Badge,
    Button,
    Drawer,
    Grid,
    Layout,
    Menu,
    Space,
    Typography,
} from 'antd';
import {
    AppstoreOutlined,
    DashboardOutlined,
    EnvironmentOutlined,
    LogoutOutlined,
    MailOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SettingOutlined,
    SmileOutlined,
    TeamOutlined,
    TrophyOutlined,
    UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../api/auth';
import { useUnreadCount } from '../hooks/useMessages';
import {
    canAccessDashboardPrimarySection,
    canAccessDashboardSection,
    DASHBOARD_PRIMARY_SECTIONS,
} from '../utils/dashboardAccess';

const { Content, Header } = Layout;
const { Text, Title } = Typography;

const PRIMARY_SECTION_ICONS = {
    management: <AppstoreOutlined />,
    resources: <TeamOutlined />,
    sports: <TrophyOutlined />,
    youth: <SmileOutlined />,
    systemAdministration: <SettingOutlined />,
};

const PAGE_TITLES = {
    dashboard: 'داشبورد',
    'private-facilities': 'امور باشگاه‌ها',
    'msy-gov-facilities': 'اماکن MSY و دولتی',
    champions: 'قهرمانی',
    federations: 'فدراسیون‌ها/هیات‌ها',
    athletes: 'ورزشکاران سازمان‌یافته',
    users: 'امور اداری',
    locations: 'استان‌ها و شهرها',
    'job-posts': 'پست‌های سازمانی',
    'job-post-types': 'انواع پست',
    'org-units': 'واحدهای سازمانی',
    messages: 'پیام‌ها',
    profile: 'پروفایل کاربری',
};

const PLACEHOLDER_ITEM = (key, label) => ({
    key,
    label,
    disabled: true,
    allowedRoles: ['Admin', 'Manager'],
});

function getDashboardSections(role, scopeLevel) {
    const allSections = [
        {
            key: 'management',
            children: [
                PLACEHOLDER_ITEM('technicalOffice', 'دفتر فنی'),
                PLACEHOLDER_ITEM('legal', 'حقوقی'),
                PLACEHOLDER_ITEM('publicRelations', 'روابط عمومی'),
                PLACEHOLDER_ITEM('culturalAffairs', 'امور فرهنگی'),
                PLACEHOLDER_ITEM('security', 'حراست'),
            ],
        },
        {
            key: 'resources',
            children: [
                { key: 'users', label: 'امور اداری', path: '/dashboard/users' },
                PLACEHOLDER_ITEM('finance', 'مالی'),
                PLACEHOLDER_ITEM('inspection', 'بازرسی'),
                { key: 'msyGovFacilities', label: 'ماده 88', path: '/dashboard/msy-gov-facilities' },
                PLACEHOLDER_ITEM('assets', 'اموال'),
                PLACEHOLDER_ITEM('informationTechnology', 'فناوری اطلاعات'),
            ],
        },
        {
            key: 'sports',
            children: [
                { key: 'privateFacilities', label: 'امور باشگاه‌ها', path: '/dashboard/private-facilities' },
                { key: 'federations', label: 'فدراسیون‌ها/هیات‌ها', path: '/dashboard/federations' },
                { key: 'champions', label: 'قهرمانی', path: '/dashboard/champions' },
                { key: 'athletes', label: 'ورزشکاران سازمان‌یافته', path: '/dashboard/athletes' },
            ],
        },
        { key: 'youth', children: [] },
        {
            key: 'systemAdministration',
            children: [
                { key: 'locations', label: 'استان‌ها و شهرها', path: '/dashboard/locations' },
                { key: 'jobPosts', label: 'پست‌های سازمانی', path: '/dashboard/job-posts' },
                { key: 'jobPostTypes', label: 'انواع پست', path: '/dashboard/job-post-types' },
                { key: 'orgUnits', label: 'واحدهای سازمانی', path: '/dashboard/org-units' },
            ],
        },
    ];

    return allSections
        .filter(({ key }) => canAccessDashboardPrimarySection(key, role, scopeLevel))
        .map((section) => ({
            ...section,
            children: section.children.filter((item) =>
                item.disabled
                    ? item.allowedRoles.includes(role)
                    : canAccessDashboardSection(item.key, role, scopeLevel)
            ),
        }));
}

function DashboardSidebar({ menuItems, selectedKeys, openKeys, collapsed, onNavigate }) {
    return (
        <div className="phoenix-sidebar-inner">
            <Link className="phoenix-brand" to="/dashboard" onClick={onNavigate}>
                <span className="phoenix-brand-mark"><TrophyOutlined /></span>
                <span className="phoenix-brand-copy">
                    <Text strong>سامانه مدیریت ورزش</Text>
                    <Text type="secondary">پنل مدیریت</Text>
                </span>
            </Link>
            <div className="phoenix-sidebar-caption">منوی اصلی</div>
            <Menu
                className="phoenix-sidebar-menu"
                mode="inline"
                inlineCollapsed={collapsed}
                selectedKeys={selectedKeys}
                defaultOpenKeys={openKeys}
                items={menuItems}
                onClick={({ key }) => {
                    if (key === 'dashboard') onNavigate?.();
                }}
            />
            <div className="phoenix-sidebar-footer">
                <span className="phoenix-status-dot" />
                <span>سامانه فعال است</span>
            </div>
        </div>
    );
}

export default function DashboardLayout() {
    const { role, scopeLevel, fullName } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const screens = Grid.useBreakpoint();
    const isMobile = !screens.lg;
    const [collapsed, setCollapsed] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [displayName, setDisplayName] = useState(fullName);
    const { data: unreadData } = useUnreadCount();

    useEffect(() => {
        const handleProfileUpdate = (event) => setDisplayName(event.detail.fullName);
        window.addEventListener('profile-updated', handleProfileUpdate);
        return () => window.removeEventListener('profile-updated', handleProfileUpdate);
    }, []);

    const sections = useMemo(
        () => getDashboardSections(role, scopeLevel),
        [role, scopeLevel],
    );
    const currentSectionKey = pathname.match(/^\/dashboard\/([^/]+)$/)?.[1];
    const currentSection = sections.find((section) => section.key === currentSectionKey);
    const pathSegment = pathname.split('/').filter(Boolean).at(-1) || 'dashboard';
    const pageTitle = currentSectionKey && currentSection
        ? DASHBOARD_PRIMARY_SECTIONS[currentSectionKey]
        : PAGE_TITLES[pathSegment] || 'داشبورد';
    const selectedKeys = pathname === '/dashboard'
        ? ['dashboard']
        : currentSection
            ? [currentSection.key]
            : [sections.flatMap((section) => section.children).find((item) => item.path === pathname)?.key].filter(Boolean);

    const matchingSection = sections.find((section) =>
            section.children.some((item) => item.path === pathname)
    );
    const initialOpenKeys = matchingSection
        ? [matchingSection.key]
        : currentSection
            ? [currentSection.key]
            : [];

    const menuItems = [
        {
            key: 'dashboard',
            icon: <DashboardOutlined />,
            label: <Link to="/dashboard" onClick={() => setDrawerOpen(false)}>داشبورد</Link>,
        },
        ...sections.map((section) => {
            const landingPath = section.key === 'systemAdministration'
                ? '/dashboard/job-posts'
                : `/dashboard/${section.key}`;
            const children = section.children.map((item) => ({
                key: item.key,
                icon: item.key === 'locations' ? <EnvironmentOutlined /> : undefined,
                label: item.path
                    ? <Link to={item.path} onClick={() => setDrawerOpen(false)}>{item.label}</Link>
                    : item.label,
                disabled: item.disabled,
            }));
            return {
                key: section.key,
                icon: PRIMARY_SECTION_ICONS[section.key],
                label: (
                    <Link to={landingPath} onClick={() => setDrawerOpen(false)}>
                        {DASHBOARD_PRIMARY_SECTIONS[section.key]}
                    </Link>
                ),
                ...(children.length ? { children } : {}),
            };
        }),
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const sidebar = (
        <DashboardSidebar
            menuItems={menuItems}
            selectedKeys={selectedKeys}
            openKeys={initialOpenKeys}
            collapsed={collapsed && !isMobile}
            onNavigate={() => setDrawerOpen(false)}
        />
    );

    return (
        <Layout className={`phoenix-app-shell${collapsed ? ' phoenix-sidebar-collapsed' : ''}`}>
            {!isMobile && <aside className="phoenix-sidebar">{sidebar}</aside>}
            <Layout className="phoenix-main">
                <Header className="phoenix-topbar">
                    <div className="phoenix-topbar-start">
                        <Button
                            type="text"
                            className="phoenix-icon-button phoenix-nav-toggle"
                            aria-label="باز کردن منو"
                            icon={isMobile
                                ? <MenuUnfoldOutlined />
                                : collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => isMobile ? setDrawerOpen(true) : setCollapsed((value) => !value)}
                        />
                        <div className="phoenix-page-heading">
                            <Title level={4}>{pageTitle}</Title>
                        </div>
                    </div>
                    <Space size={8} className="phoenix-topbar-actions">
                        <Link to="/dashboard/messages" aria-label="پیام‌ها">
                            <Badge count={unreadData?.unreadCount} size="small">
                                <Button type="text" className="phoenix-icon-button" icon={<MailOutlined />} />
                            </Badge>
                        </Link>
                        <Link to="/dashboard/profile" className="phoenix-user-link">
                            <Avatar icon={<UserOutlined />} />
                            <span className="phoenix-user-copy">
                                <Text strong>{displayName || 'کاربر'}</Text>
                                <Text type="secondary">{role || 'کاربر سامانه'}</Text>
                            </span>
                        </Link>
                        <Button
                            type="text"
                            className="phoenix-icon-button phoenix-logout-button"
                            aria-label="خروج"
                            icon={<LogoutOutlined />}
                            onClick={handleLogout}
                        />
                    </Space>
                </Header>
                <Content className="phoenix-content">
                    <Outlet />
                    <footer className="phoenix-footer">سامانه مدیریت ورزش</footer>
                </Content>
            </Layout>
            <Drawer
                className="phoenix-mobile-drawer"
                placement="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                width={288}
                closable={false}
                styles={{ body: { padding: 0 } }}
            >
                {sidebar}
            </Drawer>
        </Layout>
    );
}
