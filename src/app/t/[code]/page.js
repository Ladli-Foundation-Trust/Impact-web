import InviteLanding from '@/components/InviteLanding';

// impact.skillforall.org/t/TFI-XXXXXX: a teacher's class link (Teach for
// Impact). Same landing as /r/CODE; it says which teacher and institution.
export function generateMetadata({ params }) {
  const code = String(params.code || '').toUpperCase();
  return {
    title: 'Join your teacher’s class',
    description: `Learn a free Adobe course on Skillforall with class code ${code}. 100% free, by Ladli Foundation Trust.`,
  };
}

export default function TeacherInvitePage({ params }) {
  return <InviteLanding code={String(params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)} />;
}
