import '../../styles/panel.css';

export const metadata = {
  title: { default: 'پنل‌های ولوفان', template: '%s | پنل ولوفان' },
  robots: { index: false, follow: false },
};

/* Admin (/admin) and business-owner (/business) panels. Their styles are separate from the student app's. */
export default function PanelLayout({ children }) {
  return children;
}
