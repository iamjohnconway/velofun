import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/AdminReview';

export const metadata = { title: "بررسی و تأیید" };

export default function Page() {
  return (
    <PanelShell kind="admin" route="/admin/review" h1="بررسی و تأیید" sub="جاهای مخفی پیشنهادی کاربرها و گزارش‌ها" who="م">
      <Screen />
    </PanelShell>
  );
}
