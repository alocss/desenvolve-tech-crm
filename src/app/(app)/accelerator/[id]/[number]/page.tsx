import { getDay } from "@/lib/sprints";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Day } from "@/components/day";
import { Conflict } from "@/lib/cadence";
import { Prisma } from "@prisma/client";
export default async function Page({ params }: { params: Promise<{ id: string; number: string }> }) {
  const { id, number } = await params;
  if (!/^(?:[1-9]|[12]\d|3[01])$/.test(number)) notFound();
  const day = await getDay(id, Number(number)).catch((e) => {
    if (e instanceof Conflict || (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025"))
      notFound();
    throw e;
  });
  const [leads, messages] = await Promise.all([
    db.lead.findMany({ select: { id: true, businessName: true }, orderBy: { businessName: "asc" } }),
    db.template.findMany({
      where: { kind: "message", category: "Abertura" },
      select: { id: true, title: true, body: true },
    }),
  ]);
  return <Day key={day.id} day={day} leads={leads} messages={messages} />;
}
