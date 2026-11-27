import prisma from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import { getRatingSummary } from "../services/ratingService.js";

export async function rateStore(req, res) {
  const storeId = Number(req.params.storeId);
  const value = Number(req.body.value);
  const userId = req.user.id;

  const store = await prisma.store.findUnique({ where: { id: storeId }, select: { id: true } });
  if (!store) throw new ApiError(404, "Store not found");

  await prisma.rating.upsert({
    where: { userId_storeId: { userId, storeId } },
    update: { value },
    create: { userId, storeId, value },
  });

  const summary = await getRatingSummary(storeId);
  res.json({
    storeId,
    myRating: value,
    rating: summary.average,
    ratingCount: summary.count,
  });
}
