import { Suspense } from 'react';
import LeaderboardTabs from '@/components/LeaderboardTabs';
import PageHero from '@/components/home/PageHero';
import ActivityTicker from '@/components/home/ActivityTicker';
import ShareButton from '@/components/fx/ShareButton';

export const metadata = { title: 'Leaderboard' };

export default function LeaderboardPage() {
  return (
    <>
      <PageHero
        eyebrow="Leaderboard"
        title="Who is skilling India?"
        highlight="skilling India"
        intro="Public boards show first name, last initial and college only. Official top-10 lists are posted every Monday from 14 Dec, and final results after verification on 26 Jan."
      >
        <ShareButton label="Share the leaderboard" />
      </PageHero>
      <section className="container-x py-10">
        <ActivityTicker />
        <div className="mt-8">
          <Suspense fallback={null}><LeaderboardTabs /></Suspense>
        </div>
      </section>
    </>
  );
}
