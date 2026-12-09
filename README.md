# Mock Trading Dashboard

A responsive mock trading dashboard built with Angular 22 (standalone components, zoneless change detection, signals). It shows an account balance with a routed deposit flow, a persisted deposit history and an infinitely scrolling space-news feed.

**Live demo:** https://trading-dashboard-argibat.vercel.app

> The user and all account data are mocked; no real money or authentication is involved.

## Run

```bash
npm install
npm start          # http://localhost:4200  (use `npx ng serve --port <n>` if 4200 is taken)
npm test           # Vitest unit tests
npm run build      # production build
```

## Features

| Feature | Implementation |
| --- | --- |
| Home layout | Full-viewport CSS grid on desktop. Below 1024px it stacks, and the News widget becomes an off-canvas side menu that opens from the header button (backdrop, Escape and close button all close it). |
| My Account | Shows the balance (mocked initial €2,500) and a **Deposit** link to `/deposit`. |
| Deposit flow | A routed modal (`/deposit`, lazy loaded) rendered in a child outlet, so the dashboard stays visible behind it. It uses the native `<dialog>` for focus trapping, Escape and the backdrop. A typed reactive `FormGroup` validates the amount (required, 0.01–10,000, max 2 decimals), the method (Card / PayPal / Wire Transfer) and the notes (optional, ≤350 chars, with a counter). |
| Persistence | The balance and deposit history are stored in `localStorage` (`mtd.account`). Stored data is validated on load, and the app falls back to defaults if it's corrupt. |
| Deposit History | Newest first, showing date, amount, method and notes. |
| News | [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/). Articles open in a new tab. Sorting is server-side (`ordering`) and the preference is persisted (`mtd.news.sort`). Infinite scroll uses an `IntersectionObserver` directive scoped to the widget's scroll container. Loading, error/retry and end-of-feed states are handled. |

## Structure

```
src/app/
  core/            app-wide services (LocalStorage wrapper)
  features/
    account/       data (AccountStore, models), my-account, deposit-history, deposit-modal
    news/          data (NewsApi, NewsStore, models), news-widget
  layout/header/   app header
  pages/home/      dashboard shell + child outlet for routed modals
  shared/          reusable helpers (InfiniteScroll directive, media-query signal)
```

State lives in small signal-based stores (`AccountStore`, `NewsStore`). Components are `OnPush` and only read signals and call store methods.

## Tests

Unit tests (Vitest + jsdom, HTTP mocked with `HttpTestingController`) cover:

- `AccountStore`: balance arithmetic (cent rounding), ordering, persistence, restoring state and corrupt-data fallback
- `NewsStore`: pagination offsets, de-duplication, the in-flight guard, cancelling stale requests on re-sort, sort persistence, error/retry
- `DepositModal`: valid submit, validation messages, the €0.01–€10,000 limits, ignoring repeated submits, closing without leaving `/deposit` in the browser history
- `maxDecimals` validator
- `NewsWidget` and `DepositHistory`: rendering of external article links, re-sorting, and deposit details
- `Home`: focus handling of the mobile news side menu (moves in on open, returns to the menu button on close)

## License

[MIT](LICENSE) © Argiris Batralis
