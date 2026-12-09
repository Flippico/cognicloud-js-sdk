# Changelog

## [2.2.0] - 2026-12-09

### Added
- Browser: `engine` on `browser.sessions.create`, `"chrome"`, `"obscura"` or `"auto"`. Leave it out for `auto`. `auto` (default) picks Chrome for headful and profile sessions and falls back to Chrome when Obscura fails to start. The field is sent only when set. Needs browser service 0.18.0.
- `BrowserSession.engine`: `"chrome"` or `"obscura"` for the engine that runs the session, `null` for sessions started before browser service 0.18.0.

## [2.1.0] - 2026-11-20

### Added
- Storage: `cc.storage` manages buckets and objects. Needs `productKeys.storage` (`cc_st_`, KeyKind `storage`).
- `cc.storage.buckets`: `list`, `create({ name, description? })`, `get`, `update(name, { visibility?, description? })` and `delete(name, { force? })`. A non-empty bucket is refused with `409` (`conflict`) unless `force` is true.
- `cc.storage.objects`: `list(bucket, { prefix?, delimiter?, cursor?, limit? })` returns one page of `folders` and `objects`; `pages(bucket, options)` is an async iterator over every page; `upload(bucket, key, body, { contentType? })` takes a `Uint8Array`, `ArrayBuffer` or `Blob`; `download(bucket, key, { range? })` returns the bytes, or the requested part with a `Range` value; `metadata(bucket, key)` and `delete(bucket, key)`.
- `cc.storage.folders.create(bucket, prefix)`.
- `storageBaseUrl` option, default `https://cognicloud.dev/api/v1/storage`.
- Types: `StorageBucket`, `StorageObject`, `StorageObjectMetadata`, `StorageObjectPage` and the input and option types.
- Each object key is URL-encoded per path segment; the slashes between segments are kept.
- Invalid keys are refused before any request with `CogniCloudError` `code` `invalid_key` (`status` 0): a key or folder prefix that is empty, starts with `/`, has an empty, `.` or `..` segment (except a trailing `/`), or has a control character. `upload`, `download`, `metadata`, `delete`, `folders.create`, and the `prefix` of `objects.list` and `pages` are checked. A `..` segment would otherwise be rewritten by the URL parser, so `x/../y` would reach `y`.
- Needs storage service 0.2.0, which accepts the paired account and `cc_st_` keys.

### Changed
- Every product: a successful response with an empty body (for example `201` with no content) resolves to `undefined`. Before, it threw a parse error.

## [2.0.0] - 2026-11-14

### Breaking
- An account key is required and works in a pair with a product key. `new CogniCloud({ accountKey, productKeys: { gateway, database, browser, mail, agents } })` replaces `apiKey`. Each call sends its product key as the Bearer token and the account key in `X-CogniCloud-Account-Key`; the services refuse a product key alone (`401`) and an account key alone (`403`).
- `EndpointClient` takes `accountKey` and `gatewayKey` instead of `apiKey`.
- `endpoints`, `browser`, `mail`, `database`, `agents`, `skills` and `runs` are getters that throw `missing_product_key` when their product key is missing. Web Builder and the marketplace have no product key yet and send the account key alone.
- New error codes when the client is created: `missing_account_key`, `key_mismatch` (keys from different workspaces), `invalid_key` (a key of the wrong kind).

### Added
- `checkKeys(accountKey, productKeys)`, `accountKeyHeader`, `ProductKeys`, `ProductName`.
- README: API keys rewritten, "Migrating from 1.x".
- Needs the services on common-lib 0.10.0.

## [1.0.0] - Unreleased

### Breaking
- One API key signs every call. `new CogniCloud({ apiKey })` takes an account key (`cc_acc_`) for every product or a product key (`cc_gw_`, `cc_db_`, `cc_br_`, `cc_ml_`, `cc_ag_`) for one, created in the dashboard under Settings → API keys. The key names its workspace: the `token` and `tenant` options and the `tenant_id` header are gone.
- `EndpointClient` takes `apiKey` instead of `credential` and `tenant`, and calls the endpoint as its owner; `cc.endpoint(id)` makes one from a client.
- Removed: `CogniCloudBrowser` and `CogniCloudDatabase` (use `new CogniCloud({ apiKey })` with a browser or database key), `cc.endpoints.rotateCredential`, `cc.database.keys`, `cc.agents.keys`, and the `DatabaseKey` and `AgentKey` types. Keys are managed in the dashboard.
- A key in a retired format (`cgb_`, `cgd_`, `cga_`, `ccag_`, `cgm_`, `cgv_`, `cc_live_`) throws `retired_key` when the client is created, and anything that is not a key throws `invalid_key`; a missing one still throws `missing_key`.

### Added
- `cc.database.data(databaseId?)` queries a database: a database key narrowed to one database needs no id; an account key sends it as `x-database-id`.
- `parseKey(key)` reads a key's kind and workspace without a request.
- README: API keys and a "Migrating from 0.x" table.
- Needs core 0.14.0, ai-gateway 0.10.0, agents 0.18.0, browser 0.13.0, database 0.5.0 and mail 0.11.0.

