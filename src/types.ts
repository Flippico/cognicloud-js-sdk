export type MappingRow = { source: string; target: string }

export type EndpointStatus = "active" | "paused"

export type Endpoint = {
  id: string
  name: string
  providerId: string
  model: string
  url: string
  credentialPrefix: string
  tokenLimit: number
  tokensUsed: number
  status: EndpointStatus
  requestMapping: MappingRow[]
  createdAt: string
}

export type CreateEndpointInput = {
  name: string
  providerId: string
  model: string
  tokenLimit: number
}

export type UpdateEndpointInput = Partial<
  Pick<Endpoint, "name" | "providerId" | "model" | "tokenLimit" | "status" | "requestMapping">
>

export type CreatedEndpoint = {
  endpoint: Endpoint
  credential: { secret: string }
}

export type EndpointUsage = {
  endpointId: string
  periodStart: string
  periodEnd: string
  tokensUsed: number
  tokenLimit: number
  tokensRemaining: number
  requests: number
}

export type DailyUsage = {
  day: string
  requests: number
  inputTokens: number
  outputTokens: number
  totalTokens: number
}

export type DailyUsageRange = { from?: string; to?: string }

/** The same shape for every model: the text, why generation stopped, and the token counts. */
export type InvokeResponse = {
  id: string
  model: string
  output: string
  finishReason: "stop" | "length" | "content_filter" | "other" | null
  usage: { inputTokens: number; outputTokens: number; totalTokens: number }
}

export type Body = Record<string, unknown>

/**
 * An MCP server a Responses call may use. Name the server with `server_url` and its bearer token with `headers`; the gateway
 * checks the address (https, no credentials or fragment), sets approval to `never`, and passes both to the provider. A tool
 * with only `server_label` names a server the gateway is configured with.
 */
export type McpTool = {
  type: "mcp"
  server_label: string
  server_url?: string
  headers?: { Authorization: string }
  allowed_tools?: string[]
}

export type ToolChoice = "auto" | "required" | "none"

/** A Responses call with optional MCP tools, instructions and chaining. Continue a conversation with `previous_response_id`. */
export type ResponsesRequest = {
  input: string | Array<{ role: Role; content: string | InputPart[] }>
  instructions?: string
  previous_response_id?: string
  tools?: McpTool[]
  tool_choice?: ToolChoice
  max_output_tokens?: number
  temperature?: number
  top_p?: number
  /** Any other field, sent to the provider unchanged. The gateway refuses the fields it sets itself, such as `n` and `store`. */
} & Record<string, unknown>

/** A Responses answer. `responseId` and `outputItems` are present only for Responses calls. */
export type ResponseResult = InvokeResponse & {
  responseId?: string
  outputItems?: unknown[]
}

/** Text to embed: one string or up to 256. The endpoint's embedding deployment is the model. */
export type EmbeddingsRequest = { input: string | string[]; dimensions?: number }

export type EmbeddingsResult = {
  id: string
  model: string
  /** One item per input, in input order. */
  data: Array<{ index: number; embedding: number[] }>
  usage: InvokeResponse["usage"]
}

/** One event of a streamed call: text as it is generated, then one `done` with the answer, or one `error`. */
export type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; answer: ResponseResult }
  | { type: "error"; code: string; message: string }

export type Role = "system" | "developer" | "user" | "assistant"

/** A text part of a chat message. */
export type TextPart = { type: "text"; text: string }
/** A PDF, as a base64 data URL in `file_data`. The gateway accepts files up to 10 MB decoded. */
export type FilePart = { type: "file"; file: { filename?: string; file_data: string } }
/** An image, as a base64 data URL. PNG, JPEG, WebP and GIF are accepted. */
export type ImagePart = { type: "image_url"; image_url: { url: string } }
export type ContentPart = TextPart | FilePart | ImagePart

/** A chat message: plain text, or text, PDFs and images as parts (up to 20). Tool calls are not accepted. */
export type Message = { role: Role; content: string | ContentPart[] }

