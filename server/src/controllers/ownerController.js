import prisma from "../config/db.js";
import { getSort } from "../utils/query.js";
import { getRatingSummary } from "../services/ratingService.js";

const ORDER_BY = {
  name: (order) => ({ user: { name: order } }),
  email: (order) => ({ user: { email: order } }),
  value: (order) => ({ value: order }),
  updatedAt: (order) => ({ updatedAt: order }),
};

export async function getDashboard(req, res) {
  const { sortBy, order } = getSort(req.query, Object.keys(ORDER_BY), "updatedAt");

  const store = await prisma.store.findUnique({
    where: { ownerId: req.user.id },
    select: { id: true, name: true, email: true, address: true },
  });

  if (!store) {
    return res.json({ store: null, averageRating: null, ratingCount: 0, ratings: [] });
  }

  const [summary, ratings] = await Promise.all([
    getRatingSummary(store.id),
    prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy: ORDER_BY[sortBy](order),
      select: {
        id: true,
        value: true,
        updatedAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
  ]);

  res.json({
    store,
    averageRating: summary.average,
    ratingCount: summary.count,
    ratings,
  });
}
