import ReelEntryForm from '@/components/ReelEntryForm';

export const metadata = { title: 'Submit your reel' };

export default function SubmitReelPage() {
  return (
    <section className="container-x py-10 md:py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Best Reel · entry form</p>
        <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.8px] text-light-text sm:text-[36px]">Submit your reel</h1>
        <p className="mt-2 text-[15px] text-light-text-muted">
          One reel per person. You can change your entry until the jury has reviewed it.
        </p>
        <div className="mt-8"><ReelEntryForm /></div>
      </div>
    </section>
  );
}
