import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/BizReviews';

export const metadata = { title: "نظرها و پروفایل" };

export default function Page() {
  return (
    <PanelShell kind="biz" route="/business/reviews" h1="نظرها و پروفایل" sub="جواب بده و پروفایلت رو کامل کن" who="د">
      <Screen />
    </PanelShell>
  );
}
