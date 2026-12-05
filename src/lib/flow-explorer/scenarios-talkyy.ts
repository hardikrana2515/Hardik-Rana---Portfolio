import type {
  FlowEdgeDefinition,
  FlowNodeDefinition,
  FlowScenarioDefinition,
} from "./types";

const COMMIT = "b01d17b302f3b12acbe8de87ee7b118e51edfc07";
const REPO = "hardikrana2515/Live-Chat-app";

/**
 * Talkyy Flagship Journey: From Message to Connection
 * Balanced inside viewBox="0 0 900 420" with zero crossing labels.
 */
const TALKYY_NODES: FlowNodeDefinition[] = [
  {
    id: "sender",
    family: "laptop",
    label: "Sender Client",
    sublabel: "React + Socket.IO",
    x: 120,
    y: 175,
    roleDescription:
      "Composes plaintext messages, hands them off to the background Web Worker for encryption, and sends authenticated HTTP POST requests.",
    contextualNotes:
      "Also handles group chat rooms, Cloudinary/local media attachments, and STUN-assisted WebRTC calls (with no TURN relay).",
  },
  {
    id: "crypto",
    family: "crypto",
    label: "Crypto Web Worker",
    sublabel: "AES-256 + HMAC-SHA256",
    x: 445,
    y: 332,
    roleDescription:
      "Off-thread encrypt.worker.js running CryptoJS AES-256 with a random 16-byte IV and HMAC-SHA256 integrity verification on both sender and recipient.",
    contextualNotes:
      "Messages use CryptoJS AES-256 + HMAC-SHA256 (not AES-GCM, which is used separately for server TOTP 2FA secrets).",
  },
  {
    id: "express",
    family: "api",
    label: "Express + Socket.IO",
    sublabel: "REST Auth & Room Fan-Out",
    x: 445,
    y: 150,
    roleDescription:
      "Validates JWT & tokenVersion, checks chat membership and block lists, persists messages via REST, and broadcasts Socket.IO events.",
    contextualNotes:
      "HTTP persistence and Socket.IO distribution are separate steps; socket emission does not guarantee recipient receipt.",
  },
  {
    id: "mongodb",
    family: "mongodb",
    label: "MongoDB",
    sublabel: "Ciphertext & Rooms",
    x: 650,
    y: 80,
    roleDescription:
      "Stores encrypted message envelopes, chat room memberships, polls, and AES-256-GCM encrypted TOTP 2FA secrets.",
  },
  {
    id: "recipient",
    family: "smartphone",
    label: "Recipient Peer",
    sublabel: "Verify · Decrypt · Read",
    x: 780,
    y: 175,
    roleDescription:
      "Receives Socket.IO room broadcasts, verifies HMAC integrity and decrypts via its Web Worker, displays the message, and emits read acknowledgements.",
    contextualNotes:
      "Group key exchange uses ECDH over Socket.IO; direct voice/video calls use Google public STUN (not a media relay).",
  },
];

const TALKYY_EDGES: FlowEdgeDefinition[] = [
  {
    id: "t-sender-crypto",
    fromId: "sender",
    toId: "crypto",
    kind: "bidirectional",
    pathD: "M 162 234 Q 250 332 385 332",
    label: "Encrypt Payload",
  },
  {
    id: "t-sender-express",
    fromId: "sender",
    toId: "express",
    kind: "request",
    pathD: "M 182 170 L 382 152",
    label: "HTTP POST",
  },
  {
    id: "t-express-mongo",
    fromId: "express",
    toId: "mongodb",
    kind: "bidirectional",
    pathD: "M 498 128 L 592 92",
    label: "Message.create",
  },
  {
    id: "t-express-recipient",
    fromId: "express",
    toId: "recipient",
    kind: "response",
    pathD: "M 508 145 L 722 168",
    label: "Socket.IO Broadcast",
  },
  {
    id: "t-recipient-express",
    fromId: "recipient",
    toId: "express",
    kind: "request",
    pathD: "M 722 186 L 508 164",
    label: "messages read",
  },
  {
    id: "t-recipient-crypto",
    fromId: "recipient",
    toId: "crypto",
    kind: "bidirectional",
    pathD: "M 738 234 Q 645 332 505 332",
    label: "HMAC + Decrypt",
  },
];

