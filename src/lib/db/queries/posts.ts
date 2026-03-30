import { eq, desc, getTableColumns } from "drizzle-orm";
import { db } from "..";
import { feedFollows, feeds, Post, posts } from "../schema";

export async function createPost(post: Post) {
  const [result] = await db
    .insert(posts)
    .values(post)
    .onConflictDoNothing({ target: posts.url })
    .returning();
  return result;
}

export async function getPostsForUsers(userId: string, limit: number) {
  const result = await db
    .select({
      ...getTableColumns(posts),
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feedFollows, eq(feedFollows.feedId, posts.feedId))
    .innerJoin(feeds, eq(feeds.id, posts.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);

  return result;
}
