# PRT-B.4 — Source-Verified Project Flow Specification & Evidence Matrix

**Date**: 2026-12-05  
**Scope**: Source architecture audit and simulation specification only (all flows local & illustrative; zero live mutations).

## Audited Repository Commits

| Project | Repository | Audited Commit SHA |
| :--- | :--- | :--- |
| **Nuvora** | `https://github.com/hardikrana2515/LLM-Chatbot` | `38487c0ed1210a4083de070cb3987f364e58dc52` |
| **Talkyy** | `https://github.com/hardikrana2515/Live-Chat-app` | `b01d17b302f3b12acbe8de87ee7b118e51edfc07` |
| **Wordloom** | `https://github.com/hardikrana2515/Noticia` | `5af4e85cd13b3cbc531b0633c620f1123a867e27` |

---

## 1. Nuvora (`LLM-Chatbot`) — Topology & Scenarios

### Verified Topology & Important Caveats
- **Frontend**: React + Redux Toolkit / RTK Query (`Frontend/src/services/messageApi.js`), sending `POST /api/messages/create/{conversationId}/message` with `Idempotency-Key` header and optimistic user/assistant message cache insertion (`onQueryStarted`).
- **Backend**: FastAPI (`Backend/APIs/routes/messages.py`), MongoDB (`conversations_db`, `messages_db`, `message_requests_db`, `provider_events_db`, `usage_reservations_db`), Redis (`redis_client`), and Groq Python SDK (`Backend/services/llm.py`).
- **Reliability Feature Flag**: `Settings.enable_durable_reliability: bool = False` (`Backend/config/settings.py:31`). Both legacy and durable (`_handle_durable_message_create`) paths exist in source; durable reliability is **disabled by default** and its production activation is **unverified**.
- **Groq Provider Mode**: **Non-streaming** (`client.chat.completions.create(...)`, `timeout=30`, `max_retries=0`, `Backend/services/llm.py:15-28`).
- **Separate Lifecycles** (`Backend/services/reliability_foundation.py:10-41`):
  - `RequestState`: `initiated` → `quota_reserved` → `turn_persisted` → `provider_in_flight` → (`provider_succeeded` in recovery) → `completed` | `failed`.
  - `ReservationStatus`: `pending_reserve` → `reserved` → `in_flight` → `reconciled` | `released` | `uncertain_hold` → `resolved_late`.
  - `ConversationStatus`: `active` | `deleting`.
  - Note: On normal durable success, `persist_and_finalize_provider_success` transitions `provider_in_flight` → `completed` directly; `provider_succeeded` is used as a recovery checkpoint when `provider_events_db` exists without finalized messages (`message_recovery.py:77-150`).

### Scenarios & Prioritization
- **Primary**:
  - **N-01 — AI Request Lifecycle**: Client RTK Query → FastAPI Auth/Ownership/Rate-Limit → Redis Lock & `RequestState` → Quota Reserve → MongoDB Persist → Groq Non-Streaming Call → Reconcile & Respond.
  - **N-02 — Token Reservation & Reconciliation**: `RESERVE_TOKENS_SCRIPT` (50k daily / 500k monthly Lua check) → `RECONCILE_TOKENS_SCRIPT` (actual tokens deducted, excess refunded) vs `release_tokens` on known error.
  - **N-03 — Context Management & Rolling Summarization**: `build_chat_context` (`MAX_CONTEXT_BUDGET = 8000`, `OUTPUT_RESERVE = 1000`, `SAFETY_MARGIN = 200`) + `SUMMARY_TRIGGER_TOKENS = 5000` (`update_conversation_summary`).
- **Optional Advanced**:
  - **N-04 — Conversation Concurrency**: `acquire_fenced_conversation` (`conv:lock:{id}` Redis `SET NX PX` 60s + monotonic MongoDB `fencing_token`, raising `409 CONVERSATION_BUSY` on contention).
  - **N-05 — Idempotency**: `Idempotency-Key` + `compute_payload_hash` replay (`200 Existing response returned`) vs `409` on payload mismatch or in-progress turn.
  - **N-06 — Provider Failure**: `APITimeoutError` (`504`), `RateLimitError` (`503`, reservation released), `APIConnectionError`/`APIStatusError` (`502`).
  - **N-07 — Crash Recovery**: `recover_abandoned_requests` scanning expired 90s leases (`provider_succeeded` → `_finalize_from_provider_event`, `uncertain_hold` → `resolved_late`).

---

## 2. Talkyy (`Live-Chat-app`) — Topology & Scenarios

