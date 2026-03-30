import { readConfig } from "../config";
import { getUser } from "../lib/db/queries/users";
import { createFeed, getFeedsWithUsers } from "../lib/db/queries/feeds";
import { Feed, User } from "../lib/db/schema";
import { printFeedFollow } from "./follows";
import { createFeedFollow } from "../lib/db/queries/follows";

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
  if (
    args.length !== 2 ||
    typeof args[0] !== "string" ||
    typeof args[1] !== "string"
  ) {
    throw new Error(`Usage: ${cmdName} <RSSFeed name> <RSSFeed url>`);
  }

  const { currentUserName } = readConfig();
  const user = await getUser(currentUserName);
  if (!user) {
    throw new Error(`User ${currentUserName} not found`);
  }

  const feedName = args[0];
  const url = args[1];

  const feed = await createFeed(feedName, url, user.id);
  if (!feed) {
    throw new Error("Failed to create feed");
  }

  const feedFollow = await createFeedFollow(user.id, feed.id);
  printFeedFollow(user.name, feedFollow.feedname);

  console.log("Feed created successfully:");
  printFeed(feed, user);
}

function printFeed(feed: Feed, user: User) {
  console.log(`* ID:            ${feed.id}`);
  console.log(`* Created:       ${feed.createdAt}`);
  console.log(`* Updated:       ${feed.updatedAt}`);
  console.log(`* name:          ${feed.name}`);
  console.log(`* URL:           ${feed.url}`);
  console.log(`* User:          ${user.name}`);
}

export async function handlerListFeeds(_cmdName: string) {
  const feedsWithUsers = await getFeedsWithUsers();

  if (feedsWithUsers.length === 0) {
    console.log("No feeds found");
    return;
  }

  console.log(`Found %d feeds:\n`, feedsWithUsers.length);
  for (const { feed, user } of feedsWithUsers) {
    printFeed(feed, user);
    console.log("\n*****************************************\n");
  }
}
