import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import mongoose, { Schema, type Model } from "mongoose";

type RateWindow = { _id: string; count: number; expiresAt: Date };

const schema = new Schema<RateWindow>(
  {
    _id: String,
    count: { type: Number, required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "contact_rate_limits", versionKey: false },
);

schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit =
  (mongoose.models.ContactRateLimit as Model<RateWindow> | undefined) ??
  mongoose.model<RateWindow>("ContactRateLimit", schema);

const limit = 5;
const hour = 60 * 60 * 1000;

export function hashRequestIp(headers: Headers) {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) throw new Error("The rate limit salt is not configured");

  const header =
    process.env.VERCEL === "1"
      ? "x-vercel-forwarded-for"
      : process.env.CONTACT_PROXY_IP_HEADER;
  const ip = header ? headers.get(header)?.trim() : undefined;
  const address = ip && isIP(ip) ? ip.toLowerCase() : "unavailable";
  return createHmac("sha256", salt).update(address).digest("hex");
}

export async function consumeContactRequest(ipHash: string) {
  await RateLimit.init();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + hour);
  const inWindow = { $gt: ["$expiresAt", now] };

  // The counter and expiration change atomically, even if MongoDB has yet to remove an expired row.
  const update = [
    {
      $set: {
        count: {
          $cond: [inWindow, { $min: [limit + 1, { $add: ["$count", 1] }] }, 1],
        },
        expiresAt: { $cond: [inWindow, "$expiresAt", expiresAt] },
      },
    },
  ];
  const attempt = () =>
    RateLimit.findOneAndUpdate({ _id: ipHash }, update, {
      upsert: true,
      returnDocument: "after",
      updatePipeline: true,
    })
      .lean()
      .exec();

  const window = await attempt().catch((error: unknown) => {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    )
      return attempt();
    throw error;
  });
  if (!window)
    throw new Error("The contact request counter could not be updated");

  return {
    allowed: window.count <= limit,
    retryAfter: Math.max(
      1,
      Math.ceil((window.expiresAt.getTime() - now.getTime()) / 1000),
    ),
  };
}
