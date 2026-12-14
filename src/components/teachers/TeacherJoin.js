'use client';

// /teachers/join: teacher registration moved to one unified signup on
// Skill for All (skillforall.org/register?type=teacher), for both email and
// Google sign-ups. This page only forwards there, so old links and posters
// keep working. A logged-in teacher goes to their dashboard instead.

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { teacherRegisterUrl } from '@/config/site';

export const INSTITUTION_TYPES = [
  ['school', 'School'],
  ['college', 'College or university'],
  ['coaching', 'Coaching centre'],
  ['iti', 'ITI or polytechnic'],
  ['ngo', 'NGO or community centre'],
  ['other', 'Other'],
];

export default function TeacherJoin() {
  const { ready, isAuthed, user, logout } = useAuth();
  const router = useRouter();
  const isTeacher = Boolean(user?.teacher?.status);

  useEffect(() => {
    if (!ready) return;
    if (isAuthed && isTeacher) router.replace('/dashboard');
    else if (!isAuthed) window.location.replace(teacherRegisterUrl());
  }, [ready, isAuthed, isTeacher, router]);

  // A learner account can't become a teacher account.
  if (ready && isAuthed && !isTeacher) {
    return (
      <div className="card mx-auto max-w-lg p-6 text-center sm:p-8">
        <p className="text-[20px] font-bold text-light-text">You are logged in as a learner</p>
        <p className="mt-2 text-[14px] text-light-text-muted">
          A teacher account is separate from a learner account and needs its own email and mobile number. Log out
          first, then register as a teacher on Skill for All.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={logout} className="btn-primary"><LogOut size={16} /> Log out</button>
          <Link href="/dashboard" className="btn-secondary">Back to my dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center text-light-text-muted">
      <Loader2 className="animate-spin" />
      <p className="text-[14px]">
        Taking you to teacher registration on Skill for All…{' '}
        <a href={teacherRegisterUrl()} className="font-semibold text-primary">Continue</a>
      </p>
    </div>
  );
}
