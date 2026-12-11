import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <section className="bg-auth-bg py-12 md:py-20">
      <div className="container-x">
        <Suspense fallback={null}><LoginForm /></Suspense>
      </div>
    </section>
  );
}
