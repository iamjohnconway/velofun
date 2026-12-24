import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminBusiness';

export const metadata = { title: "کسب‌وکارها و درآمد" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin/business" h1="کسب‌وکارها و درآمد" sub="حساب صاحبان مکان، اشتراک‌ها و تبلیغات" who="م">
      <Screen />
    </PanelShell>
  );
}
