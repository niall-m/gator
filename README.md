# Gator 🐊

Gator, the Aggregator, is a TypeScript CLI for tracking RSS feeds, saving posts to PostgreSQL, and browsing the latest posts from feeds a user follows.

## Requirements

You will need:

- Node.js 20+ recommended
- npm
- PostgreSQL

## Project Setup

Install dependencies from the `gator` app directory:

```bash
cd gator
npm install
```

Create a config file at:

```text
~/.gatorconfig.json
```

Use this shape:

```json
{
  "db_url": "postgres://username:password@localhost:5432/gator"
}
```

`current_user_name` is optional. The CLI will add it for you after you register or log in.

Example (sans password):

```json
{
  "db_url": "postgres://<$HOME user>:@localhost:5432/gator?sslmode=disable"
}
```

## Database Setup

Make sure your PostgreSQL database exists, then run the Drizzle migrations:

```bash
npm run migrate
```

If you change the schema later, generate a migration first:

```bash
npm run generate
```

## Running The CLI

Run commands from the `gator` directory:

```bash
npm run start -- <command> [args...]
```

The `--` is for `npm`, so your command arguments get passed through to Gator. Not strictly necessary.

Examples:

```bash
npm run start -- register alice
npm run start -- users
npm run start -- addfeed techcrunch https://techcrunch.com/feed/
```

## Common Commands

`register <username>`

Creates a user and logs in as that user.

```bash
npm run start -- register alice
```

`login <username>`

Logs in as an existing user.

```bash
npm run start -- login alice
```

`users`

Lists all users. The current user is marked with `(current)`.

```bash
npm run start -- users
```

`addfeed <name> <url>`

Adds a feed for the current user and automatically follows it.

```bash
npm run start -- addfeed bootdev https://www.boot.dev/blog/index.xml
```

`feeds`

Lists all feeds in the database.

```bash
npm run start -- feeds
```

`follow <url>`

Follows an existing feed by URL.

```bash
npm run start -- follow https://news.ycombinator.com/rss
```

`following`

Lists the feeds followed by the current user.

```bash
npm run start -- following
```

`unfollow <url>`

Stops following a feed.

```bash
npm run start -- unfollow https://news.ycombinator.com/rss
```

`agg <time_between_reqs>`

Starts the feed aggregator loop. It fetches feeds on an interval, saves new posts, and keeps running until you stop it with `Ctrl+C`.

```bash
npm run start -- agg 30s
```

Accepted interval formats include `500ms`, `10s`, `5m`, and `1h`.

`browse [limit]`

Shows the latest posts from feeds followed by the current user. If no limit is provided, it defaults to `2`.

```bash
npm run start -- browse
npm run start -- browse 10
```

`reset`

Resets the users table.

```bash
npm run start -- reset
```

## Suggested First Run

```bash
npm run start -- register alice
npm run start -- addfeed techcrunch https://techcrunch.com/feed/
npm run start -- addfeed hn https://news.ycombinator.com/rss
npm run start -- agg 30s
```

In another terminal:

```bash
cd gator
npm run start -- browse 10
```

## Notes

- Commands like `addfeed`, `follow`, `following`, `unfollow`, and `browse` require a logged-in user.
- The aggregator works across feeds saved in the database and is intended to be left running in a separate terminal.
- Use a reasonable aggregation interval so you do not make requests too aggressively to third-party RSS servers.
