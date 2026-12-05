import type {
  FlowEdgeDefinition,
  FlowNodeDefinition,
  FlowScenarioDefinition,
} from "./types";

const COMMIT = "5af4e85cd13b3cbc531b0633c620f1123a867e27";
const REPO = "hardikrana2515/Noticia";

const WORDLOOM_NODES: FlowNodeDefinition[] = [
  {
    id: "author",
    family: "laptop",
    label: "Author / Reader",
    sublabel: "Notes.jsx · PAGE_SIZE = 9",
    x: 135,
    y: 220,
    roleDescription:
      "React publication client handling article composition, search/tag filtering, and client-side visibleCount pagination.",
  },
  {
    id: "express",
    family: "api",
    label: "Express + JWT Auth",
    sublabel: "Authuser · Multer · CRUD",
    x: 445,
    y: 220,
    roleDescription:
      "Enforces JWT Auth middleware on all /notes routes, manual field validation, and author ownership checks.",
  },
  {
    id: "cloudinary",
    family: "media",
    label: "Cloudinary Media",
    sublabel: "Upload + Temp Cleanup",
    x: 765,
    y: 110,
    roleDescription:
      "Uploads optional cover images to wordloom/blogs and unlinks temporary multer files deterministically.",
  },
  {
    id: "mongodb",
    family: "mongodb",
    label: "MongoDB",
    sublabel: "Notes & User Models",
    x: 765,
    y: 365,
    roleDescription:
      "Stores published articles, author references, and Cloudinary secure_url metadata.",
  },
  {
    id: "document",
    family: "document",
    label: "Publication View",
    sublabel: "Filtered Reader Feed",
    x: 295,
    y: 400,
    roleDescription:
      "Client-side sliced publication feed (visibleCount += 9) with instant search and tag filtering.",
  },
];

const WORDLOOM_EDGES: FlowEdgeDefinition[] = [
  {
    id: "w-author-api",
    fromId: "author",
    toId: "express",
    kind: "request",
    pathD: "M 189 211 L 391 211",
    label: "JWT + Request",
  },
  {
    id: "w-api-author",
    fromId: "express",
    toId: "author",
    kind: "response",
    pathD: "M 391 229 L 189 229",
    label: "200 / 201 / 403",
  },
  {
    id: "w-api-cloud",
    fromId: "express",
    toId: "cloudinary",
    kind: "conditional",
    pathD: "M 445 166 L 445 125 Q 445 110 460 110 L 712 110",
    label: "uploadOnCloudinary",
  },
  {
    id: "w-api-mongo",
    fromId: "express",
    toId: "mongodb",
    kind: "bidirectional",
    pathD: "M 445 298 L 445 350 Q 445 365 460 365 L 712 365",
    label: "Note CRUD",
  },
  {
    id: "w-author-doc",
    fromId: "author",
    toId: "document",
    kind: "response",
    pathD: "M 170 296 Q 186 384 244 398",
    label: "visibleCount = 9",
  },
];

