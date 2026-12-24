import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminContent';

export const metadata = { title: "محتوای اپ" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin/content" h1="محتوای اپ" sub="غافلگیری‌ها، مأموریت‌ها، دستیار و اعلان‌ها" who="م">
      <Screen />
    </PanelShell>
  );
}
