# Webshop frontend

The shop and the admin panel for a demo webshop. Both are single-page apps on TanStack Start (SPA mode), React 19, Vite 8, Tailwind 4, UI SDK and Apollo Client 4. They call only the gateway of `../webshop-backend`, at `/graphql` on their own origin. The shop is branded as Norrstig, an invented outdoor gear store. There is no sign-in: checkout picks one of the demo customers, and the admin panel is open. The workspace rules and the local infrastructure are in `../AGENTS.md` and `../docker-compose.yml`.

## Commands

Run them in this folder. The backend must be running for the apps to show data (`pnpm dev` in `../webshop-backend`).

| Task                                           | Command                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------- |
| Install                                        | `pnpm install`                                                         |
| Run the shop (3000) and the admin panel (3001) | `pnpm dev`                                                             |
| Copy the client schema from the backend        | `pnpm schema`                                                          |
| Generate typed documents from `.gql` files     | `pnpm codegen`                                                         |
| Lint and format check                          | `pnpm check`                                                           |
| Fix lint and format                            | `pnpm lint:fix`                                                        |
| Type check                                     | `pnpm typecheck`                                                       |
| Unit tests                                     | `pnpm test`                                                            |
| Build both apps                                | `pnpm build`                                                           |
| Image for one app                              | `docker build --build-arg APP=shop -t webshop-shop .` (or `APP=admin`) |

Before you call a change done, run `pnpm check`, `pnpm typecheck`, `pnpm test` and `pnpm build`.

## Layout

| Path                                         | What it holds                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/shop` (port 3000)                      | The shop. Routes: `/` catalog, `/items/$itemId`, `/cart`, `/checkout`, `/orders`, `/orders/$orderId`. The cart lives in `localStorage` (`src/lib/cart.ts`). Checkout picks a demo customer, fills the address from that customer or registers a new one, and remembers the customer; My orders lists that customer's orders and has its own picker.                            |
| `apps/admin` (port 3001)                     | The admin panel. Routes: `/` overview, `/orders` (filter with `?status=`), `/orders/$orderId`, `/items`, `/customers`, `/payments`, `/deliveries`. The order page shows only the actions the backend allows (`allowedActions` on the order and on each line).                                                                                                                  |
| `apps/*/src/graphql/*.gql`                   | The operations each app sends.                                                                                                                                                                                                                                                                                                                                                 |
| `apps/*/src/gql-types/graphql.ts`            | Written by `pnpm codegen`. Import the `*Document` constants from here; do not edit it.                                                                                                                                                                                                                                                                                         |
| `apps/*/src/routeTree.gen.ts`                | Written by the TanStack Router plugin when Vite runs. Do not edit it.                                                                                                                                                                                                                                                                                                          |
| `apps/*/src/config.ts`                       | `API_URL` and the client name sent to the gateway.                                                                                                                                                                                                                                                                                                                             |
| `packages/ui`                                | `@webshop/ui`: the brand (`BRAND_NAME`, `BrandMark`, `BrandLockup`), `ProductImage`, theme tokens (`styles.css`), shared class names (`styles.ts`), `DataTable`, `StatusBadge`, `Money`, `PageHeader`, `OrderProgress`, `HistoryTimeline`, dialogs, feedback states, `ThemeToggle`, formatting and status helpers, `usePolling`, and the Apollo client (`@webshop/ui/apollo`). |
| `packages/ui/public`                         | Files both apps serve (Vite's `publicDir`): the favicon and the item photos in `images/items/<sku in lower case>.jpg`. The items seed points `imageUrl` there. The photos are from Unsplash; `images/items/CREDITS.md` lists them.                                                                                                                                             |
| `schema/schema.graphql`                      | A copy of the backend's client schema, made by `pnpm schema`. Codegen reads it.                                                                                                                                                                                                                                                                                                |
| `codegen.ts`                                 | One output per app, each from that app's `.gql` files.                                                                                                                                                                                                                                                                                                                         |
| `Dockerfile`, `docker/default.conf.template` | One image per app. The build makes static files; nginx serves them on port 8080 and passes `/graphql` to `GATEWAY_URL`.                                                                                                                                                                                                                                                        |

## Conventions

- Queries and mutations go in `.gql` files and run through Apollo's `useQuery` and `useMutation` with the generated `*Document` types. Do not write `gql` template strings in components.
- When the backend schema changes: run the backend, `pnpm compose` there, then `pnpm schema && pnpm codegen` here, and commit `schema/schema.graphql` and the generated files with the change.
- Order state changes a second or two after an action, because the services pass the order along over Event Hubs. Pages that show orders poll with `usePolling` and stop once the order reaches a final state.
- Behaviors (dialogs, menus, selects, tooltips) come from UI SDK. Its docs ship in the package: `node_modules/@ui-sdk/react/docs/`. Style with Tailwind on the tokens in `packages/ui/src/styles.css`; shared class names are in `packages/ui/src/styles.ts`.
- Put shared components and helpers in `packages/ui`, with tests next to them. Code used by one app stays in that app.
- Item photos go through `ProductImage`, which crops to fill its box and shows the item's initials when there is no photo.
- Money arrives in öre (`*Cents` fields). Format it with `Money` or `formatMoney`, never by hand.
- Tables use `DataTable` from `@webshop/ui`. It is `table-fixed` inside a container query, so in a narrow card hide extra columns with `@2xl:table-cell` and friends rather than squeezing them.
- The apps never import from `../webshop-backend`. Biome blocks it.
- Unit tests use Vitest and Testing Library. Test logic (cart math, status helpers, formatting) rather than markup.

## Test ids

End-to-end tests read these `data-testid` attributes. Keep them when you change the pages.

| Test id           | Where                                    | What it shows                                                                             |
| ----------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `cart-count`      | Shop header                              | Number of items in the cart                                                               |
| `cart-subtotal`   | Shop cart                                | Cart subtotal                                                                             |
| `order-number`    | Order page in the shop and in admin      | Order number, such as `WS-1005`                                                           |
| `order-status`    | Shop order page                          | Order status label                                                                        |
| `tracking-number` | Shop order page                          | Tracking number once shipped                                                              |
| `payment-state`   | Order progress, in the shop and in admin | Payment state, such as "Payment completed"                                                |
| `order-notice`    | Shop order page                          | What happened to the order, in words; marked as a problem when payment or delivery failed |

## Environment

| Variable        | Where             | Default                 | What it does                                                       |
| --------------- | ----------------- | ----------------------- | ------------------------------------------------------------------ |
| `GATEWAY_URL`   | Vite dev server   | `http://localhost:4000` | Where Vite proxies `/graphql` in development.                      |
| `VITE_API_URL`  | Build time        | `/graphql`              | GraphQL URL the app calls. Leave it unset to go through the proxy. |
| `GATEWAY_URL`   | Container (nginx) | `http://gateway:4000`   | Where nginx proxies `/graphql`.                                    |
| `VITE_SHOP_URL` | Admin, build time | `http://localhost:3000` | Where the admin's "Open the shop" link goes.                       |

## Docker

`docker build --build-arg APP=shop -t webshop-shop .` builds the shop; `APP=admin` builds the admin panel. The build prerenders the SPA shell through a short-lived local server, which needs `NODE_OPTIONS=--dns-result-order=ipv4first` in the container (the Dockerfile sets it). The image is `nginx:1.30-alpine` on port 8080. Every path without a file falls back to `index.html`, so deep links work. Run it with `-e GATEWAY_URL=http://<gateway host>:4000`.
