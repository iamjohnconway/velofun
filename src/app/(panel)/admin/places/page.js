import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminPlaces';

export const metadata = { title: "مکان‌ها" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin/places" h1="مکان‌ها" sub="۳۱۲ مکان فعال در بابل و اطراف" who="م">
      <Screen />
    </PanelShell>
  );
}
