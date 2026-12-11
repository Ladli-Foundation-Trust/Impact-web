import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-[30px] font-extrabold text-light-text">This page doesn&apos;t exist</h1>
      <Link href="/" className="btn-primary mt-6">Back to the challenge</Link>
    </section>
  );
}
