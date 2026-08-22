# Snitch — UI/UX Implementation Plan

## Design System Reference

All new components must follow these existing tokens exactly:

```js
// Colors
surface:         '#fbf9f6'   // page background
surfaceLow:      '#f5f3f0'   // card backgrounds, inputs
surfaceLowest:   '#ffffff'
surfaceHigh:     '#eae8e5'
surfaceHighest:  '#e4e2df'   // dividers
onSurface:       '#1b1c1a'   // primary text
onSurfaceVariant:'#4d463a'
secondary:       '#7A6E63'   // secondary text
muted:           '#B5ADA3'   // placeholder, disabled
primary:         '#C9A96E'   // gold accent
primaryDark:     '#745a27'
outlineVariant:  '#d0c5b5'
outline:         '#7f7668'

// Typography
serif:  "Cormorant Garamond" — headings, brand moments
sans:   "Inter"             — body, labels, UI

// Motion
transition-all duration-300   // standard hover
transition-transform duration-700 group-hover:scale-105  // image hover
```

---

## Feature 1 — Toast Notification System

**Priority:** Highest — affects every user action in the app.

**What it fixes:** Currently there is zero feedback on any action (add to cart, remove item, login error, cancel order, logout). This is the single biggest UX gap.

### Architecture

Create a standalone context-based toast system. No external library needed.

```
frontend/src/features/Shared/
├── Components/
│   ├── Nav.jsx               (existing)
│   └── Toast.jsx             [NEW] — the visible toast UI component
└── context/
    └── ToastContext.jsx      [NEW] — context + provider + hook
```

### `ToastContext.jsx`

```jsx
// State shape
{
  toasts: [
    { id: string, message: string, type: 'success' | 'error' | 'info' }
  ]
}

// Hook API
const { showToast } = useToast()
showToast('Added to cart', 'success')
showToast('Something went wrong', 'error')
showToast('Logged out', 'info')
```

### `Toast.jsx` — Visual Design

- Fixed bottom-right: `fixed bottom-8 right-8 z-50 flex flex-col gap-3`
- Each toast: `px-5 py-4 text-[11px] uppercase tracking-[0.18em]`
- Background by type:
  - `success` → `backgroundColor: '#1b1c1a', color: '#fbf9f6'`
  - `error`   → `backgroundColor: '#8b2a2a', color: '#fbf9f6'`
  - `info`    → `backgroundColor: '#C9A96E', color: '#1b1c1a'`
- Entry animation: `translate-x-full → translate-x-0` over 300ms
- Auto-dismiss: 3500ms, with a thin progress bar draining left-to-right
- Manual dismiss: × button top-right of each toast

### Integration points (where to call `showToast`)

| Location | Action | Type |
|----------|--------|------|
| `ProductDetails.jsx` L269 | Add to cart success | success |
| `ProductDetails.jsx` catch block | Add to cart fail | error |
| `Cart.jsx` increment/decrement/remove | success / error | both |
| `Cart.jsx` checkout validation fail | address missing | error |
| `OrderHistory.jsx` handleCancel success | order cancelled | info |
| `OrderHistory.jsx` handleCancel catch | cancel failed | error |
| `useAuth.js` handleLogin catch | login failed | error |
| `useAuth.js` handleLogout finally | logged out | info |
| `Nav.jsx` / `useAuth.js` register | registered | success |

### Provider placement

Wrap in `App.jsx` (top level):
```jsx
<ToastProvider>
  <RouterProvider router={routes} />
</ToastProvider>
```

---

## Feature 2 — Loading Skeletons

**Priority:** High — every list/data page currently flashes blank.

**Affected pages:** `Home.jsx`, `Dashboard.jsx`, `OrderHistory.jsx`, `Cart.jsx`, `ProductDetails.jsx`

### Architecture

Single reusable skeleton component. No library needed — pure CSS `animate-pulse`.

```
frontend/src/features/Shared/Components/
└── Skeleton.jsx    [NEW]
```

### `Skeleton.jsx` — API

```jsx
// Variants:
<Skeleton variant="product-card" />   // 4/5 aspect image + 3 text lines
<Skeleton variant="order-card" />     // horizontal card with image + lines
<Skeleton variant="text" width="60%" />
<Skeleton variant="rect" height="200px" />
```

