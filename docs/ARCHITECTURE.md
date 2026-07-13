# Architecture

```
                       ┌─────────────────────────┐
                       │        Frontend          │
                       │   React (Vite) — 5173     │
                       │  Viator-style auth        │
                       │  AbeBooks-style storefront │
                       │  Back-office dashboard     │
                       └───────────┬───────────────┘
                     REST + JWT     │      WebSocket (Socket.io)
                                    ▼
                       ┌─────────────────────────┐
                       │        Backend            │
                       │  Node.js/Express — 4000    │
                       │  auth · marketplace ·      │
                       │  orders · alerts · ai       │
                       │  hederaService (HCS)        │
                       └───────────┬───────────────┘
                     webhook (shared secret)
                                    ▲
                       ┌─────────────────────────┐
                       │       cv-service           │
                       │  Python/FastAPI — 8001      │
                       │  OpenCV capture ·           │
                       │  YOLOv8 person detection ·  │
                       │  restricted-zone rules ·    │
                       │  alert dispatcher            │
                       └─────────────────────────┘
```

## Why this split

- **Node backend** owns the business domain (auth, catalogue, orders, ledger) and is
  the single writer to Hedera — every "immutable record" in the system funnels through
  `hederaService.recordEvent()`, so the hash-chain/HCS topic is the one source of truth.
- **Python cv-service** owns everything that needs OpenCV/YOLO. Keeping it a separate
  process means the ML dependency stack (`torch`, `ultralytics`) never has to touch the
  Node process, and it can be scaled/restarted independently of the API — the Node
  backend doesn't even need to know it's Python; it just receives authenticated webhooks.
- **Socket.io** provides the "coordination with no delay" the product requires: a
  customer's checkout, a shopkeeper's stock top-up, and a camera's intrusion event all
  broadcast to every connected dashboard/kiosk/storefront instantly, instead of polling.

## Data flow: an intrusion, end to end

1. `camera_stream.py` continuously refreshes a frame buffer per camera (real capture,
   or a synthetic frame if no hardware is configured).
2. Every `DETECT_EVERY_N_FRAMES` frames, `yolo_detector.py` runs YOLOv8 (or its
   OpenCV motion-blob fallback) filtered to the "person" class.
3. `intrusion_rules.py` checks whether a detection's bbox center falls inside the
   camera's restricted polygon, and whether the per-camera alert cooldown has elapsed.
4. `alert_dispatcher.py` saves a snapshot and POSTs to the backend's
   `/api/security/intrusion` webhook, authenticated with a shared secret (not a user JWT,
   since the caller is a service, not a person).
5. The backend writes an immutable ledger entry via `hederaService.recordEvent()`,
   raises a dashboard alert, calls `notificationService.notifyOwner()`, and emits
   `security:intrusion` over Socket.io.
6. Every connected frontend (dashboard, CCTV page, kiosk) shows the red intrusion
   banner within milliseconds of step 4 — no polling involved.

## Data flow: a customer purchase

1. Storefront (or kiosk) calls `POST /api/orders/checkout` with cart items + shipping.
2. The backend validates stock, decrements it, and calls `recordEvent({type:'sale', ...})`
   once per line item — each becomes its own ledger entry (pending → confirmed).
3. An `order` object aggregates those ledger entries with shipping/tracking info and is
   persisted per-user.
4. A ~1.8s timer flips the ledger entries to `confirmed` (simulating Hedera consensus
   latency) and emits `ledger:confirmed`.
5. A recurring timer advances `order.status` through
   `Placed → Ledger confirmed → Preparing → Shipped → Delivered`, emitting
   `orders:updated` at each hop so "My Orders" updates live without a refresh.

## Extending to production

- Swap `lowdb` (JSON file) for Postgres/MySQL — the `db.data.*` access pattern maps
  directly onto table queries; `config/db.js` is the only file that would need to change.
- Swap the templated RAG composer in `ragService.js` for a real vector store (pgvector,
  Pinecone, etc.) once the catalogue is large enough that keyword scoring stops being
  sufficient — the retrieval/generation seam is already split into two functions.
- Wire `notificationService.notifyOwner()` to a real email/SMS provider (commented
  examples for Nodemailer and Africa's Talking are included inline).
- Put the frontend behind a real production build (`vite build` + a static host or
  `vite preview`) instead of the dev server the sample Dockerfile runs.
