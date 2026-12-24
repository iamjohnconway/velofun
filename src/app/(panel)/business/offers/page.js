import PanelShell from '@/components/panel/PanelShell';
import Screen from '@/components/panel/screens/BizOffers';

export const metadata = { title: "پیشنهادها و غافلگیری" };

export default function Page() {
  return (
    <PanelShell kind="biz" route="/business/offers" h1="پیشنهادها و غافلگیری" sub="تخفیف بساز و ببین چند نفر واقعاً اومدن" who="د">
      <Screen />
    </PanelShell>
  );
}
