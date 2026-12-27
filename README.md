# ogviewer

Shows Open Graph preview cards for a list of links. Built with Next.js and
deployed to Cloudflare Workers through OpenNext.

## Usage

Host a plain text file with one URL per line, then open `/list` and paste the
file's URL. The same page can be linked to directly:

| Query parameter  | Meaning                                                   |
| ---------------- | --------------------------------------------------------- |
| `list` (`file`)  | URL of the text file                                      |
| `filter`         | Only show links containing this text, ignoring case       |
| `size`           | Cards per page: 20 (default), 50, 100 or 200              |
| `page`           | Page number                                               |

If the file's URL contains a date such as `2026-10-28` or `2026-10`, arrows
appear that go to the previous and next day or month.

Twitter/X links are fetched through fxtwitter.com and fixupx.com.

## Development

```sh
npm ci
npm run dev
```

Then open <http://localhost:3000/list>.

`node_modules` contains binaries for one platform. If you switch between
Windows and Linux in the same folder, run `npm ci` again. The devcontainer keeps
its own copy in a Docker volume.

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm run lint`       | Lint `src` with Biome                                |
| `npm run build`      | Production Next.js build                             |
| `npm run preview`    | Build the Worker and run it locally                  |
| `npm run deploy`     | Build the Worker and deploy it to Cloudflare         |
| `npm run cf-typegen` | Regenerate `cloudflare-env.d.ts` from `wrangler.toml` |

The Worker's settings, including its domain, are in `wrangler.toml`. There is
also a `Dockerfile` and `docker-compose.yml` for running it as a Node server.

Pushes to `master` are built and deployed by Cloudflare Workers Builds.
