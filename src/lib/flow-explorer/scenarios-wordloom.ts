import type {
  FlowEdgeDefinition,
  FlowNodeDefinition,
  FlowScenarioDefinition,
} from "./types";

const COMMIT = "5af4e85cd13b3cbc531b0633c620f1123a867e27";
const REPO = "hardikrana2515/Noticia";

/**
 * Wordloom Flagship Journey: From Thought to Publication
 * Balanced inside viewBox="0 0 900 420" with distinct creation and discovery endpoints.
 */
const WORDLOOM_NODES: FlowNodeDefinition[] = [
  {
    id: "author",
    family: "laptop",
    label: "Author / Reader",
    sublabel: "React Publication Client",
    x: 125,
    y: 205,
    roleDescription:
      "Handles article composition with optional cover images and authenticated reader discovery via Notes.jsx.",
    contextualNotes:
      "There is no autosave, draft queue, or moderation pipeline; articles publish directly on submit.",
  },
  {
    id: "express",
    family: "api",
    label: "Express + JWT Auth",
    sublabel: "Auth · Multer · Validation",
    x: 420,
    y: 205,
    roleDescription:
      "Runs JWT Auth middleware on all /notes routes, parses multipart cover images with Multer, validates fields manually, and enforces author ownership.",
    contextualNotes:
      "Text-only posts skip Cloudinary upload and proceed directly to manual validation.",
  },
  {
    id: "cloudinary",
    family: "media",
    label: "Cloudinary Media",
    sublabel: "Upload + Temp Cleanup",
    x: 735,
    y: 88,
    roleDescription:
      "Uploads optional cover images to wordloom/blogs and deterministically unlinks temporary Multer files from local disk.",
    contextualNotes:
      "On image replacement or deletion, deleteFromCloudinary runs on a best-effort basis.",
  },
  {
    id: "mongodb",
    family: "mongodb",
    label: "MongoDB",
    sublabel: "Notes & User Models",
    x: 735,
    y: 325,
    roleDescription:
      "Persists published article documents, author ObjectId references, tags, and Cloudinary secure_url values.",
  },
  {
    id: "document",
    family: "document",
    label: "Publication Feed",
    sublabel: "Client Slice (PAGE_SIZE = 9)",
    x: 265,
    y: 335,
    roleDescription:
      "Subsequent authenticated GET /notes retrieval sliced in memory via filteredNotes.slice(0, visibleCount) with instant search and tag filters.",
    contextualNotes:
      "Pagination is client-side display slicing (PAGE_SIZE = 9), not server-side cursor pagination.",
  },
];

const WORDLOOM_EDGES: FlowEdgeDefinition[] = [
  {
    id: "w-author-api",
    fromId: "author",
    toId: "express",
    kind: "request",
    pathD: "M 188 194 L 356 194",
    label: "POST /notes/create",
  },
  {
    id: "w-api-author",
    fromId: "express",
    toId: "author",
    kind: "response",
    pathD: "M 356 216 L 188 216",
    label: "201 Published",
  },
  {
    id: "w-api-cloud",
    fromId: "express",
    toId: "cloudinary",
    kind: "conditional",
    pathD: "M 420 140 L 420 104 Q 420 88 436 88 L 675 88",
    label: "Cover Image",
  },
  {
    id: "w-api-mongo",
    fromId: "express",
    toId: "mongodb",
    kind: "bidirectional",
    pathD: "M 420 278 L 420 309 Q 420 325 436 325 L 675 325",
    label: "Note.create",
  },
  {
    id: "w-author-doc",
    fromId: "author",
    toId: "document",
    kind: "response",
    pathD: "M 162 266 Q 178 326 212 335",
    label: "GET /notes (PAGE_SIZE = 9)",
  },
];