### Verified Topology & Important Caveats
- **Dual Message Creation + Broadcast Path**: Messages are **created and persisted via authenticated HTTP `POST`** (`backend/controller/message.controller.js:10-157`), and then the client/server coordinates real-time delivery via **Socket.IO** (`new message` → `message received` in `backend/server.js:474-497`). Socket.IO is **not** the sole message creation path.
- **Exact Client-Side Crypto (`frontend/src/utils/encrypt.worker.js:21-46`)**: Web Worker offloads **CryptoJS AES-256** with random **16-byte IV** + **HMAC-SHA256** (`"<ivB64>.<opensslBody>.<hmacSha256>"`) using per-conversation raw keys; it is **not** WebCrypto AES-GCM. (Server-side TOTP 2FA secrets in `backend/utils/twoFactor.utils.js:18-49` use Node `crypto` `aes-256-gcm`.)
- **WebRTC ICE Config (`VideoCall.jsx:34-36`, `GroupCall.jsx:19-21`)**: Only Google public **STUN** servers (`stun.l.google.com:19302`, `stun1.l.google.com:19302`) are configured in source; **no TURN server** is configured, so strict symmetric NAT traversal is unverified.

### Scenarios & Prioritization
- **Primary**:
  - **T-01 — Message Delivery**: Compose → Web Worker Encrypt (`AES-256 + HMAC-SHA256`) → HTTP `POST` (`idempotencyKey`, membership/block check) → MongoDB `Message.create` → Socket.IO `new message` → Recipient `message received` + Worker Decrypt.
  - **T-02 — Group Communication**: Multi-member room (`join chat`), `new reaction` (`reaction updated`), `poll update`, `edit message`, `delete message`.
  - **T-03 — WebRTC Calling**: Socket.IO `callUser` / `answerCall` / `startGroupCall` signaling vs peer-to-peer WebRTC media (`STUN` ICE negotiation; no TURN).
  - **T-04 — Encryption & Key Handling**: `request group key` → `group key requested` ECDH distribution + Web Worker `rawEncrypt`/`rawDecrypt` HMAC verification.
- **Optional Advanced**:
  - **T-05 — Typing & Read Receipts**: Ephemeral `typing`/`stop typing` room events vs `messages read` (`readerId`).
  - **T-06 — Media Pipeline**: `multer` → `uploadToCloudinary` (fallback `/media/:filename`) → authorized `/media/:filename` membership gate (`server.js:101-160`).
  - **T-07 — Authentication & 2FA**: `otplib` TOTP verification + AES-256-GCM secret storage + `tokenVersion` Socket.IO handshake enforcement (`server.js:288-295`).

---

## 3. Wordloom (`Noticia`) — Topology & Scenarios

### Verified Topology & Important Caveats
- **Authentication Required for Notes**: `GET /notes`, `POST /create`, `PUT /updateNote/:id`, `DELETE /deletenote/:id` all enforce `Auth` JWT middleware (`backend/Routes/notes.routes.js:14-19`). There is **no anonymous reading endpoint** for notes.
- **Client-Side Display Pagination**: `getallNotes` returns all matching notes sorted `-createdAt` (`notes.controller.js:8-18`), and `Notes.jsx:28-119` slices `filteredNotes.slice(0, visibleCount)` with `PAGE_SIZE = 9`. This is **client-side display pagination**, not server-side cursor pagination.
- **Unverified / Absent Features**: No autosave, no moderation queue, no scheduled publishing.

### Scenarios & Prioritization
- **Primary**:
  - **W-01 — Article Publishing**: Author Form → `Auth` JWT Middleware → `multer` temp file → `uploadOnCloudinary` (`fs.unlinkSync` cleanup) → Manual validation (`notes.controller.js:34-47`) → MongoDB `Note.create` → `201` populated response.
  - **W-02 — Discovery & Reading**: `Auth` → `GET /notes` (`filter=my` or all) → Client-side search/tag filter + `PAGE_SIZE = 9` (`visibleCount`) slice → Article reader view.
  - **W-03 — Author Authorization**: `PUT /updateNote/:id` / `DELETE /deletenote/:id` → `noteAuthorId === req.user._id` check (`403` on mismatch).
- **Optional Advanced**:
  - **W-04 — Media Replacement**: `updateNote` uploads new Cloudinary image and fires `deleteFromCloudinary(note.image)` on old asset (or `removeImage === "true"`).
  - **W-05 — Article Deletion**: Ownership check → `deleteFromCloudinary` → `Note.findByIdAndDelete`.
  - **W-06 — Account Lifecycle**: JWT cookie/Bearer session verification (`Authuser.js:6-32`) + user profile management.

---

