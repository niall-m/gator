import { createPost } from "../lib/db/queries/posts";
import { getNextFeedToFetch, markFeedFetched } from "../lib/db/queries/feeds";
import { fetchFeed } from "../lib/rss";
import { Post } from "../lib/db/schema";

export async function handlerAggregate(cmdName: string, ...args: string[]) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <time_between_reqs>`);
  }

  const durationStr = args[0];
  const timeBetweenRequests = parseDuration(durationStr);
  console.log(`Collecting feeds every ${durationStr}`);

  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

async function scrapeFeeds() {
  const nextFeed = await getNextFeedToFetch();
  if (!nextFeed) {
    console.log("No feeds to fetch");
    return;
  }

  const markFeedAsFetched = await markFeedFetched(nextFeed.id);
  if (!markFeedAsFetched) {
    throw new Error(`Failed to mark feed as fetched: ${nextFeed.id}`);
  }

  console.log(`\nFetching feed: ${nextFeed.name}`);

  const fetchedFeed = await fetchFeed(nextFeed.url);
  let savedPosts = 0;

  for (const item of fetchedFeed.channel.item) {
    const createdPost = await createPost({
      url: item.link,
      feedId: nextFeed.id,
      title: item.title,
      description: item.description,
      publishedAt: parsePublishedAt(item.pubDate),
    } satisfies Post);

    if (createdPost) {
      savedPosts += 1;
    }
  }

  console.log(
    `Feed collected, ${savedPosts} new posts saved from ${fetchedFeed.channel.item.length} items\n`,
  );
}

function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (!match) {
    throw new Error(
      `Invalid duration: ${durationStr}. Expected a value like 1s, 1m, or 1h`,
    );
  }

  const value = Number(match[1]);
  const unit = match[2];

  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
}

function handleError(err: unknown) {
  console.error(
    `Error scraping feeds: ${err instanceof Error ? err.message : err}`,
  );
}

function parsePublishedAt(pubDate: string): Date | null {
  const parsedDate = new Date(pubDate);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate;
}
