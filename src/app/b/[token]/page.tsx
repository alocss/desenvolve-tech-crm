import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { PublicBrief } from "@/components/public-brief";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const b = await db.brief.findUnique({
    where: { publicToken: token },
    select: { title: true, intro: true, submittedAt: true, questions: true, controls: true },
  });
  if (!b) notFound();
  return (
    <main className="wrap public-page space-y-5">
      <p className="eyebrow">Desenvolve Tech</p>
      <h1 className="text-3xl">{b.title}</h1>
      {b.submittedAt ? (
        <p className="card">Respostas recebidas. Obrigado!</p>
      ) : (
        <>
          <p className="whitespace-pre-wrap">{b.intro}</p>
          <PublicBrief token={token} controls={b.controls} questions={b.questions} />
        </>
      )}
    </main>
  );
}