## [0.24.0] - Unreleased

### Added
- `browser.sessions.create({ headful: true })` starts a visible Chrome window for sites that turn headless Chrome away. Needs browser service 0.10.0.
- `agents`: `list`, `get`, `create`, `update`, `delete`, `rotateCredential`, `keys.list`, `keys.revoke` and `actions`. `publish` and `unpublish` are planned and answer `503`.
- `skills`: `list`, `get`, `create`, `update`, `delete` and `versions`.
- `runs`: `start`, `get`, `list`, `stop` and `runAndWait`, which polls until the run is no longer `running` and throws a `timeout` error after `timeoutMs`. Needs agents service 0.2.0.
- `marketplace`: `listTemplates`, `getTemplate` and `actions`.
- `agentsBaseUrl` and `marketplaceBaseUrl` options. A client made with an agent's `ccag_` credential sends no `tenant_id` and can use only that agent's runs.

## [0.23.0] - 2026-11-02

### Added
- `browser.sessions.setStepRunFile` gives a stored run the file its agent uploads, and `StepRun.fileName` names it. `browser.deleteProfile` deletes a saved profile. Needs browser service 0.8.0.
- Session lists give `concurrency.available`, the slots free on the service. `concurrency.active` now counts only your own sessions.

## [0.22.0] - 2026-11-02

### Added
- Browser sessions: stored runs that do one step per request. `createStepRun`, `getStepRun`, `runStep`, `stepRunHumanDone`, `reportStepRunUpload`, `sendStepRunMessage`, `continueStepRun` and `stopStepRun`. Needs browser service 0.7.0.

## [0.21.0] - 2026-11-02

### Added
- Browser sessions: `readPage` and `act` control a page without a CDP client. `startAgentRun`, `getAgentRun` and `stopAgentRun` run an agent in the service. Needs browser service 0.6.0.

## [0.20.0] - 2026-11-02

### Added
- Web Builder: `update`, `pause`, `resume`, `runtimeLogs`, `createRepository`, `enableAutoDeploy`, `disableAutoDeploy`, `actions`, `authorizeGithub`, `connectGithub`, `githubRepositories` and `disconnectGithub`.
- `Application.autoDeploy` and the `paused` status.

## [0.19.0] - 2026-11-01

### Added
- `client.webBuilder` builds and hosts React applications on `<subdomain>.cognicloud.dev`: `create`, `list`, `get`, `redeploy`, `logs` and `delete`. The `webBuilderBaseUrl` option points it at another environment.

## [0.18.0] - 2026-10-30

### Added
- `client.database.query(id, sql, params)` and `client.database.tables(id)` let a signed-in person run SQL and list tables in their own database, as its owner, without a key.

### Documentation
- The README explains passing values as parameters.

## [0.17.0] - 2026-10-30

### Added
- `CogniCloudDatabase` queries a hosted database with a database key: `query`, `transaction`, `tables`, and `table(name)` with `select`, `insert`, `update` and `delete`.
- `client.database` manages databases, their keys (`keys.list`, `keys.revoke`) and the action log (`actions`). The `databaseBaseUrl` option points it at another environment.
- `CogniCloudError.queryCode` carries the Postgres code of a failed statement.

## [0.16.0] - 2026-10-30

### Added
- Custom mail domains: `mail.domains` lists, reads, adds, verifies and deletes your own domains, each with the DNS records to publish and their last check. `mail.create(localPart, { domain })` creates a mailbox on one of your verified domains.
- Mail connection settings include `defaultDomain`, the shared domain.

### Documentation
- The README has a Mail section, and documents the mail base URL option and its default, `https://cognicloud.dev/api/v1/mail`.

## [0.15.0] - 2026-10-30

### Changed
- The default service URLs are on `https://cognicloud.dev`: `https://cognicloud.dev/api/v1/ai-gateway`, `https://cognicloud.dev/api/v1/browser` and `https://cognicloud.dev/api/v1/mail`, instead of `cognicloud.flippi.co`. Set the base URL options to keep using the old host.

## [0.14.0] - 2026-10-29

- `client.mail` manages mailboxes on the Flippico mail server: `create(localPart)` returns the generated password once, `list`, `get`, `delete`, `rotatePassword`, and `connectionSettings`. The `mailBaseUrl` option points it at another environment.

## [0.13.0] - 2026-10-26

- `browser.importProfile(name, archive)` uploads a Chrome profile folder packed as a `.tar.gz`, so sessions can start from it (`profileId`).

## [0.12.0] - 2026-10-26

- `screen` on session creation sets the window size: 320 to 6144 wide, 320 to 3456 high. Chrome starts with it, and the session returns it.

## [0.11.0] - 2026-10-26

- `CogniCloudBrowser({ key })` uses the browser product with a browser key alone: no Amadeus token and no tenant. A browser key names its workspace.
- Browser calls send no `tenant_id` header unless a tenant is given.

## [0.10.1] - 2026-10-26