export const TALKYY_SCENARIOS: FlowScenarioDefinition[] = [
  {
    id: "talkyy-flagship",
    code: "TALKYY",
    projectId: "talkyy",
    tier: "primary",
    title: "From Message to Connection",
    subtitle:
      "How an encrypted message is prepared off-thread, persisted over HTTP, broadcast over Socket.IO, verified on arrival, and acknowledged.",
    nodes: TALKYY_NODES,
    edges: TALKYY_EDGES,
    steps: [
      {
        id: "t-s1",
        title: "Message Composed",
        plainSummary:
          "You type a message in the React chat interface, which hands the plaintext to a background Web Worker so the screen stays responsive.",
        technicalDetail:
          "React message composer dispatches the plaintext message and room key to encrypt.worker.js off the main UI thread.",
        originId: "sender",
        destinationId: "crypto",
        edgeId: "t-sender-crypto",
        direction: "forward",
        stateBefore: "composed",
        stateAfter: "worker_queued",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "frontend/src/utils/encrypt.worker.js",
          fn: "rawEncrypt",
          lines: "21-27",
        },
        snapshot: {
          activeNodeIds: ["sender", "crypto"],
          processingNodeId: "crypto",
          activeEdgeIds: ["t-sender-crypto"],
          packetLabel: "PLAINTEXT",
          packetObjectKind: "message",
          statusBadge: "COMPOSED",
          syntheticPayload: {
            offThread: true,
            roomType: "chat",
          },
        },
      },
      {
        id: "t-s2",
        title: "Client-Side Encryption",
        plainSummary:
          "The Web Worker locks your message with AES-256 and attaches an HMAC-SHA256 tamper-detection signature before it ever hits the network.",
        technicalDetail:
          "CryptoJS encrypts with AES-256 and a random 16-byte IV, then appends HmacSHA256(ivB64 + '.' + body) as <ivB64>.<cipher>.<hmacSha256>.",
        originId: "crypto",
        destinationId: "sender",
        edgeId: "t-sender-crypto",
        direction: "reverse",
        stateBefore: "worker_queued",
        stateAfter: "encrypted_envelope",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "frontend/src/utils/encrypt.worker.js",
          fn: "rawEncrypt",
          lines: "21-27",
        },
        snapshot: {
          activeNodeIds: ["crypto", "sender"],
          processingNodeId: "sender",
          activeEdgeIds: ["t-sender-crypto"],
          packetLabel: "AES-256 + HMAC",
          packetObjectKind: "encrypted",
          statusBadge: "ENCRYPTED",
          syntheticPayload: {
            cipher: "CryptoJS AES-256",
            mac: "HMAC-SHA256",
            ivBytes: 16,
          },
        },
      },
      {
        id: "t-s3",
        title: "Authenticated HTTP Submission",
        plainSummary:
          "Your browser sends the encrypted envelope to the Express server via an authenticated HTTP POST request.",
        technicalDetail:
          "Submits encrypted content over HTTP POST with JWT credentials and an idempotencyKey before any Socket.IO broadcast occurs.",
        originId: "sender",
        destinationId: "express",
        edgeId: "t-sender-express",
        direction: "forward",
        stateBefore: "encrypted_envelope",
        stateAfter: "http_received",
        errorBehavior: "401/403 if JWT invalid, non-member, or blocked",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/controller/message.controller.js",
          fn: "sendMessage",
          lines: "10-120",
        },
        snapshot: {
          activeNodeIds: ["sender", "express"],
          processingNodeId: "express",
          activeEdgeIds: ["t-sender-express"],
          packetLabel: "HTTP POST",
          packetObjectKind: "request",
          statusBadge: "HTTP AUTH",
          syntheticPayload: {
            transport: "HTTP POST",
            idempotencyChecked: true,
          },
        },
      },
      {
        id: "t-s4",
        title: "Authorization & Database Write",
        plainSummary:
          "Express confirms you belong to the room and aren't blocked, then saves the encrypted message permanently in MongoDB.",
        technicalDetail:
          "Controller verifies membership and block state, then runs Message.create to persist the ciphertext envelope and update ChatRoom.lastMessage.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "t-express-mongo",
        direction: "forward",
        stateBefore: "http_received",
        stateAfter: "persisted",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/controller/message.controller.js",
          fn: "sendMessage",
          lines: "127-157",
        },
        snapshot: {
          activeNodeIds: ["express", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["t-express-mongo"],
          packetLabel: "SAVE CIPHER",
          packetObjectKind: "record",
          statusBadge: "PERSISTED",
          syntheticPayload: {
            storedCiphertext: true,
            updatedLastMessage: true,
          },
        },
      },
      {
        id: "t-s5",
        title: "Socket.IO Event Distribution",
        plainSummary:
          "Now that the message is safely saved, Socket.IO broadcasts the encrypted event to active members in that chat room.",
        technicalDetail:
          "Server handles 'new message' and emits 'message received' to verified room members. Emission distributes the signal but does not guarantee client receipt.",
        originId: "express",
        destinationId: "recipient",
        edgeId: "t-express-recipient",
        direction: "forward",
        stateBefore: "persisted",
        stateAfter: "broadcast_sent",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/server.js",
          fn: "new message",
          lines: "474-497",
        },
        snapshot: {
          activeNodeIds: ["express", "recipient"],
          processingNodeId: "recipient",
          activeEdgeIds: ["t-express-recipient"],
          packetLabel: "message received",
          packetObjectKind: "signal",
          statusBadge: "SOCKET FAN-OUT",
          syntheticPayload: {
            event: "message received",
            guaranteesReceipt: false,
          },
        },
      },
      {
        id: "t-s6",
        title: "Integrity Check & Decryption",
        plainSummary:
          "The recipient's Web Worker checks the HMAC signature first—confirming zero tampering—and then decrypts the message with AES-256.",
        technicalDetail:
          "rawDecrypt verifies HmacSHA256(ivB64 + '.' + body) before calling CryptoJS AES-256 decrypt; any MAC mismatch safely returns null.",
        originId: "recipient",
        destinationId: "crypto",
        edgeId: "t-recipient-crypto",
        direction: "forward",
        stateBefore: "broadcast_sent",
        stateAfter: "decrypted",
        errorBehavior: "Returns null on HMAC mismatch",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "frontend/src/utils/encrypt.worker.js",
          fn: "rawDecrypt",
          lines: "29-46",
        },
        snapshot: {
          activeNodeIds: ["recipient", "crypto"],
          processingNodeId: "crypto",
          activeEdgeIds: ["t-recipient-crypto"],
          packetLabel: "VERIFY + DECRYPT",
          packetObjectKind: "encrypted",
          statusBadge: "MAC VERIFIED",
          syntheticPayload: {
            hmacValid: true,
            cipher: "CryptoJS AES-256",
          },
        },
      },
      {
        id: "t-s7",
        title: "Message Appears in Chat",
        plainSummary:
          "The verified, decrypted text renders cleanly inside the recipient's chat window.",
        technicalDetail:
          "Worker returns plaintext to the recipient React client state, updating the active thread UI without blocking main-thread scrolling.",
        originId: "crypto",
        destinationId: "recipient",
        edgeId: "t-recipient-crypto",
        direction: "reverse",
        stateBefore: "decrypted",
        stateAfter: "displayed",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "frontend/src/utils/encrypt.worker.js",
          fn: "rawDecrypt",
          lines: "29-46",
        },
        snapshot: {
          activeNodeIds: ["crypto", "recipient"],
          processingNodeId: "recipient",
          activeEdgeIds: ["t-recipient-crypto"],
          packetLabel: "RENDERED",
          packetObjectKind: "message",
          statusBadge: "DISPLAYED",
          syntheticPayload: {
            renderedInUi: true,
          },
        },
      },
      {
        id: "t-s8",
        title: "Read Acknowledgement Returned",
        plainSummary:
          "When the recipient views the thread, their app sends a read receipt back through Socket.IO so the sender sees it was read.",
        technicalDetail:
          "Recipient emits 'messages read' over Socket.IO; server broadcasts readerId to authorized room participants to update read state.",
        originId: "recipient",
        destinationId: "express",
        edgeId: "t-recipient-express",
        direction: "forward",
        stateBefore: "displayed",
        stateAfter: "read_acknowledged",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/server.js",
          fn: "messages read",
          lines: "452-458",
        },
        snapshot: {
          activeNodeIds: ["recipient", "express", "sender"],
          processingNodeId: "express",
          activeEdgeIds: ["t-recipient-express"],
          packetLabel: "messages read",
          packetObjectKind: "ack",
          statusBadge: "READ SYNCED",
          syntheticPayload: {
            event: "messages read",
            readerSynced: true,
          },
        },
      },
    ],
  },
];
