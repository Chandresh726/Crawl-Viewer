# Crawl Viewer

Crawl Viewer is a web interface for exploring structured website crawl reports. Choose an application and report, navigate the discovered route tree, and inspect captured page data such as metadata, links, cookies, API calls, forms, local storage, and session storage.

The production application is available at [crawler.slope726.in](https://crawler.slope726.in).

## Features

- Searchable application and report selection
- Tree-based navigation through crawled routes
- Dedicated views for page metadata, internal and external links, cookies, network calls, forms, and browser storage
- Responsive report viewer with light and dark themes
- Private Cloudflare R2 storage in production
- Local filesystem mode for development without cloud credentials

## Tech stack

- Next.js 15 and React 19
- TypeScript and Tailwind CSS
- Radix UI components, Framer Motion, and Lucide icons
- Cloudflare R2 through its S3-compatible API
- Vercel for application hosting

## Data layout

Crawl artifacts are stored below a `crawl-reports/` prefix. Each report directory can contain nested route folders, with a `result.json` file representing the crawl result for that route.

```text
crawl-reports/
  <project>/
    report-<id>/
      result.json
      <route>/
        result.json
```

## Local setup

### Prerequisites

- Node.js 20 or newer
- pnpm

Install dependencies:

```bash
pnpm install
```

Choose one of the storage modes below, then start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Option 1: Cloudflare R2

Copy the example environment file:

```bash
cp .env.example .env.local
```

Configure the private R2 bucket credentials in `.env.local`:

```dotenv
STORAGE_TYPE=r2
R2_BUCKET=crawl-viewer-reports
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=<access-key-id>
R2_SECRET_ACCESS_KEY=<secret-access-key>
```

Use a bucket-scoped, read-only credential for the application. Do not commit `.env.local` or expose credentials in client-side environment variables.

### Option 2: Local crawl artifacts

For local filesystem mode, do not set `STORAGE_TYPE=r2`. Place the crawl data in a sibling directory next to this repository:

```text
parent-directory/
  Crawl-Viewer/
  crawl-reports/
```

The application will read artifacts from `../crawl-reports`.

## Available commands

```bash
pnpm dev      # Start the development server
pnpm build    # Create a production build
pnpm start    # Run the production build
pnpm format   # Format the codebase with Prettier
```

## API routes

- `GET /api/reports/available` — list projects
- `GET /api/reports/available?project=<project>` — list reports for a project
- `GET /api/reports/<project>/<reportId>/structure` — return the report route tree
- `GET /api/reports/content?path=<project>/<reportId>/<path>/result.json` — return a crawl result

## Deployment

The application is deployed on Vercel at [crawler.slope726.in](https://crawler.slope726.in). Production and preview deployments use a private Cloudflare R2 bucket configured through Vercel environment variables.

Because crawl reports can contain captured cookies, headers, and browser storage values, keep the R2 bucket private and restrict runtime credentials to read-only access.
