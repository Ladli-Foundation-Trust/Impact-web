import InviteLanding from '@/components/InviteLanding';

// impact.skillforall.org/r/CODE — the link every ambassador shares.
export function generateMetadata({ params }) {
  const code = String(params.code || '').toUpperCase();
  return {
    title: 'You’re invited',
    description: `Learn a free Adobe course on Skillforall with referral code ${code}. 100% free, by Ladli Foundation Trust.`,
  };
}

export default function InvitePage({ params }) {
  return <InviteLanding code={String(params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)} />;
}