export const WORDLOOM_SCENARIOS: FlowScenarioDefinition[] = [
  {
    id: "wordloom-flagship",
    code: "WORDLOOM",
    projectId: "wordloom",
    tier: "primary",
    title: "From Thought to Publication",
    subtitle:
      "How an article with a cover image moves through JWT authentication, Multer & Cloudinary media handling, validation, MongoDB persistence, and reader discovery.",
    nodes: WORDLOOM_NODES,
    edges: WORDLOOM_EDGES,
    steps: [
      {
        id: "w-s1",
        title: "Article Prepared",
        plainSummary:
          "The author writes a title, body, and tags in React and attaches an optional cover image before clicking Publish.",
        technicalDetail:
          "Composes multipart FormData with title, discription, tag, and optional cover image file in React before dispatching POST /notes/create.",
        originId: "author",
        destinationId: "express",
        edgeId: "w-author-api",
        direction: "forward",
        stateBefore: "composed",
        stateAfter: "submitted",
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
          packetObjectKind: "document",
          statusBadge: "SUBMITTED",
          syntheticPayload: {
            hasCoverImage: true,
            tag: "Engineering",
          },
        },
      },
      {
        id: "w-s2",
        title: "Authenticated Submission",
        plainSummary:
          "Express checks the author's JWT login cookie or Bearer token and loads their user profile before allowing any write.",
        technicalDetail:
          "Auth middleware extracts req.cookies.token or Authorization Bearer header, verifies JWT signature, and attaches req.user (401 if missing/invalid).",
        originId: "author",
        destinationId: "express",
        edgeId: "w-author-api",
        direction: "forward",
        stateBefore: "submitted",
        stateAfter: "authenticated",
        errorBehavior: "401 Unauthorized if JWT missing or invalid",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/middleware/Authuser.js",
          fn: "Auth",
          lines: "6-32",
        },
        snapshot: {
          activeNodeIds: ["author", "express"],
          processingNodeId: "express",
          activeEdgeIds: ["w-author-api"],
          packetLabel: "JWT VERIFIED",
          packetObjectKind: "request",
          statusBadge: "AUTH CHECKED",
          syntheticPayload: {
            source: "cookie_or_bearer",
            authenticated: true,
          },
        },
      },
      {
        id: "w-s3",
        title: "Cover-Image Separation",
        plainSummary:
          "Multer separates the uploaded cover image from the article text so the image can be sent to cloud storage.",
        technicalDetail:
          "Multer middleware parses multipart/form-data, writing req.file to a temporary local path while passing text fields to createNote. Text-only posts skip this step.",
        originId: "express",
        destinationId: "cloudinary",
        edgeId: "w-api-cloud",
        direction: "forward",
        stateBefore: "authenticated",
        stateAfter: "media_separated",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Routes/notes.routes.js",
          fn: "noteRouter.post('/create')",
          lines: "15",
        },
        snapshot: {
          activeNodeIds: ["express", "cloudinary"],
          processingNodeId: "cloudinary",
          activeEdgeIds: ["w-api-cloud"],
          packetLabel: "COVER IMAGE",
          packetObjectKind: "image",
          statusBadge: "MULTER PARSED",
          syntheticPayload: {
            optionalMedia: true,
            noImageSkipsUpload: true,
          },
        },
      },
      {
        id: "w-s4",
        title: "Cloudinary Upload & Cleanup",
        plainSummary:
          "Cloudinary hosts the cover image and Express immediately deletes the temporary file from its own disk.",
        technicalDetail:
          "uploadOnCloudinary uploads req.file.path to wordloom/blogs and unlinks the temporary local file deterministically (even if upload fails).",
        originId: "express",
        destinationId: "cloudinary",
        edgeId: "w-api-cloud",
        direction: "forward",
        stateBefore: "media_separated",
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
          packetLabel: "CLOUD + UNLINK",
          packetObjectKind: "image",
          statusBadge: "MEDIA STORED",
          syntheticPayload: {
            folder: "wordloom/blogs",
            tempFileDeleted: true,
          },
        },
      },
      {
        id: "w-s5",
        title: "Publication Validation",
        plainSummary:
          "The controller checks that the article has a valid title and content (returning 400 if an empty post has no image).",
        technicalDetail:
          "createNote runs manual field validation on title and discription rules before creating the database document.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "media_uploaded",
        stateAfter: "validated",
        errorBehavior: "400 Bad Request if required fields missing",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "createNote",
          lines: "34-48",
        },
        snapshot: {
          activeNodeIds: ["express", "mongodb"],
          processingNodeId: "express",
          activeEdgeIds: ["w-api-mongo"],
          packetLabel: "VALIDATE",
          packetObjectKind: "document",
          statusBadge: "VALIDATED",
          syntheticPayload: {
            manualValidation: true,
          },
        },
      },
      {
        id: "w-s6",
        title: "MongoDB Persistence",
        plainSummary:
          "MongoDB saves the article text, author ID, tags, and the hosted Cloudinary image URL as a permanent post.",
        technicalDetail:
          "Note.create stores the article record with req.user._id and Cloudinary secure_url in MongoDB.",
        originId: "express",
        destinationId: "mongodb",
        edgeId: "w-api-mongo",
        direction: "forward",
        stateBefore: "validated",
        stateAfter: "persisted",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "createNote",
          lines: "49-65",
        },
        snapshot: {
          activeNodeIds: ["express", "mongodb"],
          processingNodeId: "mongodb",
          activeEdgeIds: ["w-api-mongo"],
          packetLabel: "NOTE.CREATE",
          packetObjectKind: "record",
          statusBadge: "PERSISTED",
          syntheticPayload: {
            authorBound: true,
            hasSecureUrl: true,
          },
        },
      },
      {
        id: "w-s7",
        title: "Created Publication Response",
        plainSummary:
          "Express returns a 201 Created response with the newly published article back to the author's browser.",
        technicalDetail:
          "Sends HTTP 201 with the populated note object. Subsequent edits or deletions require noteAuthorId === req.user._id (403 otherwise).",
        originId: "express",
        destinationId: "author",
        edgeId: "w-api-author",
        direction: "forward",
        stateBefore: "persisted",
        stateAfter: "published_201",
        source: {
          repo: REPO,
          commit: COMMIT,
          file: "backend/Controller/notes.controller.js",
          fn: "createNote",
          lines: "58-65",
        },
        snapshot: {
          activeNodeIds: ["express", "author"],
          processingNodeId: "author",
          activeEdgeIds: ["w-api-author"],
          packetLabel: "201 CREATED",
          packetObjectKind: "response",
          statusBadge: "PUBLISHED",
          syntheticPayload: {
            status: 201,
          },
        },
      },
      {
        id: "w-s8",
        title: "Subsequent Discovery & Display",
        plainSummary:
          "When readers open the feed (a separate authenticated request), React filters posts by search or tag and displays 9 articles per page.",
        technicalDetail:
          "Authenticated GET /notes fetches sorted notes from MongoDB; Notes.jsx applies searchQuery & selectedTag in memory and renders filteredNotes.slice(0, visibleCount) with PAGE_SIZE = 9.",
        originId: "author",
        destinationId: "document",
        edgeId: "w-author-doc",
        direction: "forward",
        stateBefore: "published_201",
        stateAfter: "discovered",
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
          packetLabel: "PAGE_SIZE = 9",
          packetObjectKind: "publication",
          statusBadge: "READER FEED",
          syntheticPayload: {
            endpoint: "GET /notes",
            clientSidePagination: true,
            pageSize: 9,
          },
        },
      },
    ],
  },
];