## 4. Source Evidence Matrix

| Project | Scenario | Stage | Explanation | Origin → Destination | Request / Event | Payload Fields | State Before → After | Branch / Error | File Path | Function / Line Range | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Nuvora | N-01 | `N01-S1` | RTK Query dispatches message with `Idempotency-Key` and optimistic cache entry | React UI → FastAPI | `POST /api/messages/create/{id}/message` | `content`, `Idempotency-Key` | `idle` → `optimistic_pending` | Rollback optimistic pair on error | `Frontend/src/services/messageApi.js` | `sendMessage` (`L190-235`) | Verified (`38487c0e`) |
| Nuvora | N-01/N-04 | `N01-S2` | Validates session, checks rate limit, acquires Redis `NX PX` lock + fencing token | FastAPI → Redis / Mongo | `acquire_fenced_conversation` | `con_id`, `user_id` | `unlocked` → `fenced_lease` | `404` missing conv; `409 CONVERSATION_BUSY` | `Backend/services/conversation_lock.py` | `acquire_conversation_lock` (`L64-120`) | Verified (`38487c0e`) |
| Nuvora | N-02 | `N02-S1` | Atomic Lua quota check & reservation against 50k daily / 500k monthly | FastAPI → Redis | `RESERVE_TOKENS_SCRIPT` | `requested_tokens`, `daily_key` | `NONE` → `RESERVED` | `429`/quota exceeded if limit hit | `Backend/services/usage_quota.py` | `RESERVE_TOKENS_SCRIPT` (`L10-80`) | Verified (`38487c0e`) |
| Nuvora | N-03 | `N03-S1` | Builds 8,000-token context with system prompt, summary, and recent turns | FastAPI → Context Builder | `build_chat_context` | `summary`, `history`, `content` | `raw_history` → `budgeted_context` | `ValueError` if prompt > budget | `Backend/services/token_manager.py` | `build_chat_context` (`L72-120`) | Verified (`38487c0e`) |
| Nuvora | N-01/N-06 | `N01-S4` | Non-streaming Groq chat completion (`timeout=30`, `max_retries=0`) | FastAPI → Groq API | `chat.completions.create` | `model`, `messages`, `max_completion_tokens` | `PROVIDER_IN_FLIGHT` → `COMPLETED` | `504` timeout, `503` rate limit, `502` status/conn | `Backend/services/llm.py` & `messages.py` | `generate_response` (`L22-56`), `L394-447` | Verified (`38487c0e`) |
| Nuvora | N-02/N-07 | `N02-S2` | Reconciles actual Groq tokens in Redis or recovers abandoned 90s leases | FastAPI → Redis / Mongo | `RECONCILE_TOKENS_SCRIPT` / `_finalize_from_provider_event` | `actual_tokens`, `event_id` | `RESERVED` / `provider_succeeded` → `RECONCILED` / `COMPLETED` | `release_tokens` on failure; `resolved_late` on uncertain hold | `Backend/services/usage_quota.py` & `message_recovery.py` | `L83-120`, `L77-150` | Verified (`38487c0e`) |
| Talkyy | T-04/T-01 | `T01-S1` | Web Worker encrypts message with AES-256 + 16B random IV + HMAC-SHA256 | React UI → Crypto Worker | `postMessage({ op: 'encrypt' })` | `payload`, `key` (`raw`) | `plaintext` → `iv.cipher.mac` | Rejects legacy static key encryption | `frontend/src/utils/encrypt.worker.js` | `rawEncrypt` (`L21-27`, `L48-69`) | Verified (`b01d17b3`) |
| Talkyy | T-01/T-06 | `T01-S2` | Authenticated HTTP POST checks membership/blocks, uploads media, persists Mongo doc | Client → Express REST | `POST /api/message` | `chatId`, `message`, `idempotencyKey` | `encrypted` → `persisted` | `403` non-member/blocked; idempotent `200` | `backend/controller/message.controller.js` | `sendMessage` (`L10-157`) | Verified (`b01d17b3`) |
| Talkyy | T-01/T-02 | `T01-S3` | Authenticated Socket.IO verifies `uid` & room membership, emits `message received` | Client ↔ Socket.IO | `new message` → `message received` | `chatId`, `Sender`, `msg` | `persisted` → `delivered` | Spoofed sender or non-member dropped; 40/sec limit | `backend/server.js` | `io.on("connection")` (`L282-331`, `L474-497`) | Verified (`b01d17b3`) |
| Talkyy | T-03 | `T03-S1` | Socket.IO relays `callUser`/`answerCall`/`startGroupCall`; WebRTC uses Google STUN | Peer A ↔ Socket.IO ↔ Peer B | `callUser` / `answerCall` | `signalData`, `callType`, `chatId` | `idle` → `negotiating` → `connected` | Blocked users rejected; no TURN configured | `backend/server.js` & `GroupCall.jsx` | `L500-619`, `GroupCall.jsx:19-21` | Verified (`b01d17b3`) |
| Talkyy | T-07 | `T07-S1` | TOTP 2FA secret encrypted via AES-256-GCM; `tokenVersion` checked on socket auth | Express / Socket.IO → Mongo | `verifySync` / `jwt.verify` | `token`, `tokenVersion` | `unverified` → `authenticated` | `401` on `tokenVersion` mismatch | `backend/utils/twoFactor.utils.js` & `server.js` | `encryptSecret` (`L18-49`), `L288-295` | Verified (`b01d17b3`) |
| Wordloom | W-01 | `W01-S1` | `Auth` verifies JWT; `multer` buffers upload; `uploadOnCloudinary` uploads & unlinks temp | React → Express → Cloudinary | `POST /create` | `title`, `discription`, `tag`, `image` | `draft` → `media_uploaded` | `401` unauth; `400` empty fields; `500` upload fail | `backend/Routes/notes.routes.js` & `cloudinary.js` | `L15`, `createNote` (`L20-65`), `L19-46` | Verified (`5af4e85c`) |
| Wordloom | W-02 | `W02-S1` | Authenticated `GET /notes` returns sorted list; `Notes.jsx` slices `PAGE_SIZE = 9` | Express → Mongo → React | `GET /notes?filter=...` | `filter`, `visibleCount` | `loaded` → `paginated_view` | Client-side search/tag filter; no anon route | `backend/Controller/notes.controller.js` & `Notes.jsx` | `getallNotes` (`L8-18`), `L28-119` | Verified (`5af4e85c`) |
| Wordloom | W-03/W-04/W-05 | `W03-S1` | Verifies `noteAuthorId === req.user._id`; replaces/deletes Cloudinary asset & Mongo doc | Author → Express → Mongo/Cloudinary | `PUT /updateNote/:id` / `DELETE /deletenote/:id` | `id`, `removeImage` | `owned` → `updated` / `deleted` | `403` unauthorized; `404` missing note | `backend/Controller/notes.controller.js` | `updateNote` (`L67-123`), `deleteNote` (`L125-157`) | Verified (`5af4e85c`) |