- A missing, empty or blank `token` throws `CogniCloudError` with code `missing_token` when the client is created, before any request is made.
- Docs: a browser key can be used as the token; the token and workspace are described in each README.

## [0.10.0] - 2026-10-26

- `browser.sessions.saveProfile(id, name)` saves a running session as a profile and ends the session. `create({ profileId })` starts a session from a saved profile.
- Breaking: `BrowserProfile` has `sizeBytes` and `expiresAt` in place of `cookieDomains`.

## [0.9.0] - 2026-10-25

- `ResponsesRequest` takes any extra field, sent to the provider unchanged. The gateway refuses the fields it sets itself (`n`, `best_of`, `background`, `store`, `stream_options`, `prompt`, `conversation`).

## [0.8.0] - 2026-10-25

- `McpTool` takes `server_url` and `headers` (one `Authorization` bearer token), so a Responses call can use an MCP server the caller names. The gateway checks the address and passes both to the provider. A tool with only `server_label` still names a server the gateway is configured with.

## [0.7.0] - 2026-10-25

- Streaming: `endpoint.stream(body)` (and `streamResponses`) yields `delta`, then one `done` or `error` event. The call is opened before the promise resolves, so refusals reject first. Streams are never retried and have no total timeout. A stream that closes early yields `error` with the code `stream_ended`.

## [0.6.0] - 2026-10-24

- Embeddings: `endpoint.embeddings({ input, dimensions? })` returns one vector per input in input order, billed as prompt tokens.

## [0.5.0] - 2026-10-24

- Responses with MCP tools and chaining: `endpoint.responses(body)` takes `instructions`, `tools` (MCP servers by label), `tool_choice` and `previous_response_id`. The answer adds `responseId` and `outputItems`.
- `invoke` is unchanged. The types `ResponsesRequest`, `ResponseResult`, `McpTool`, `ToolChoice`, `EmbeddingsRequest`, `EmbeddingsResult` and `StreamEvent` are exported.

## 0.4.0

- Browser sessions: `cognicloud.browser.sessions` starts, lists, reads and stops sessions that agents drive over the Chrome DevTools Protocol. `browser.countries()` and `browser.profiles()` return empty lists until those features exist. Set `browserBaseUrl` to point at another environment; the default is `https://cognicloud.flippi.co/api/v1/browser`.

## 0.3.0 — 2026-10-20

### Added

- PDFs and images in messages. `pdfPart(data, filename?)` and `imagePart(data, type)` build chat parts; `inputFile(data, filename?)` and `inputImage(data, type)` build Responses API parts; `textPart(text)` and `inputText(text)` build text. Each file becomes a base64 data URL.
- `maxFileBytes` (10 MB, as the gateway enforces) and a check before sending: a larger file throws `CogniCloudError` with code `file_too_large` and nothing is sent.
- `toBase64(bytes)`, and the `ContentPart`, `InputPart`, `TextPart`, `FilePart` and `ImagePart` types.

### Changed

- `Message.content` is text or an array of parts (up to 20), and Responses `input` messages take `InputPart`s.

## 0.2.0 — 2026-10-20

Version 0.1.0 could not reach a live gateway. This release matches the AI Gateway as it is deployed.

### Breaking

- The default `baseUrl` is now `https://cognicloud.flippi.co/api/v1/ai-gateway`. The old default, `https://api.cognicloud.dev/v1`, does not resolve.
- `EndpointClient.invoke` posts to `/invoke/{tenant}/{endpointId}`, the address the gateway issues. 0.1.0 posted to `/invoke/{endpointId}`, which the gateway answers with `404 not_found`.
- Management calls (`CogniCloud`) send the session token as `Authorization: Bearer <token>` and the workspace as the `tenant_id` header, as the gateway requires. 0.1.0 sent `x-amadeus-token`, which the gateway ignores.
- `EndpointClient.endpointId` is gone; `EndpointClient.url` holds the address every invoke goes to.

### Added

- `EndpointClient` takes either the issued invoke URL (`url`, the endpoint's `url` field) or `endpointId` with an optional `tenant` (default `"cognicloud"`, the platform tenant).
- `CogniCloud` takes an optional `tenant` (default `"cognicloud"`).
- `encodeTenant(name)`: how an invoke URL names its tenant (the name's UTF-8 bytes in lowercase hex).
- Types for what an endpoint without a request mapping accepts: `ResponsesBody` (`input`, `max_output_tokens`), `ChatBody` (`messages`, `max_completion_tokens`), `Message` and `InvokeBody`. Only plain-text messages are accepted; `instructions`, `store`, `text.format`, images, files, tools and streaming are refused with `400 invalid_request`.

### Fixed

- The package can be loaded with `require` and by tools that resolve the `default` export condition (tsx, Jest, older bundlers), not only with `import`.
- `CHANGELOG.md` ships with the package.

## 0.1.0 — 2026-10-20

- `EndpointClient.invoke`: call an endpoint with its credential.
- `CogniCloud.endpoints`: create, list, get, update, delete, rotate, usage and daily usage.
- `CogniCloudError` with the HTTP status and CogniCloud's error code.
