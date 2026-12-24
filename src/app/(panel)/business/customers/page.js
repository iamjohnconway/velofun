import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/BizCustomers';

export const metadata = { title: "مشتری‌ها" };

export default function Page() {
  return (
    <PanelShell kind="biz" route="/business/customers" h1="مشتری‌ها" sub="کی میاد، چند بار میاد و کی دیگه نیومده · داده‌ها نمونه‌اند" who="د">
      <Screen />
    </PanelShell>
  );
}
