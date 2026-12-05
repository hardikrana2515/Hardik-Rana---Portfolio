import type {
  FlowEdgeDefinition,
  FlowNodeDefinition,
  FlowScenarioDefinition,
} from "./types";

const COMMIT = "38487c0ed1210a4083de070cb3987f364e58dc52";
const REPO = "hardikrana2515/LLM-Chatbot";

/**
 * Nuvora Flagship Journey: From Prompt to Intelligence
 * Balanced inside viewBox="0 0 900 420" with generous node sizing.
 */
const NUVORA_NODES: FlowNodeDefinition[] = [
  {
    id: "client",
    family: "laptop",
    label: "React + RTK Query",
    sublabel: "Prompt UI · Idempotency Header",
    x: 125,
    y: 205,
    roleDescription:
      "Displays an optimistic user message and pending reply while dispatching POST /api/messages/create/{id}/message with an Idempotency-Key header.",
    contextualNotes:
      "Idempotency keys help deduplicate identical retries, though not all possible retry conditions are guaranteed duplicate-free.",
  },
  {
    id: "fastapi",
    family: "api",
    label: "FastAPI Orchestrator",
    sublabel: "Auth · Context · Coordination",
    x: 410,
    y: 205,
    roleDescription:
      "Validates session claims and conversation ownership, coordinates Redis locks and token reservations, and dispatches synchronous Groq inference.",
    contextualNotes:
      "Source settings.py defaults enable_durable_reliability to False; production activation of durable leases is unverified.",
  },
  {
    id: "redis",
    family: "redis",
    label: "Redis Store",
    sublabel: "Locks · 50k/500k Quota",
    x: 575,
    y: 82,
    roleDescription:
      "Enforces per-user rate limits, 60-second conversation locks (SET NX PX), and atomic Lua token reservations (50,000 daily / 500,000 monthly).",
    contextualNotes:
      "Atomic Lua scripts reserve estimated tokens pre-flight and reconcile exact usage afterward.",
  },
  {
    id: "mongodb",
    family: "mongodb",
    label: "MongoDB",
    sublabel: "Turns · Rolling Summaries",
    x: 575,
    y: 328,
    roleDescription:
      "Stores completed conversation turns, rolling summaries (triggered above 5,000 history tokens), and pending assistant placeholders.",
    contextualNotes:
      "Durable request checkpoints and 90s recovery leases exist in code behind the disabled-by-default durable flag.",
  },
  {
    id: "groq",
    family: "ai",
    label: "Groq LLM API",
    sublabel: "Non-Streaming Completion",
    x: 775,
    y: 205,
    roleDescription:
      "Processes the 8,000-token context payload synchronously (timeout=30s, max_retries=0) and returns the full response with token usage.",
    contextualNotes:
      "Execution is strictly non-streaming; responses are returned in full once inference completes.",
  },
];

const NUVORA_EDGES: FlowEdgeDefinition[] = [
  {
    id: "e-client-api",
    fromId: "client",
    toId: "fastapi",
    kind: "request",
    pathD: "M 188 194 L 346 194",
    label: "POST /message",
  },
  {
    id: "e-api-client",
    fromId: "fastapi",
    toId: "client",
    kind: "response",
    pathD: "M 346 216 L 188 216",
    label: "201 Completed",
  },
  {
    id: "e-api-redis",
    fromId: "fastapi",
    toId: "redis",
    kind: "bidirectional",
    pathD: "M 410 140 L 410 98 Q 410 82 426 82 L 508 82",
    label: "Lock & Quota",
  },
  {
    id: "e-api-mongo",
    fromId: "fastapi",
    toId: "mongodb",
    kind: "bidirectional",
    pathD: "M 410 278 L 410 312 Q 410 328 426 328 L 508 328",
    label: "Context & Turns",
  },
  {
    id: "e-api-groq",
    fromId: "fastapi",
    toId: "groq",
    kind: "request",
    pathD: "M 474 195 L 712 195",
    label: "Sync Inference",
  },
  {
    id: "e-groq-api",
    fromId: "groq",
    toId: "fastapi",
    kind: "response",
    pathD: "M 712 215 L 474 215",
    label: "Reply + Usage",
  },
];

