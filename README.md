# Angaza Books

An AI-assisted bookshop management platform: an immutable Hedera Hashgraph
ledger for every stock and sales record, a Python/OpenCV/YOLOv8 computer-vision
service watching restricted areas over CCTV, a Viator-style signup/login,
and an AbeBooks-style multi-seller marketplace with a retrieval-augmented
AI assistant for customers.

*"Angaza" is Swahili for "to illuminate" — the whole platform is about
shedding light on stock, sales, and security.*

## What's inside

```
angaza-books/
├── backend/        Node.js/Express API — auth, marketplace, orders, Hedera ledger, websockets
├── cv-service/      Python/FastAPI — YOLOv8 person detection, intrusion rules, alert dispatch
├── frontend/        React (Vite) — Viator-style auth, AbeBooks-style storefront, back-office dashboard
├── docker-compose.yml
└── docs/ARCHITECTURE.md
```

## Feature checklist

- [x] Hedera Consensus Service (HCS)-backed immutable ledger for stock, sales, and security events
- [x] Simulated-ledger fallback so the whole app runs with zero cloud credentials
- [x] Python computer-vision service: YOLOv8 person detection with an OpenCV motion-blob fallback
- [x] Restricted-zone intrusion rules (polygon geometry) with alert cooldown
- [x] Real-time, no-delay coordination via Socket.io (ledger, alerts, orders, intrusions push instantly)
- [x] Viator-style split-screen signup/login with role selection (shopper vs shop team) and social buttons
- [x] AbeBooks-style marketplace: multi-seller listings, condition/binding/edition/signed-copy grading,
      advanced search, seller storefronts, per-seller shipping
- [x] Customer want list (wishlist), order history with a live fulfillment tracker
- [x] Multi-step checkout (basket → shipping → delivery method → review)
- [x] In-store touchscreen kiosk (instant pickup, no shipping)
- [x] Server-side RAG AI assistant grounded in the live catalogue (optional real LLM via `OPENAI_API_KEY`)
- [x] Owner notification hook (intrusion + low stock) — logs by default, pluggable to email/SMS

## Quick start (local dev, no Docker)

You'll need Node.js 20+, Python 3.11+, and three terminals.

**1. Backend**
```bash
cd backend
cp .env.example .env
npm install
npm run dev            # http://localhost:4000
```
A seeded owner account exists: `owner@angaza.shop` / `password123`.

**2. Computer-vision service**
```bash
cd cv-service
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt   # skip `ultralytics` if you don't have a matching torch build —
                                   # the service falls back to a motion-blob detector automatically
uvicorn main:app --reload --port 8001
```
No camera hardware? Leave `CAM_0X_SOURCE` unset in `config.py`/env — each camera then generates a
synthetic moving-frame feed, so the full detect → restricted-zone → alert → ledger pipeline still runs.

**3. Frontend**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev             # http://localhost:5173
```

## Quick start (Docker Compose)

```bash
docker compose up --build
```

## Enabling real Hedera testnet writes

By default `HEDERA_ENABLED=false` and the ledger uses a local, cryptographically
chained hash-chain (each entry's hash includes the previous entry's hash) — so
everything works out of the box. To write to real Hedera testnet:

1. Create a testnet account at https://portal.hedera.com
2. In `backend/.env`, set `HEDERA_ENABLED=true`, `HEDERA_OPERATOR_ID`, `HEDERA_OPERATOR_KEY`
3. Leave `HEDERA_TOPIC_ID` blank on first run — the server creates an HCS topic and logs
   its id; paste that id back into `.env` so subsequent runs reuse the same topic.

## Enabling real YOLO object detection

`cv-service/detector/yolo_detector.py` uses Ultralytics YOLOv8. Install `ultralytics`
(and a `torch` build matching your hardware) and it's used automatically; weights
auto-download to `cv-service/models/`. Point real cameras by setting `CAM_01_SOURCE`
etc. to an RTSP URL or webcam index.

## Tests

```bash
cd backend && npm test
cd cv-service && pytest
```
# Angaza-Books
