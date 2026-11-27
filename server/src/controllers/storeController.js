import prisma from "../config/db.js";
import { containsFilter, getSort, sortInMemory } from "../utils/query.js";
import { getRatingSummaries } from "../services/ratingService.js";

export async function listStores(req, res) {
  const { name, address } = req.query;
  const { sortBy, order } = getSort(req.query, ["name", "address", "rating", "myRating"], "name");
  const sortInDb = sortBy === "name" || sortBy === "address";

  const stores = await prisma.store.findMany({
    where: {
      name: containsFilter(name),
      address: containsFilter(address),
    },
    orderBy: sortInDb ? { [sortBy]: order } : { name: "asc" },
    select: { id: true, name: true, address: true },
  });

  const storeIds = stores.map((s) => s.id);

  const [summaries, myRatings] = await Promise.all([
    getRatingSummaries(storeIds),
    prisma.rating.findMany({
      where: { userId: req.user.id, storeId: { in: storeIds } },
      select: { storeId: true, value: true },
    }),
  ]);
  const myRatingByStore = new Map(myRatings.map((r) => [r.storeId, r.value]));

  let rows = stores.map((s) => ({
    ...s,
    rating: summaries.get(s.id)?.average ?? null,
    ratingCount: summaries.get(s.id)?.count ?? 0,
    myRating: myRatingByStore.get(s.id) ?? null,
  }));

  if (!sortInDb) rows = sortInMemory(rows, sortBy, order);

  res.json({ stores: rows });
}
