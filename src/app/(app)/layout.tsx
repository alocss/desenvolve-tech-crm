import { redirect } from "next/navigation";
import { hasSession } from "@/lib/auth";
import { Navigation } from "@/components/navigation";
import { db } from "@/lib/db";
import { saoPauloDayRange } from "@/lib/services";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasSession())) redirect("/login");
  const { end } = saoPauloDayRange();
  const [round, cadence, followups] = await Promise.all([
    db.sprint.findFirst({
      where: { archived: false },
      orderBy: { createdAt: "desc" },
      select: { _count: { select: { days: { where: { completedAt: { not: null } } } } } },
    }),
    db.lead.count({ where: { cadenceId: { not: null }, cadenceNextAt: { lt: end } } }),
    db.lead.count({ where: { nextFollowupAt: { lt: end }, stage: { notIn: ["WON", "LOST"] } } }),
  ]);
  return (
    <div className="crm-frame">
      <Navigation completed={round?._count.days ?? 0} cadence={cadence} followups={followups} />
      <div className="crm-body">
        <main className="wrap workspace">{children}</main>
      </div>
    </div>
  );
}