All skeletons use:
- `backgroundColor: '#eae8e5'`  (surfaceHigh)
- `animate-pulse` (Tailwind built-in)
- Same aspect ratios and spacing as the real components

### Per-page integration

#### `Home.jsx`
- Add `isLoading` state (set true before `handleGetAllProducts`, false after)
- While loading: render `<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ...">` with 8× `<Skeleton variant="product-card" />`

#### `Dashboard.jsx`
- Same pattern as Home — 4× product-card skeletons

#### `OrderHistory.jsx`
- While `isLoading`: render 3× `<Skeleton variant="order-card" />`

#### `ProductDetails.jsx`
- Current loading state is just `animate-pulse` text
- Replace with: left column = `<Skeleton variant="rect" height="80vh" />`, right column = 4× `<Skeleton variant="text" />`

#### `Cart.jsx`
- During `handleGetCart()` call: show skeleton rows for each cart item

---

## Feature 3 — Search Bar on Home

**Priority:** High — backend already supports `?search=&page=&limit=`.

### Changes needed

#### `product.slice.js` — add search state
```js
initialState: {
  sellerProducts: [],
  products: [],
  searchQuery: '',    // [ADD]
  totalProducts: 0,  // [ADD]
  currentPage: 1,    // [ADD]
}
// [ADD] reducers: setSearchQuery, setTotalProducts, setCurrentPage
```

#### `product.service.js` / API layer
Update `getAllProducts` call to forward `{ search, page, limit }` params.

#### `Home.jsx` changes
1. Add controlled search input above the product grid:
   ```
   [search icon] [  Search pieces...                    ]
   ```
   Styling:
   - `w-full max-w-lg mx-auto mb-16`
   - `border-b border-[#d0c5b5] bg-transparent`
   - `text-[11px] uppercase tracking-[0.18em]`
   - Debounce: 400ms using `useEffect` + `setTimeout`

2. On search change → dispatch `setSearchQuery` → re-call `handleGetAllProducts({ search })`

3. Pagination controls below the grid:
   ```
   ← Prev   Page 2 of 5   Next →
   ```
   - Text: `text-[10px] uppercase tracking-[0.2em]`
   - Only shown when `totalProducts > limit`

---

## Feature 4 — Mobile Navigation Drawer

**Priority:** High — Nav breaks below ~640px.

### Changes to `Nav.jsx`

Add a hamburger button visible only on mobile (`lg:hidden`).

**State:** `const [drawerOpen, setDrawerOpen] = useState(false)`

**Drawer:** Fixed full-height right panel that slides in from the right.

```
Closed: translate-x-full
Open:   translate-x-0
Transition: duration-300 ease-in-out
```

**Backdrop:** `fixed inset-0 bg-[#1b1c1a]/40 z-40` — click to close.

**Drawer content** (same links as desktop nav, stacked vertically):
- Username
- Sign Out
- Orders / Seller Dashboard
- Cart link with item count
- Sign In / Sign Up (when logged out)

**Hamburger icon:** 3 horizontal lines `bg-[#1b1c1a]`, transforms to × when open.

No new files needed — all within `Nav.jsx`.

---

## Feature 5 — Out of Stock Badge on Product Cards

**Priority:** Medium — buying a stock=0 product fails silently.

### Logic

A product is "out of stock" when:
- It has variants AND all variants have `stock === 0`
- OR it has no variants AND `product.stock === 0`

### Changes

#### `Home.jsx` — product card
Add an overlay div inside the image container:
```jsx
{isOutOfStock(product) && (
  <div className="absolute inset-0 flex items-end pb-4 justify-center"
    style={{ backgroundColor: 'rgba(251,249,246,0.75)' }}>
    <span className="text-[10px] uppercase tracking-[0.2em]"
      style={{ color: '#7A6E63' }}>
      Out of Stock
    </span>
  </div>
)}
```
Also disable `onClick` navigation when out of stock (or keep navigation but show disabled state on detail page).

#### `ProductDetails.jsx` — "Add to Cart" button
Already shows stock info (L235–241). Additionally:
- Disable the "Add to Cart" button when `activeVariant.stock === 0`
- Change button text to "Out of Stock"
- Style: `opacity-50 cursor-not-allowed`

---

## Feature 6 — Order Status Progress Stepper

