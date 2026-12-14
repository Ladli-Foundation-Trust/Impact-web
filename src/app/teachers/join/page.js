import { Suspense } from 'react';
import TeacherJoin from '@/components/teachers/TeacherJoin';

export const metadata = { title: 'Teacher sign-up · Teach for Impact' };

export default function TeacherJoinPage() {
  return (
    <section className="bg-auth-bg py-12 md:py-16">
      <div className="container-x">
        <div className="mx-auto mb-6 max-w-2xl text-center">
          <p className="eyebrow">Teach for Impact</p>
          <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.8px] text-light-text">Skill your students. Win for your work.</h1>
          <p className="mt-2 text-[15px] text-light-text-muted">
            Free Adobe courses and certificates for your students. You get a class code, a link and a QR poster.
          </p>
        </div>
        <Suspense fallback={null}><TeacherJoin /></Suspense>
      </div>
    </section>
  );
}
