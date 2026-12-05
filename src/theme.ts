/**
 * Theme for Ant Design. Colors mirror src/styles/tokens.css (see theme.test.ts).
 *
 * ONE-COLOUR THEME: rgb(203, 220, 247) = #CBDCF7.
 * Surfaces are #CBDCF7 itself; borders / hover / selection / table headers are #CBDCF7 darkened with black;
 * text and primary buttons are near-black navy (#101827) with #CBDCF7 labels. Light and dark are identical.
 * Success / warning / danger keep their signal colours so statuses stay readable.
 */
import type {ThemeConfig} from 'antd';
import {theme as antdThemeApi} from 'antd';

export type ThemeMode = 'light' | 'dark';

const single = {
    bg: '#CBDCF7',
    surface: '#CBDCF7',
    surfaceMuted: '#BBCAE3',
    border: '#A2B0C6',
    borderStrong: '#7A8494',
    text: '#101827',
    textMuted: '#4D545E',
    textDisabled: '#707988',
    primary: '#101827',
    primaryHover: '#1E2738',
    primaryActive: '#2B3650',
    primarySubtle: 'rgba(16, 24, 39, 0.10)',
    onPrimary: '#CBDCF7',
    success: '#167A4D',
    warning: '#8A4F00',
    danger: '#B3262B',
    siderBg: '#BBCAE3',
    siderBgDeep: '#ABB9CF',
    siderText: 'rgba(16, 24, 39, 0.88)',
    siderSelected: 'rgba(16, 24, 39, 0.12)',
} as const;

export const palettes = {
    light: single,
    dark: single,
} as const;

/** Primary color for the few places that need it as a JS value (inline ConfigProviders). */
export const BRAND_PRIMARY = palettes.light.primary;
export const DANGER = palettes.light.danger;

export const buildAntdTheme = (mode: ThemeMode): ThemeConfig => {
    const p = palettes[mode];
    return {
        // one look for both modes, so always the light algorithm
        algorithm: antdThemeApi.defaultAlgorithm,
        token: {
            fontFamily: "'Vazirmatn', 'Segoe UI', Tahoma, system-ui, sans-serif",
            fontSize: 14,
            lineHeight: 1.7,
            borderRadius: 8,
            controlHeight: 38,
            colorPrimary: p.primary,
            colorInfo: p.primary,
            colorSuccess: p.success,
            colorWarning: p.warning,
            colorError: p.danger,
            colorLink: p.primary,
            colorLinkHover: p.primaryHover,
            colorBgBase: p.bg,
            colorBgLayout: p.bg,
            colorBgContainer: p.surface,
            colorBgElevated: p.surface,
            colorBorder: p.borderStrong,
            colorBorderSecondary: p.border,
            colorSplit: p.border,
            colorText: p.text,
            colorTextSecondary: p.textMuted,
            colorTextTertiary: p.textDisabled,
            colorTextPlaceholder: p.textDisabled,
            colorFillAlter: p.surfaceMuted,
            boxShadow: 'none',
            boxShadowSecondary: '0 8px 24px rgba(16, 24, 39, 0.18)',
        },
        components: {
            Button: {
                primaryShadow: 'none',
                defaultShadow: 'none',
                fontWeight: 500,
                colorPrimaryHover: p.primaryHover,
                colorPrimaryActive: p.primaryActive,
                primaryColor: p.onPrimary,
            },
            Input: {activeShadow: 'none', hoverBorderColor: p.primary, activeBorderColor: p.primary},
            InputNumber: {activeShadow: 'none', hoverBorderColor: p.primary, activeBorderColor: p.primary},
            Select: {optionSelectedBg: p.primarySubtle, optionSelectedFontWeight: 600},
            DatePicker: {activeShadow: 'none'},
            Form: {labelColor: p.textMuted, labelFontSize: 13, verticalLabelPadding: '0 0 6px'},
            Table: {
                headerBg: p.surfaceMuted,
                headerColor: p.text,
                headerSplitColor: 'transparent',
                borderColor: p.border,
                rowHoverBg: p.primarySubtle,
                cellPaddingBlock: 10,
                cellPaddingInline: 12,
                fontSize: 13.5,
            },
            Menu: {
                // the mobile drawer menu (antd "dark" menu) is also #CBDCF7 shades with dark text
                darkItemBg: 'transparent',
                darkSubMenuItemBg: p.siderBgDeep,
                darkItemColor: p.siderText,
                darkItemHoverBg: 'rgba(16, 24, 39, 0.08)',
                darkItemHoverColor: p.text,
                darkItemSelectedBg: p.siderSelected,
                darkItemSelectedColor: p.text,
                // top-bar (horizontal) menu
                itemSelectedBg: p.primarySubtle,
                itemSelectedColor: p.text,
                horizontalItemSelectedColor: p.text,
                itemBorderRadius: 8,
                itemMarginInline: 8,
                itemMarginBlock: 3,
                iconSize: 17,
                collapsedIconSize: 17,
            },
            Layout: {
                siderBg: p.siderBg,
                bodyBg: p.bg,
                headerBg: p.surface,
                triggerBg: p.siderBgDeep,
            },
            Modal: {contentBg: p.surface, headerBg: p.surface},
            Tabs: {inkBarColor: p.primary, itemSelectedColor: p.primary},
            Tag: {defaultBg: p.surfaceMuted},
            Divider: {colorSplit: p.border},
        },
    };
};

/**
 * Kept for the pages that still wrap themselves in <ConfigProvider theme={antdTheme}>.
 * It is intentionally empty: the root ThemeProvider owns the theme and nested providers inherit it.
 */
export const antdTheme: ThemeConfig = {};