**Priority:** Medium — status shows as plain text in `OrderHistory.jsx`.

### New component

```
frontend/src/features/cart/components/
└── OrderStatusStepper.jsx    [NEW]
```

### Visual design

Horizontal stepper with 5 nodes connected by lines:

```
● ──────── ● ──────── ○ ──────── ○ ──────── ○
Confirmed  Processing  Shipped   Delivered  Cancelled
```

- Completed step node: filled circle `bg-[#1b1c1a]` 12px
- Active step node: filled circle `bg-[#C9A96E]` 12px with subtle pulse ring
- Future step node: empty circle `border border-[#d0c5b5]` 12px
- Connecting line: `h-px bg-[#d0c5b5]` (incomplete) / `bg-[#1b1c1a]` (complete)
- Labels: `text-[9px] uppercase tracking-[0.15em] mt-1`

**Special case:** `cancelled` status — all steps grey out, cancelled node highlighted in `#8b2a2a`.

### Integration in `OrderHistory.jsx`

Replace the `<p>Status: {order.status}</p>` line with:
```jsx
<OrderStatusStepper status={order.status} />
```

---

## Feature 7 — Image Lightbox / Zoom on Product Detail

**Priority:** Medium — clicking the main product image does nothing.

### Approach

Self-contained lightbox. No library. Pure React state + portal.

```
frontend/src/features/products/components/
└── ImageLightbox.jsx    [NEW]
```

### Trigger

Add a `cursor-zoom-in` cursor to the main image in `ProductDetails.jsx`. On click → open lightbox.

### Lightbox UI

- `fixed inset-0 z-50 bg-[#1b1c1a]/95 flex items-center justify-center`
- Image: `max-h-[90vh] max-w-[90vw] object-contain`
- Left/right arrows to cycle images (same images array)
- × to close (also `Escape` key listener)
- Image counter: `2 / 5` bottom center
- Entry: `opacity-0 scale-95 → opacity-100 scale-100` over 200ms

### Changes to `ProductDetails.jsx`

Add `lightboxOpen` and `lightboxIndex` state. Wrap main image in a `<button onClick={() => setLightboxOpen(true)}>`.

---

## Feature 8 — User Profile / Settings Page

**Priority:** Medium — users can't update their info after registration.

### New files

```
frontend/src/features/auth/
├── pages/
│   └── Profile.jsx           [NEW]
└── service/
    └── auth.api.js           [MODIFY] — add updateProfile()

backend/src/
├── controllers/
│   └── auth.controller.js    [MODIFY] — add updateMe()
└── routes/
    └── auth.route.js         [MODIFY] — add PUT /me
```

### Backend — `PUT /api/auth/me`

```js
// Accepts: { fullname, contact }
// Password change: separate endpoint PUT /api/auth/me/password
//   accepts: { currentPassword, newPassword }
//   verifies currentPassword before hashing newPassword
```

### Profile page sections

1. **Personal Info** — fullname, contact (editable, save button)
2. **Change Password** — current password, new password, confirm (separate submit)
3. **Account Info** (read-only) — email, role, member since

**Route:** `/profile` — add to `app.routes.jsx` inside `<AppLayout>` wrapped in `<Protected>`.

**Nav link:** Add "Profile" link in Nav for logged-in users (desktop + drawer).

### Page layout

Split card layout matching existing pages:
- Left: account overview with avatar placeholder (initials in `bg-[#C9A96E]` circle)
- Right: edit forms

---

## Feature 9 — Seller Dashboard Stats Bar

**Priority:** Medium — Dashboard is just a product grid with no business data.

### Where: `Dashboard.jsx`

Add a stats row between the page header and the product grid.

### Data sources

Stats derived client-side from `sellerProducts` already in Redux — **no new API needed**.

```js
const totalListings = sellerProducts.length
const totalVariants = sellerProducts.reduce((acc, p) => acc + p.variants.length, 0)
const totalStock    = sellerProducts.reduce((acc, p) =>
  acc + p.variants.reduce((a, v) => a + (v.stock ?? 0), 0), 0)
const avgPrice      = sellerProducts.length
  ? (sellerProducts.reduce((a, p) => a + p.price.amount, 0) / sellerProducts.length).toFixed(0)
  : 0
```

### Stat card visual

