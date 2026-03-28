import { fetchFeed } from "../lib/rss";

export async function handlerAggregate(_cmdName: string) {
  const rssFeed = await fetchFeed("https://www.wagslane.dev/index.xml");
  console.log(JSON.stringify(rssFeed, null, 2));
}
