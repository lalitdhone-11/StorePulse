import prisma from "../config/db.js";

const round1 = (n) => Math.round(n * 10) / 10;

export async function getRatingSummaries(storeIds) {
  const summaries = new Map();
  if (storeIds.length === 0) return summaries;

  const groups = await prisma.rating.groupBy({
    by: ["storeId"],
    where: { storeId: { in: storeIds } },
    _avg: { value: true },
    _count: { value: true },
  });

  for (const g of groups) {
    summaries.set(g.storeId, { average: round1(g._avg.value), count: g._count.value });
  }
  return summaries;
}

export async function getRatingSummary(storeId) {
  const summaries = await getRatingSummaries([storeId]);
  return summaries.get(storeId) ?? { average: null, count: 0 };
}
