import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="stage" style={{ flexDirection: 'column', gap: 14, textAlign: 'center' }}>
      <div style={{ fontSize: 64, fontWeight: 800 }}>۴۰۴</div>
      <p>این صفحه پیدا نشد.</p>
      <Link href="/" className="btn btn-primary">برگرد به ولوفان</Link>
    </main>
  );
}