/** Responses API input parts, for an endpoint without a deployment. */
export type InputText = { type: "input_text"; text: string }
export type InputFile = { type: "input_file"; filename?: string; file_data: string }
export type InputImage = { type: "input_image"; image_url: string }
export type InputPart = InputText | InputFile | InputImage

/** For an endpoint without a deployment, which uses the Responses API. The endpoint chooses the model. */
export type ResponsesBody = {
  input: string | Array<{ role: Role; content: string | InputPart[] }>
  max_output_tokens?: number
  temperature?: number
  top_p?: number
  stream?: boolean
}

/** For an endpoint with an Azure deployment, which uses Chat Completions. The endpoint chooses the model. */
export type ChatBody = {
  messages: Message[]
  max_completion_tokens?: number
  max_tokens?: number
  temperature?: number
  top_p?: number
  stream?: boolean
}

/** What an endpoint without a request mapping accepts. A mapped endpoint takes the fields its mapping names (`Body`). */
export type InvokeBody = ResponsesBody | ChatBody

export type BrowserScreen = { width: number; height: number }

/** A session is `active` until it stops; then its `cdpUrl` and `liveUrl` are `null`. */
export type BrowserSession = {
  id: string
  status: "active" | "stopped"
  /** WebSocket for Playwright, Puppeteer or any CDP client. `null` once stopped. */
  cdpUrl: string | null
  /** A page where people can watch the session. `null` once stopped. */
  liveUrl: string | null
  profileId: string | null
  proxyCountryCode: string | null
  solveCaptchas: boolean
  recording: boolean
  screen: BrowserScreen | null
  /** The engine that runs the session. `null` for sessions started before browser service 0.18.0. */
  engine: "chrome" | "obscura" | null
  timeoutAt: string
  startedAt: string
  finishedAt: string | null
}

export type BrowserSessionList = {
  items: BrowserSession[]
  concurrency: { active: number; limit: number; available?: number }
}

export type CreateBrowserSessionInput = {
  /** Start from a saved profile, with the logins it holds. */
  profileId?: string | null
  /** Proxy countries are not available yet; leave unset or `null`. */
  proxyCountryCode?: string | null
  /** Minutes until the session stops. Default 15; at most 240. */
  timeoutMinutes?: number
  /** The window size: 320 to 6144 wide and 320 to 3456 high. Chrome starts with it. Leave unset for Chrome's default. */
  screen?: BrowserScreen | null
  /** Captcha solving is not available yet; leave unset or `false`. */
  solveCaptchas?: boolean
  /** Recording is not available yet; leave unset or `false`. */
  recording?: boolean
  /** A visible Chrome window instead of a headless one, for sites that turn headless Chrome away. Needs browser service 0.10.0. */
  headful?: boolean
  /**
   * `auto` (default) picks Chrome for headful and profile sessions and falls back to Chrome when Obscura fails to start.
   * Needs browser service 0.18.0.
   */
  engine?: "chrome" | "obscura" | "auto"
}

export type ProxyCountry = { code: string; name: string }

export type BrowserProfile = {
  id: string
  name: string
  sizeBytes: number
  createdAt: string
  lastUsedAt: string | null
  /** Deleted after this time unless a session starts from it. */
  expiresAt: string
}

export type Mailbox = {
  id: string
  address: string
  localPart: string
  domain: string
  createdAt: string
  updatedAt: string
}

export type MailboxList = {
  items: Mailbox[]
  total: number
  limit: number
  offset: number
}

export type MailboxListOptions = {
  limit?: number
  offset?: number
}

export type CreatedMailbox = {
  mailbox: Mailbox
  /** Returned once; the server keeps no copy. */
  password: string
}

export type RotatedMailboxPassword = {
  /** Returned once; the server keeps no copy. */
  password: string
}

export type MailServerEndpoint = {
  host: string
  port: number
  security: string
}

export type MailConnectionSettings = {
  /** The shared domain mailboxes are on unless a custom domain is chosen. */
  defaultDomain: string
  usernameFormat: string
  imap: MailServerEndpoint
  smtp: MailServerEndpoint
}