export const WORDLOOM_SCENARIOS: FlowScenarioDefinition[] = [
  {
    id: "wordloom-w01",
    code: "W-01",
    projectId: "wordloom",
    tier: "primary",
    title: "Article Publishing Flow",
    subtitle:
      "Authenticated submission through multer temp upload, Cloudinary cleanup, validation, and MongoDB persistence.",
    caveatBadge:
      "All notes routes require JWT Auth; no autosave, moderation, or background queues exist.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w01-s1",
        title: "JWT Authentication & Multer Parse",
        plainSummary:
          "When you submit an article, Express verifies your JWT login token and parses any uploaded cover image.",
        summary:
          "POST /create verifies JWT via Auth middleware and parses optional cover image with multer.",
        originId: "author",
        destinationId: "express",
        edgeId: "w-author-api",
        direction: "forward",
        stateBefore: "draft",
        stateAfter: "authenticated",
        errorBehavior: "401 Unauthorized if JWT missing or invalid",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Routes/notes.routes.js",
          fn: "noteRouter.post('/create')",
          lines: "15",
        },
        snapshot: {
          activeNodeIds: ["author", "express"],
          processingNodeId: "express",
          activeEdgeIds: ["w-author-api"],
          packetLabel: "POST /create",
          packetKind: "doc",
          statusBadge: "JWT VERIFIED",
          syntheticPayload: { hasImage: true, authVerified: true },
        },
      },
      {
        id: "w01-s2",
        title: "Cloudinary Upload & Temp Cleanup",
        plainSummary:
          "If a cover image was attached, Express uploads it to Cloudinary and immediately deletes the temporary file from the server.",
        summary:
          "If req.file is present, uploadOnCloudinary uploads to wordloom/blogs and unlinks the temporary local file.",
        originId: "express",
        destinationId: "cloudinary",
        edgeId: "w-api-cloud",
        direction: "forward",
        branchCondition:
          "Optional req.file present (skipped for text-only notes)",
        stateBefore: "authenticated",
        stateAfter: "media_uploaded",
        errorBehavior: "500 on Cloudinary failure; temp file still unlinked",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Utils/cloudinary.js",
          fn: "uploadOnCloudinary",
          lines: "19-46",
        },
        snapshot: {
          activeNodeIds: ["express", "cloudinary"],
          processingNodeId: "cloudinary",
          activeEdgeIds: ["w-api-cloud"],
          packetLabel: "CLOUDINARY + UNLINK",
          packetKind: "media",
          statusBadge: "TEMP CLEANED",
          syntheticPayload: { folder: "wordloom/blogs", tempDeleted: true },
        },
      },
      {
        id: "w01-s3",
        title: "Manual Validation & MongoDB Persist",
        plainSummary:
          "Express checks that the title and content are valid, saves the article to MongoDB, and returns the published post.",
        summary:
          "Validates title/discription rules, executes Note.create, and returns populated 201 article response.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "media_uploaded",
        stateAfter: "published_201",
        errorBehavior: "400 if empty fields without image",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "createNote",
          lines: "34-65",
        },
        snapshot: {
          activeNodeIds: ["express", "mongodb", "author"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["w-api-mongo", "w-api-author"],
          packetLabel: "201 CREATED",
          packetKind: "db",
          statusBadge: "PUBLISHED",
          syntheticPayload: { status: 201, tag: "Engineering" },
        },
      },
    ],
  },
  {
    id: "wordloom-w02",
    code: "W-02",
    projectId: "wordloom",
    tier: "primary",
    title: "Discovery & Client-Side Pagination",
    subtitle:
      "Authenticated GET /notes collection sliced client-side via visibleCount and PAGE_SIZE = 9.",
    caveatBadge:
      "Pagination is client-side display slicing (PAGE_SIZE = 9), not server cursor pagination.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w02-s1",
        title: "Authenticated Notes Query",
        plainSummary:
          "The browser requests the article feed from Express, which verifies your login and loads sorted posts from MongoDB.",
        summary:
          "GET /notes verifies JWT Auth and fetches sorted community or personal ('filter=my') notes from MongoDB.",
        originId: "author",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "loading",
        stateAfter: "collection_loaded",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "getallNotes",
          lines: "8-18",
        },
        snapshot: {
          activeNodeIds: ["author", "express", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["w-author-api", "w-api-mongo"],
          packetLabel: "GET /notes",
          packetKind: "db",
          statusBadge: "ALL NOTES FETCHED",
          syntheticPayload: { filter: "community", sort: "-createdAt" },
        },
      },
      {
        id: "w02-s2",
        title: "Client Filter & PAGE_SIZE = 9 Slice",
        plainSummary:
          "React filters the loaded articles by your search text or tag in memory and renders 9 posts at a time.",
        summary:
          "Notes.jsx filters by searchQuery & selectedTag in memory and displays filteredNotes.slice(0, visibleCount).",
        originId: "author",
        destinationId: "document",
        edgeId: "w-author-doc",
        direction: "forward",
        stateBefore: "collection_loaded",
        stateAfter: "paginated_view",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "frontend/src/components/Notes.jsx",
          fn: "Notes",
          lines: "28-119",
        },
        snapshot: {
          activeNodeIds: ["author", "document"],
          processingNodeId: "document",
          activeEdgeIds: ["w-author-doc"],
          packetLabel: "SLICE(0, 9)",
          packetKind: "doc",
          statusBadge: "PAGE_SIZE = 9",
          syntheticPayload: { pageSize: 9, visibleCount: 9 },
        },
      },
    ],
  },
  {
    id: "wordloom-w03",
    code: "W-03",
    projectId: "wordloom",
    tier: "primary",
    title: "Author Authorization Boundary",
    subtitle:
      "Ownership check verifies noteAuthorId === req.user._id before allowing edits or deletions.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w03-s1",
        title: "Verify Note Ownership",
        plainSummary:
          "Before editing or deleting a post, Express checks MongoDB to confirm the logged-in user is the original author.",
        summary:
          "Controller loads note by ID and compares note.user against authenticated req.user._id.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "requested",
        stateAfter: "ownership_checked",
        errorBehavior: "403 Forbidden if noteAuthorId !== req.user._id",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "updateNote",
          lines: "75-86",
        },
        snapshot: {
          activeNodeIds: ["express", "mongodb"],
          processingNodeId: "express",
          activeEdgeIds: ["w-api-mongo"],
          packetLabel: "OWNER_CHECK",
          packetKind: "db",
          statusBadge: "403 GUARD",
          syntheticPayload: { isOwner: true },
        },
      },
      {
        id: "w03-s2",
        title: "Apply Authorized Mutation",
        plainSummary:
          "If ownership matches, the update succeeds with 200 OK; anyone else is blocked with a 403 Forbidden error.",
        summary:
          "Authorized author updates document and receives 200 OK; non-owners receive 403.",
        originId: "express",
        destinationId: "author",
        edgeId: "w-api-author",
        direction: "reverse",
        stateBefore: "ownership_checked",
        stateAfter: "updated_200",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "updateNote",
          lines: "114-122",
        },
        snapshot: {
          activeNodeIds: ["express", "author"],
          processingNodeId: "author",
          activeEdgeIds: ["w-api-author"],
          packetLabel: "200 UPDATED",
          packetKind: "http-res",
          statusBadge: "AUTHORIZED",
          syntheticPayload: { status: 200 },
        },
      },
    ],
  },
  {
    id: "wordloom-w04",
    code: "W-04",
    projectId: "wordloom",
    tier: "advanced",
    title: "Cover Media Replacement",
    subtitle:
      "Uploads replacement image to Cloudinary and fires best-effort deletion of the prior asset.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w04-s1",
        title: "Upload Replacement & Delete Previous",
        plainSummary:
          "When you swap an article's cover image, Express uploads the new image to Cloudinary and cleans up the old one.",
        summary:
          "updateNote uploads new req.file to Cloudinary and triggers non-blocking deleteFromCloudinary(note.image).",
        originId: "express",
        destinationId: "cloudinary",
        edgeId: "w-api-cloud",
        direction: "forward",
        stateBefore: "updating",
        stateAfter: "media_replaced",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "updateNote",
          lines: "94-112",
        },
        snapshot: {
          activeNodeIds: ["express", "cloudinary"],
          processingNodeId: "cloudinary",
          activeEdgeIds: ["w-api-cloud"],
          packetLabel: "REPLACE_IMAGE",
          packetKind: "media",
          statusBadge: "BEST-EFFORT DELETE",
          syntheticPayload: { transactional: false, oldDeleted: true },
        },
      },
    ],
  },
  {
    id: "wordloom-w05",
    code: "W-05",
    projectId: "wordloom",
    tier: "advanced",
    title: "Article Deletion Lifecycle",
    subtitle:
      "Verifies author ownership, deletes associated Cloudinary image, and removes MongoDB document.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w05-s1",
        title: "Cleanup Media & Delete Document",
        plainSummary:
          "Deleting an article verifies ownership, removes its cover image from Cloudinary, and deletes the post from MongoDB.",
        summary:
          "deleteNote checks ownership, invokes deleteFromCloudinary if URL matches, and calls findByIdAndDelete.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "owned",
        stateAfter: "deleted",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "deleteNote",
          lines: "125-157",
        },
        snapshot: {
          activeNodeIds: ["express", "cloudinary", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["w-api-cloud", "w-api-mongo"],
          packetLabel: "DELETE_NOTE",
          packetKind: "db",
          statusBadge: "REMOVED",
          syntheticPayload: { status: 200 },
        },
      },
    ],
  },
  {
    id: "wordloom-w06",
    code: "W-06",
    projectId: "wordloom",
    tier: "advanced",
    title: "Account & JWT Session Verification",
    subtitle:
      "Auth middleware reads cookie or Bearer header, verifies JWT, and attaches req.user.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w06-s1",
        title: "Verify Cookie or Bearer Token",
        plainSummary:
          "The auth middleware reads your JWT from a cookie or Authorization header, verifies it, and loads your user profile.",
        summary:
          "Auth middleware extracts req.cookies.token or Authorization Bearer token, verifies JWT, and loads User.",
        originId: "author",
        destinationId: "express",
        edgeId: "w-author-api",
        direction: "forward",
        stateBefore: "unauthenticated",
        stateAfter: "session_active",
        errorBehavior: "401 invalid/missing token, 404 user not found",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/middleware/Authuser.js",
          fn: "Auth",
          lines: "6-32",
        },
        snapshot: {
          activeNodeIds: ["author", "express", "mongodb"],
          processingNodeId: "express",
          activeEdgeIds: ["w-author-api", "w-api-mongo"],
          packetLabel: "JWT_VERIFY",
          packetKind: "http-req",
          statusBadge: "AUTH ACTIVE",
          syntheticPayload: { source: "cookie_or_bearer" },
        },
      },
    ],
  },
];
