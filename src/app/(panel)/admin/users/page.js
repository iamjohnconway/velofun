import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminUsers';

export const metadata = { title: "کاربرها" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin/users" h1="کاربرها" sub="مدیریت حساب‌ها، نقش‌ها و دانشگاه‌ها" who="م">
      <Screen />
    </PanelShell>
  );
}