export type CreateMailboxOptions = {
  /** One of your verified domains. Omit it for the shared domain. */
  domain?: string
}

/** One DNS record to publish for a domain, with the result of its last check (`null` when not checked). */
export type MailDnsRecord = {
  type: "TXT" | "MX"
  host: string
  /** Exactly what to enter at the DNS provider; long TXT values are already split into quoted strings. */
  value: string
  purpose: "ownership" | "mx" | "spf" | "dkim" | "dmarc"
  ok: boolean | null
}

export type MailDomain = {
  id: string
  name: string
  /** `pending` until the ownership record is found; `needs_attention` when it is gone again. */
  status: "pending" | "verified" | "needs_attention"
  records: MailDnsRecord[]
  /** Mail servers the domain uses today besides CogniCloud. */
  otherMx: string[]
  createdAt: string
  verifiedAt: string | null
  lastCheckedAt: string | null
}

export type MailDomainList = {
  items: MailDomain[]
}

export type HostedDatabase = {
  id: string
  name: string
  createdAt: string
}

export type DatabaseList = {
  items: HostedDatabase[]
}

export type DatabaseAction = {
  id: string
  /** `create_database`, `delete_database`, `create_key` or `revoke_key`. */
  action: string
  databaseId: string | null
  name: string | null
  startedAt: string
  finishedAt: string | null
  durationMs: number | null
  /** `started`, `succeeded` or `failed`. */
  outcome: string
  errorCode: string | null
}

export type DatabaseActionList = {
  items: DatabaseAction[]
  /** Pass as `cursor` for the next page. Null on the last page. */
  nextCursor: string | null
}

export type DatabaseActionListOptions = {
  limit?: number
  cursor?: string
}

export type DatabaseRow = Record<string, unknown>

export type DatabaseStatement = {
  sql: string
  params?: unknown[]
}

export type QueryResult<T = DatabaseRow> = {
  columns: { name: string; type: string }[]
  rows: T[]
  /** Rows returned or changed by the statement, including any not sent back. */
  rowCount: number
  /** More rows matched than came back: at most 1,000 rows and 5 MB do. */
  truncated: boolean
}

export type DatabaseTable = {
  name: string
  columns: { name: string; type: string; nullable: boolean }[]
}

export type DatabaseFilter = {
  column: string
  op: string
  value: unknown
}

export type DatabaseOrder = {
  column: string
  desc: boolean
}

export type DatabaseSelect = {
  columns: string[]
  filters: DatabaseFilter[]
  order: DatabaseOrder[]
  limit?: number
  offset?: number
}

export type Agent = {
  id: string
  name: string
  description: string
  endpointId: string
  instructions: string
  tools: string[]
  databaseId: string | null
  maxSteps: number
  timeoutSeconds: number
  status: "active" | "paused"
  /** Where runs of this agent are started with its `ccag_` credential. */
  invokeUrl: string
  credentialPrefix: string
  templateSlug: string | null
  skillIds: string[]
  visibility: "private" | "public"
  listingSlug: string | null
  publishedVersion: number | null
  hasUnpublishedChanges: boolean
  createdAt: string
}

export type CreateAgentInput = {
  name: string
  description?: string
  /** The AI Gateway endpoint that decides each step, in this workspace. */
  endpointId: string
  instructions: string
  tools: string[]
  databaseId?: string | null
  maxSteps: number
  timeoutSeconds: number
  skillIds?: string[]
  templateSlug?: string
}

/** A field left out stays as it is. `databaseId: null` clears the database. */
export type UpdateAgentInput = Partial<Omit<CreateAgentInput, "templateSlug">> & { status?: "active" | "paused" }

export type CreatedAgent = {
  agent: Agent
  /** The agent's `ccag_` credential, shown once. */
  credential: { secret: string }
}

export type PublishAgentInput = {
  category: string
  publisherName: string
  language: string
}

export type Skill = {
  id: string
  name: string
  description: string
  body: string
  version: number
  createdAt: string
  updatedAt: string
}

