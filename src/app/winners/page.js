import HallOfFame from '@/components/home/HallOfFame';

export const metadata = {
  title: 'Hall of Fame',
  description: 'Winners of the Skill for All Challenge and the Impact Wall of every ambassador who reached a level.',
};

export default function WinnersPage() {
  return (
    <>
      <section className="border-b border-light-border bg-light-surface">
        <div className="container-x py-12 md:py-16">
          <p className="eyebrow">Hall of Fame</p>
          <h1 className="mt-2 max-w-3xl text-[34px] font-extrabold leading-tight tracking-[-1px] text-light-text sm:text-[46px]">
            The people skilling India
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-light-text-muted">
            Challenge winners, and every Impact Ambassador whose name made it onto the Impact Wall.
          </p>
        </div>
      </section>
      <section className="container-x py-12"><HallOfFame /></section>
    </>
  );
}
