import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminDashboard';

export const metadata = { title: "داشبورد مدیریت" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin" h1="داشبورد" sub="چهارشنبه ۲۵ آذر · داده‌ها نمونه‌اند" who="م">
      <Screen />
    </PanelShell>
  );
}
