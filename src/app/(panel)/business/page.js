import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/BizDashboard';

export const metadata = { title: "داشبورد کسب‌وکار" };

export default function Page() {
  return (
    <PanelShell kind="biz" route="/business" h1="سلام، کافه کتاب دفتر" sub="هفته‌ای که گذشت، ۱۸ تا ۲۴ آذر · داده‌ها نمونه‌اند" who="د">
      <Screen />
    </PanelShell>
  );
}
