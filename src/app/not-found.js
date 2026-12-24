import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center', fontFamily: 'Vazirmatn, sans-serif', background: '#FAF8F3', color: '#343B43' }}>
      <div style={{ fontSize: 64, fontWeight: 800 }}>۴۰۴</div>
      <p>این صفحه پیدا نشد.</p>
      <Link href="/" style={{ padding: '12px 22px', borderRadius: 16, background: '#2E343B', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>
        برگرد به ولوفان
      </Link>
    </main>
  );
}