export type CreateSkillInput = { name: string; description: string; body: string }

/** A field left out stays as it is. Each change adds a version. */
export type UpdateSkillInput = Partial<CreateSkillInput>

export type SkillVersion = {
  version: number
  name: string
  description: string
  body: string
  createdAt: string
}

export type AgentAction = {
  id: string
  action: string
  subjectId: string | null
  startedAt: string
  finishedAt: string | null
  durationMs: number | null
  outcome: string
  errorCode: string | null
}

export type AgentActionList = {
  items: AgentAction[]
  /** Pass as `cursor` for the next page. Null on the last page. */
  nextCursor: string | null
}

export type PageOptions = {
  /** Default 50, at most 200. */
  limit?: number
  cursor?: string
}

export type RunStatus = "running" | "completed" | "failed" | "stopped"

export type RunErrorCode = "max_steps" | "timeout" | "model_error" | "invalid_answer" | "interrupted" | "stopped"

export type RunStep = {
  number: number
  thought: string
  tool: string | null
  summary: string
  error: string | null
}

/** One run of an agent from the agents service. */
export type Run = {
  id: string
  agentId: string
  status: RunStatus
  input: string
  /** The agent's answer, once `completed`. */
  output: string | null
  steps: RunStep[]
  errorCode: RunErrorCode | null
  errorMessage: string | null
  maxSteps: number
  timeoutSeconds: number
  createdAt: string
  finishedAt: string | null
}

export type RunList = {
  items: Run[]
  nextCursor: string | null
}

export type RunAndWaitOptions = {
  /** Default `2000`. */
  pollIntervalMs?: number
  /** Default `900000` (15 minutes). The run keeps going on the service after this; stop it with `runs.stop`. */
  timeoutMs?: number
}

export type AgentTemplate = {
  slug: string
  kind: string
  version: number
  language: string | null
  name: string
  summary: string
  description: string
  category: string
  publisher: { name: string; workspace?: string }
  tools: string[]
  instructions: string
  maxSteps: number
  timeoutSeconds: number
  skills: { name: string; description: string; body: string }[]
}

export type TemplateListOptions = {
  /** `research`, `monitoring`, `operations` or `data`. */
  category?: string
}

export type StorageVisibility = "private" | "public_read"

export type StorageBucket = {
  id: string
  name: string
  visibility: StorageVisibility
  description: string | null
  /** Approximate; updated after each write. */
  objectCount: number
  totalSize: number
  createdAt: string
}

export type StorageBucketList = {
  buckets: StorageBucket[]
}

export type CreateStorageBucketInput = {
  /** Unique among your buckets. */
  name: string
  description?: string
}

export type UpdateStorageBucketInput = {
  visibility?: StorageVisibility
  /** `null` clears the description. */
  description?: string | null
}

export type StorageDeleteOptions = {
  /** Delete the bucket with its objects. Without it, a bucket that still holds objects is refused with `409`. */
  force?: boolean
}

export type StorageObject = {
  key: string
  size: number
  etag: string | null
  lastModified: string
}

export type StorageObjectMetadata = StorageObject & {
  contentType: string
}

export type StorageObjectPage = {
  /** Folder prefixes under the listed prefix, when a delimiter groups keys. */
  folders: string[]
  objects: StorageObject[]
  /** Pass as `cursor` for the next page. `null` on the last page. */
  nextCursor: string | null
}

export type StorageObjectListOptions = {
  /** Only keys under this prefix. */
  prefix?: string
  /** Groups keys into `folders`. Default `/`; `""` lists every key flat. */
  delimiter?: string
  /** The `nextCursor` of the previous page. */
  cursor?: string
  /** Entries per page, 1 to 1000. Default 100. */
  limit?: number
}

export type StorageUploadOptions = {
  /** Default `application/octet-stream`. */
  contentType?: string
}

export type StorageDownloadOptions = {
  /** An HTTP `Range` value such as `bytes=0-1023`, `bytes=1024-` or `bytes=-500`. The answer is then the requested part. */
  range?: string
}
