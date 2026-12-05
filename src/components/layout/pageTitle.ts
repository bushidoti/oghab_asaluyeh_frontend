/** Title shown above the page content. The first matching prefix wins, so more specific paths come first. */
const TITLES: Array<[string, string]> = [
    ['/contract/register', 'ثبت قرارداد'],
    ['/contract/report', 'گزارش قراردادها'],
    ['/contract/upload', 'بارگذاری قرارداد'],
    ['/contract/edit', 'ویرایش قرارداد'],
    ['/contract', 'قراردادها'],
    ['/personal/register', 'ثبت مدارک اشخاص'],
    ['/personal/report', 'گزارش مدارک اشخاص'],
    ['/personal/upload', 'بارگذاری مدارک'],
    ['/personal/edit', 'ویرایش مدارک اشخاص'],
    ['/personal', 'مدارک اشخاص'],
    ['/document/register', 'ثبت اسناد اموال'],
    ['/document/report', 'گزارش اسناد'],
    ['/document/upload', 'بارگذاری اسناد'],
    ['/document/movable/edit', 'ویرایش سند منقول'],
    ['/document/immovable/edit', 'ویرایش سند غیرمنقول'],
    ['/document', 'اسناد'],
    ['/warhouse/product/register', 'ثبت کالا'],
    ['/warhouse/product/report', 'گزارش کالا'],
    ['/warhouse/product/upload', 'بارگذاری مدارک کالا'],
    ['/warhouse/product/edit', 'ویرایش کالا'],
    ['/warhouse/product/editDoc', 'ویرایش سند کالا'],
    ['/warhouse/product/factor', 'فاکتور کالا'],
    ['/warhouse/product/check', 'چک کالا'],
    ['/warhouse/product', 'انبار'],
    ['/warhouse/property/register', 'ثبت اموال'],
    ['/warhouse/property/report', 'گزارش اموال'],
    ['/warhouse/property/transfer', 'انتقال و دریافت'],
    ['/warhouse/property/upload', 'بارگذاری فاکتور اموال'],
    ['/warhouse/property/factor', 'فاکتور اموال'],
    ['/warhouse/property', 'اموال'],
    ['/warhouse/handling', 'تحویل کالا'],
    ['/no_access', 'عدم دسترسی'],
];

export const pageTitle = (pathname: string): string => {
    if (pathname === '/' || pathname === '') return 'خانه';
    const clean = decodeURIComponent(pathname).replace(/\/+$/, '');
    const hit = TITLES.find(([prefix]) => clean === prefix || clean.startsWith(prefix + '/'));
    return hit ? hit[1] : 'سامانه مدیریت';
};