```
┌─────────────────────────────────────────────────────────┐
│  12 Listings    ·    34 Variants    ·    218 In Stock   │
│                                      Avg. INR 2,400     │
└─────────────────────────────────────────────────────────┘
```

4 stat cards in a `grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12`:
- `backgroundColor: '#f5f3f0'`
- Number: `text-3xl font-light Cormorant Garamond`
- Label: `text-[10px] uppercase tracking-[0.2em] Inter muted`

---

## Feature 10 — Empty State Illustrations

**Priority:** Low-Medium — polish item.

### Affected pages

| Page | Empty state text (current) | Add |
|------|---------------------------|-----|
| `Home.jsx` | "No pieces available." | SVG: clothes hanger |
| `Dashboard.jsx` | "You haven't added any curated pieces..." | SVG: open box |
| `Cart.jsx` | "Your selection is empty." | SVG: empty shopping bag |
| `OrderHistory.jsx` | "No confirmed orders yet." | SVG: receipt/scroll |

### Implementation

Create `frontend/src/features/Shared/Components/EmptyState.jsx`:

```jsx
// Props: icon ('hanger' | 'box' | 'bag' | 'receipt'), title, description, action
<EmptyState
  icon="bag"
  title="Your selection is empty."
  description="Curate your collection"
  action={{ label: "Explore the Archive", to: "/" }}
/>
```

SVGs are inline (no external files). Each is ~20 lines, drawn in `stroke="#C9A96E"` on a warm background.

---

## Implementation Order (Recommended)

| Phase | Features | Why |
|-------|----------|-----|
| **1** | Toast system | Unblocks feedback for ALL other features |
| **2** | Skeletons + Out-of-stock badge | Pure UI — no logic risk, high visual impact |
| **3** | Search bar + pagination | Backend already done — just wire the UI |
| **4** | Mobile nav drawer | Structural fix — needed for all mobile users |
| **5** | Order status stepper + Image lightbox | Polish on existing pages |
| **6** | Profile page | New page — medium effort |
| **7** | Seller dashboard stats | 15-line addition to Dashboard |
| **8** | Empty state illustrations | Final polish pass |

---

## Shared Utilities to Create Once

| File | Purpose |
|------|---------|
| `Shared/hooks/useDebounce.js` | For search input debouncing |
| `Shared/utils/stockUtils.js` | `isOutOfStock(product)` helper shared between Home and ProductDetails |
| `Shared/Components/Skeleton.jsx` | Used on 5 pages |
| `Shared/Components/Toast.jsx` + `Shared/context/ToastContext.jsx` | Used everywhere |
| `Shared/Components/EmptyState.jsx` | Used on 4 pages |

---

## Files That Will Be Modified

### Frontend
- `src/app/App.jsx` — add `<ToastProvider>` wrapper
- `src/app/app.routes.jsx` — add `/profile` route
- `src/features/Shared/Components/Nav.jsx` — mobile drawer + profile link
- `src/features/products/pages/Home.jsx` — search bar + pagination + skeletons + out-of-stock
- `src/features/products/pages/Dashboard.jsx` — stats bar + skeletons
- `src/features/products/pages/ProductDetails.jsx` — lightbox trigger + out-of-stock button + skeleton loading
- `src/features/products/state/product.slice.js` — add searchQuery, currentPage, totalProducts
- `src/features/cart/pages/Cart.jsx` — skeleton rows + toast calls
- `src/features/cart/pages/OrderHistory.jsx` — stepper component + skeletons + toast calls
- `src/features/auth/pages/Login.jsx` — toast on error
- `src/features/auth/service/auth.api.js` — add updateProfile, changePassword

### Backend
- `src/controllers/auth.controller.js` — add updateMe, changePassword
- `src/routes/auth.route.js` — add PUT /me, PUT /me/password

### New Files (Frontend)
- `src/features/Shared/context/ToastContext.jsx`
- `src/features/Shared/Components/Toast.jsx`
- `src/features/Shared/Components/Skeleton.jsx`
- `src/features/Shared/Components/EmptyState.jsx`
- `src/features/Shared/hooks/useDebounce.js`
- `src/features/Shared/utils/stockUtils.js`
- `src/features/auth/pages/Profile.jsx`
- `src/features/products/components/ImageLightbox.jsx`
- `src/features/cart/components/OrderStatusStepper.jsx`
