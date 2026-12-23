import type { Brief } from "@prisma/client";
export function BriefAnswers({ items }: { items: Brief[] }) {
  return (
    <>
      {items.map((b) => (
        <details key={b.id} className="card">
          <summary>
            Briefing · {b.title} · {b.answers.filter(Boolean).length}/{b.questions.length}
          </summary>
          <dl className="text-sm space-y-2 mt-3">
            {b.questions.map((q, i) => (
              <div key={i}>
                <dt className="font-bold">{q}</dt>
                <dd className="whitespace-pre-wrap">{b.answers[i] || "—"}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </>
  );
}
