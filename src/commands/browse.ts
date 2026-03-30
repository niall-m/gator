import { getPostsForUsers } from "../lib/db/queries/posts";
import type { User } from "../lib/db/schema";

export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  let limit = 2;
  if (args.length > 1) {
    throw new Error(`usage: ${cmdName} [limit]`);
  }

  if (args.length === 1) {
    const specifiedLimit = Number.parseInt(args[0], 10);
    if (Number.isNaN(specifiedLimit) || specifiedLimit < 1) {
      throw new Error(`usage: ${cmdName} [limit]`);
    }

    limit = specifiedLimit;
  }

  const posts = await getPostsForUsers(user.id, limit);

  console.log(`Found ${posts.length} posts for user ${user.name}\n`);
  for (const post of posts) {
    console.log(`${post.publishedAt} from ${post.feedName}`);
    console.log(`--- ${post.title} ---`);
    console.log(`    ${post.description}`);
    console.log(`Link: ${post.url}`);
    console.log(`=====================================`);
  }
}