---

## 5. Proposed Diagram Layouts & Storyboards

- **Nuvora (`viewBox="0 0 960 520"`)**: Left isometric Client (`React / RTK Query`) → Center-left `FastAPI` orchestrator branching upward to `Redis (Lock + Quota)` and downward to `MongoDB (Turns + Requests)`, with right-hand conduit to `Groq LLM`.
  - *Storyboard*: User submits prompt → Lock & Quota pill turns Brass → Turn persisted → Brass packet travels to Groq & returns reconciled → Quota meter updates (`50k` daily ledger).
- **Talkyy (`viewBox="0 0 960 520"`)**: Left `Peer A + Crypto Worker` → Top branch `Express HTTP POST + MongoDB/Cloudinary` + Center `Socket.IO Signaling` → Right `Peer B + WebRTC STUN`.
  - *Storyboard*: Plaintext enters Crypto Worker (`iv.cipher.mac`) → HTTP POST persists → Socket.IO fans out `message received` → Peer B decrypts; toggle to Calling shows `callUser`/`answerCall` signaling separate from peer STUN media arc.
- **Wordloom (`viewBox="0 0 960 520"`)**: Left `Author / Reader (Notes.jsx)` → Center `Express + Auth JWT` → Right-top `Multer Temp → Cloudinary` & Right-bottom `MongoDB`.
  - *Storyboard*: JWT validated → Temp file uploaded to Cloudinary & unlinked → `Note.create` persisted → `Notes.jsx` renders `PAGE_SIZE = 9` client slice; Author Update/Delete branch highlights `403` guard.

---

## 6. Unverified Claims & Implementation Limitations
- **Nuvora**: `enable_durable_reliability` defaults to `False` in source (`settings.py:31`); production activation is unverified. Streaming is not implemented (`llm.py:24`).
- **Talkyy**: Client encryption is CryptoJS AES-256 + HMAC-SHA256, not AES-GCM. Only public STUN servers are configured (`GroupCall.jsx:19-21`); no TURN relay is verified.
- **Wordloom**: All notes endpoints require JWT `Auth`; pagination is strictly client-side (`PAGE_SIZE = 9`). No autosave, moderation, or background queues exist.