export const NUVORA_SCENARIOS: FlowScenarioDefinition[] = [
  {
    id: "nuvora-flagship",
    code: "NUVORA",
    projectId: "nuvora",
    tier: "primary",
    title: "From Prompt to Intelligence",
    subtitle:
      "How a single chat prompt moves from the browser through validation, locking, context assembly, token budgeting, and non-streaming AI generation.",
    nodes: NUVORA_NODES,
    edges: NUVORA_EDGES,
    steps: [
      {
        id: "n-s1",
        title: "Prompt Submitted",
        plainSummary:
          "Your browser displays the message immediately and sends it to FastAPI with an idempotency key to help deduplicate retries.",
        technicalDetail:
          "RTK Query appends an optimistic user + pending assistant pair and dispatches POST /api/messages/create/{id}/message with an Idempotency-Key header. Durable reliability defaults to False in settings.py.",
        originId: "client",
        destinationId: "fastapi",
        edgeId: "e-client-api",
        direction: "forward",
        stateBefore: "idle",
        stateAfter: "request_received",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Frontend/src/services/messageApi.js",
          fn: "sendMessage",
          lines: "190-235",
        },
        snapshot: {
          activeNodeIds: ["client", "fastapi"],
          processingNodeId: "fastapi",
          activeEdgeIds: ["e-client-api"],
          packetLabel: "POST /message",
          packetObjectKind: "request",
          statusBadge: "HTTP DISPATCH",
          syntheticPayload: {
            idempotencyKey: "msg_01J_synthetic",
            contentLength: 64,
            durableFlagDefault: false,
          },
        },
      },
      {
        id: "n-s2",
        title: "Session & Rate Verified",
        plainSummary:
          "FastAPI checks your login session, confirms you own this conversation, and verifies Redis rate limits before doing any work.",
        technicalDetail:
          "Validates active session claims, checks conversation ownership, and enforces per-user rate limits in Redis (returning 401, 404, or 429 on rejection).",
        originId: "fastapi",
        destinationId: "redis",
        edgeId: "e-api-redis",
        direction: "forward",
        stateBefore: "request_received",
        stateAfter: "authorized",
        errorBehavior: "401 unauthorized, 404 not found, or 429 rate limited",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/APIs/routes/messages.py",
          fn: "message",
          lines: "44-77",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "redis"],
          processingNodeId: "redis",
          activeEdgeIds: ["e-api-redis"],
          packetLabel: "RATE_CHECK",
          packetObjectKind: "request",
          statusBadge: "AUTH + RATE",
          syntheticPayload: {
            endpoint: "create_message",
            conversationOwned: true,
          },
        },
      },
      {
        id: "n-s3",
        title: "Conversation Lock Acquired",
        plainSummary:
          "Redis places a temporary 60-second lock on this conversation so two simultaneous tabs cannot scramble message order.",
        technicalDetail:
          "Acquires conv:lock:{id} via Redis SET NX PX 60000; concurrent requests receive 409 CONVERSATION_BUSY. Released in a finally block using an owner-checked Lua script.",
        originId: "fastapi",
        destinationId: "redis",
        edgeId: "e-api-redis",
        direction: "forward",
        stateBefore: "authorized",
        stateAfter: "locked",
        errorBehavior: "409 CONVERSATION_BUSY if lock already held",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/services/conversation_lock.py",
          fn: "acquire_conversation_lock",
          lines: "64-85",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "redis"],
          processingNodeId: "redis",
          activeEdgeIds: ["e-api-redis"],
          packetLabel: "LOCK 60s",
          packetObjectKind: "token",
          statusBadge: "LOCKED",
          syntheticPayload: {
            lockKey: "conv:lock:synthetic",
            ttlMs: 60000,
          },
        },
      },
      {
        id: "n-s4",
        title: "Context Window Assembled",
        plainSummary:
          "FastAPI loads recent messages and any saved summary from MongoDB, fitting them neatly inside an 8,000-token memory budget.",
        technicalDetail:
          "Queries non-deleted completed turns after summary_through_message_id (limit 50) and packs system prompt, summary, history, user prompt, 1,000 output reserve, and 200 safety margin within 8,000 tokens.",
        originId: "fastapi",
        destinationId: "mongodb",
        edgeId: "e-api-mongo",
        direction: "forward",
        stateBefore: "locked",
        stateAfter: "context_ready",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/services/token_manager.py",
          fn: "calculate_history_budget",
          lines: "72-120",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["e-api-mongo"],
          packetLabel: "8K CONTEXT",
          packetObjectKind: "context",
          statusBadge: "CONTEXT PACKED",
          syntheticPayload: {
            maxContextBudget: 8000,
            outputReserve: 1000,
            safetyMargin: 200,
            summaryTriggerTokens: 5000,
          },
        },
      },
      {
        id: "n-s5",
        title: "Token Capacity Reserved",
        plainSummary:
          "Before calling the AI, Redis reserves estimated tokens from your 50k daily and 500k monthly allowance so you cannot overspend.",
        technicalDetail:
          "Executes atomic RESERVE_TOKENS_SCRIPT in Redis against the 50,000 daily and 500,000 monthly ceilings, rejecting with 429/403 if insufficient capacity remains.",
        originId: "fastapi",
        destinationId: "redis",
        edgeId: "e-api-redis",
        direction: "forward",
        stateBefore: "context_ready",
        stateAfter: "quota_reserved",
        errorBehavior: "429/403 if daily 50k or monthly 500k quota exceeded",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/services/usage_quota.py",
          fn: "RESERVE_TOKENS_SCRIPT",
          lines: "45-80",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "redis"],
          processingNodeId: "redis",
          activeEdgeIds: ["e-api-redis"],
          packetLabel: "RESERVE 1,650",
          packetObjectKind: "token",
          statusBadge: "QUOTA RESERVED",
          syntheticPayload: {
            requestedTokens: 1650,
            dailyLimit: 50000,
            monthlyLimit: 500000,
          },
        },
      },
      {
        id: "n-s6",
        title: "Turn Checkpoints Saved",
        plainSummary:
          "MongoDB saves your message and creates a pending reply placeholder before contacting the external AI provider.",
        technicalDetail:
          "Persists the completed user turn and pending assistant turn in MongoDB; if the write fails, the pre-flight Redis token reservation is released.",
        originId: "fastapi",
        destinationId: "mongodb",
        edgeId: "e-api-mongo",
        direction: "forward",
        stateBefore: "quota_reserved",
        stateAfter: "turn_persisted",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/APIs/routes/messages.py",
          fn: "message",
          lines: "239-339",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["e-api-mongo"],
          packetLabel: "SAVE TURNS",
          packetObjectKind: "record",
          statusBadge: "PENDING REPLY",
          syntheticPayload: {
            userStatus: "completed",
            assistantStatus: "pending",
          },
        },
      },
      {
        id: "n-s7",
        title: "Non-Streaming AI Generation",
        plainSummary:
          "FastAPI sends the prepared conversation to Groq and waits synchronously for the complete answer (no streaming).",
        technicalDetail:
          "Calls Groq chat.completions.create with timeout=30s and max_retries=0. Responses are returned in full rather than streamed token-by-token.",
        originId: "fastapi",
        destinationId: "groq",
        edgeId: "e-api-groq",
        direction: "forward",
        stateBefore: "turn_persisted",
        stateAfter: "ai_completed",
        errorBehavior:
          "502/503/504 maps provider failure & handles quota release",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/services/llm.py",
          fn: "generate_response",
          lines: "22-56",
        },
        snapshot: {
          activeNodeIds: ["fastapi", "groq"],
          processingNodeId: "groq",
          activeEdgeIds: ["e-api-groq"],
          packetLabel: "GROQ SYNC",
          packetObjectKind: "ai-response",
          statusBadge: "INFERENCE",
          syntheticPayload: {
            streaming: false,
            timeoutSeconds: 30,
            maxRetries: 0,
          },
        },
      },
      {
        id: "n-s8",
        title: "Reconciled & Delivered",
        plainSummary:
          "FastAPI reconciles exact token usage in Redis, saves the final answer in MongoDB, releases the lock, and returns the reply.",
        technicalDetail:
          "RECONCILE_TOKENS_SCRIPT refunds unused reserved tokens (or adjusts actual usage), MongoDB finalizes the assistant turn, and HTTP 201 delivers the reply to RTK Query.",
        originId: "fastapi",
        destinationId: "client",
        edgeId: "e-api-client",
        direction: "forward",
        stateBefore: "ai_completed",
        stateAfter: "completed",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "Backend/APIs/routes/messages.py",
          fn: "message",
          lines: "472-505",
        },
        snapshot: {
          activeNodeIds: ["groq", "fastapi", "redis", "mongodb", "client"],
          processingNodeId: "client",
          activeEdgeIds: ["e-groq-api", "e-api-client"],
          packetLabel: "201 REPLY",
          packetObjectKind: "response",
          statusBadge: "COMPLETED",
          syntheticPayload: {
            reservedTokens: 1650,
            actualTokens: 940,
            refundedTokens: 710,
          },
        },
      },
    ],
  },
];
