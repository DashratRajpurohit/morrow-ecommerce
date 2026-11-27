# Morrow — Objects for everyday

A considered ecommerce storefront and studio dashboard built with Next.js App Router. The demo collection is a curated set of products; connect MongoDB to enable persistent catalog, accounts, carts, orders, reviews, and admin reporting.

## What’s here

### Storefront

- Editorial, responsive home page with reduced-motion-aware intro, scroll reveals, cart feedback, and a demo collection spanning audio, carry, ritual, tech, furniture, and decor.
- Category/subcategory browsing, search, sort, price/brand filters, and product detail pages.
- Persisted guest cart and wishlist, stock-capped quantity controls, and responsive checkout flow.
- Credentials and Google sign-in, delivery-address checkout, cash on delivery, order history, cancellation/return requests, and verified-buyer reviews.
- Accessible form labels and error states, loading/error/not-found states, and mobile layouts.

### Studio admin

- Protected dashboard with order statistics, low-stock products, customer/product totals, and revenue ledger summaries.
- Order search/status views and transition controls that follow the shared status map.
- Product create/edit/archive screens; archiving hides an item without breaking its order history.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, MongoDB, Mongoose, Auth.js (Credentials + Google), Zustand, React Hook Form, Zod, and Lucide.

## Local setup

1. Use Node.js 20.9+ and install packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values:

   - `MONGODB_URI`: MongoDB Atlas URI or a local MongoDB replica-set URI. Checkout/status changes use transactions.
   - `MONGODB_DNS_SERVERS`: optional comma-separated DNS server IPs for Node SRV lookups, only needed if the default resolver returns `querySrv ECONNREFUSED` (for example `8.8.8.8,8.8.4.4`).
   - `AUTH_SECRET`: a private random secret (for example `openssl rand -base64 32`).
   - `AUTH_URL`: local URL for development; set your deployed URL in production.
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: optional Google OAuth credentials.
   - `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: seed-only admin account values. Use a test account and a password of at least 12 characters.

3. Seed the catalog and first admin account:

   ```bash
   npm run seed
   ```

   The seed script creates/updates the demo products and promotes the configured seed account to `ADMIN`. It resets that account’s password to `SEED_ADMIN_PASSWORD` each time it runs. No default admin credentials are committed.

4. Start the app:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`. To preview the storefront without MongoDB, leave `MONGODB_URI` unset; demo products remain available, while account/checkout/admin features require a configured database.

## Order status transitions

| From | To | Who |
| --- | --- | --- |
| `PENDING` | `CONFIRMED`, `REJECTED`, `CANCELLED` | Admin (cancel also by user) |
| `CONFIRMED` | `SHIPPED`, `REJECTED`, `CANCELLED` | Admin (cancel also by user) |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` | User, within 7 days |
| `RETURN_REQUESTED` | `RETURNED`, `RETURN_REJECTED` | Admin |

`CANCELLED`, `REJECTED`, `RETURNED`, and `RETURN_REJECTED` are terminal. Every transition is checked on the server, appended to the order timeline, and requires a reason for cancellation/rejection/return actions. Stock is reserved when checkout creates an order and restored on cancellation, rejection, or an approved return.

## Revenue rules

Revenue is an append-only ledger, not inferred from order status. A delivered order writes one positive `SALE` entry. An approved return writes one negative `REFUND` entry. Other statuses do not change revenue. Dashboard windows use the server’s local timezone: today, yesterday, Monday-to-now this week, and the previous Monday-to-Monday week.

## State management

- Zustand holds cart and wishlist UI state without a provider. Persist middleware stores guest state in `localStorage`; hydration is delayed until mount to avoid server/client markup mismatch.
- Cart product identity, display details, and quantity are convenient client state, not trusted pricing or stock authority. The server reads current product prices and stock at checkout.
- At sign-in, guest cart items merge into the saved database cart by product and variant, with quantities capped to available stock. Later cart changes replace the server cart; sign-out clears the local cart while preserving the database cart.
- Small ephemeral UI state (selected quantity, open controls, form feedback) remains local to its component. Product/catalog records are loaded from MongoDB when configured and use demo fixtures only when no database URI is set.

## Security notes

- Set real values only in ignored `.env.local` / deployment secrets. `.env.example` contains names with empty values.
- Never assign admin privileges from a public registration form. The seed script creates the initial admin.
- Server Actions and sensitive Route Handlers check the current session and role. Order queries are scoped to the signed-in user unless the caller is an admin.
- No payment gateway is integrated. Checkout is COD only.

## Useful commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run seed
```

Screenshots and a deployed URL can be added here after deployment.
