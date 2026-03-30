import { eq } from "drizzle-orm";
import { db } from "..";
import { feeds, users } from "../schema";
import { firstOrUndefined } from "./utils";

export async function createFeed(
  feedName: string,
  url: string,
  userId: string,
) {
  const result = await db
    .insert(feeds)
    .values({
      name: feedName,
      url: url,
      userId: userId,
    })
    .returning();

  return firstOrUndefined(result);
}

export async function getFeedsWithUsers() {
  return db
    .select({ feed: feeds, user: users })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));
}

export async function getFeedByURL(url: string) {
  const feed = await db.select().from(feeds).where(eq(feeds.url, url));

  return firstOrUndefined(feed);
}
