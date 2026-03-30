import { readConfig } from "../config";
import { getUser } from "../lib/db/queries/users";
import { getFeedByURL } from "../lib/db/queries/feeds";
import {
  createFeedFollow,
  getFeedFollowsForUser,
} from "../lib/db/queries/follows";

export async function handlerFollowFeed(cmdName: string, ...args: string[]) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <RSSFeed url>`);
  }

  const { currentUserName } = readConfig();
  const user = await getUser(currentUserName);
  if (!user) {
    throw new Error(`User ${currentUserName} not found`);
  }

  const url = args[0];
  const feed = await getFeedByURL(url);
  if (!feed) {
    throw new Error(`Feed not found: ${url}`);
  }

  const feedFollow = await createFeedFollow(user.id, feed.id);

  console.log("Feed follow created:");
  printFeedFollow(feedFollow.username, feedFollow.feedname);
}

export async function handlerGetUserFollows(_cmdName: string) {
  const { currentUserName } = readConfig();
  const user = await getUser(currentUserName);
  if (!user) {
    throw new Error(`User ${currentUserName} not found`);
  }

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
  console.log(`* User:       ${username}`);
  console.log(`* Feed:       ${feedname}`);
}
