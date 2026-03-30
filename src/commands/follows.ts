import { getFeedByURL } from "../lib/db/queries/feeds";
import {
  createFeedFollow,
  deleteFeedFollow,
  getFeedFollowsForUser,
} from "../lib/db/queries/follows";
import { User } from "../lib/db/schema";

export async function handlerFollowFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <RSSFeed url>`);
  }

  const url = args[0];
  const feed = await getFeedByURL(url);
  if (!feed) {
    throw new Error(`Feed not found: ${url}`);
  }

  const feedFollow = await createFeedFollow(user.id, feed.id);

  printFeedFollow(feedFollow.username, feedFollow.feedname);
}

export async function handlerGetUserFollows(_cmdName: string, user: User) {
  const follows = await getFeedFollowsForUser(user.id);
  if (follows.length === 0) {
    console.log(`No feed follows found for this user.`);
    return;
  }

  console.log(`Feed follows for user %s:`, user.id);
  for (const follow of follows) {
    console.log(`* %s`, follow.feedname);
  }
}

export function printFeedFollow(username: string, feedname: string) {
  console.log("Feed follow created:");
  console.log(`* User:       ${username}`);
  console.log(`* Feed:       ${feedname}`);
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <RSSFeed url>`);
  }

  const feedURL = args[0];
  const feed = await getFeedByURL(feedURL);
  if (!feed) {
    throw new Error("Feed not found");
  }

  const result = await deleteFeedFollow(user.id, feed.id);

  if (!result) {
    throw new Error(`Failed to delete ${feedURL}`);
  }

  console.log(`%s unfollowed successfully!`, feed.name);
}
