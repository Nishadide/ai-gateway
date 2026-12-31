
# AI Gateway — Intelligent Financial Assistant

A modular AI Gateway built with TypeScript, Node.js and Express, demonstrating provider abstraction, semantic retrieval, function calling and multi-step AI agent orchestration.

The project explores how modern AI capabilities can be integrated into financial software while maintaining established software engineering principles, including security, reliability, maintainability, testability and separation of concerns.

All financial records and company policies used in this project are fictional.

## Features

### AI Gateway

- Provider-independent generation interface
- Gemini API integration
- Mock provider for deterministic local testing
- Provider Adapter and Factory patterns
- Configurable request timeouts
- Cancellation using AbortController and AbortSignal
- Token usage monitoring
- Response latency monitoring
- Structured error handling
- REST API integration

### Retrieval-Augmented Generation (RAG)

- External knowledge retrieval
- Gemini embedding integration
- Mock embedding provider
- Document and query embeddings
- Cosine similarity implementation
- In-memory vector store
- Semantic similarity search
- Configurable Top-K retrieval
- Configurable similarity thresholds
- Grounded responses with document references
- Avoid unnecessary LLM generation when no relevant documents are retrieved
- Prompt construction that treats retrieved documents as untrusted data

### Function Calling

- Common application tool interface
- Centralised Tool Registry
- Controlled Tool Executor
- Structured function definitions
- Native Gemini function calling
- Runtime argument validation
- Permission-based authorisation
- Simulated tenant isolation
- Independent tool execution timeouts
- Cooperative cancellation
- Structured tool execution results
- Deterministic financial calculations
- Locale-aware monetary formatting

### AI Agents

- Provider-independent agent orchestration
- Gemini Agent Provider
- Reusable Agent Service
- Multi-tool selection
- Multiple tool calls in one interaction
- Sequential dependent tool execution
- Bounded agent execution loops
- Configurable maximum iterations
- Configurable maximum tool calls
- Overall workflow deadlines
- Failure handling and safe termination
- Structured execution metrics

## Technology Stack

| Category | Technology |
|----------|------------|
| Language | TypeScript |
| Runtime | Node.js |
| Backend Framework | Express |
| AI Provider | Google Gemini |
| AI SDK | @google/genai |
| Embeddings | Gemini Embedding API |
| Vector Search | Custom In-Memory Vector Store |
| Testing | Vitest |
| Type Checking | TypeScript Compiler |
| Development Runtime | tsx |
| Configuration | dotenv |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    Client[Client Application]
    API[Express REST API]

    Client --> API

    API --> Generate[Generation Route]
    API --> RAG[RAG Route]
    API --> Agent[Agent Route]

    Generate --> Gateway[AI Gateway Service]
    Gateway --> Factory[Provider Factory]
    Factory --> Gemini[Gemini Provider]
    Factory --> Mock[Mock Provider]

    RAG --> RAGService[RAG Service]
    RAGService --> VectorStore[Vector Store]
    VectorStore --> Embedding[Embedding Provider]
    Embedding --> GeminiEmbedding[Gemini Embeddings]
    Embedding --> MockEmbedding[Mock Embeddings]
    RAGService --> Gateway

    Agent --> AgentService[Agent Service]
    AgentService --> AgentProvider[Gemini Agent Provider]
    AgentService --> ToolExecutor[Tool Executor]

    ToolExecutor --> Registry[Tool Registry]
    Registry --> Balance[Invoice Balance Tool]
    Registry --> Status[Invoice Status Tool]
    Registry --> GST[GST Calculation Tool]
```

## Project Structure

```text
ai-gateway/
│
├── src/
│   ├── server.ts
│   │
│   ├── interfaces/
│   │   ├── ai-provider.interface.ts
│   │   ├── embedding-provider.interface.ts
│   │   ├── tool.interface.ts
│   │   └── agent-provider.interface.ts
│   │
│   ├── providers/
│   │   ├── gemini.provider.ts
│   │   ├── mock.provider.ts
│   │   ├── provider.factory.ts
│   │   ├── gemini-embedding.provider.ts
│   │   ├── mock-embedding.provider.ts
│   │   └── gemini-agent.provider.ts
│   │
│   ├── services/
│   │   ├── gateway.service.ts
│   │   ├── gemini.service.ts
│   │   └── agent.service.ts
│   │
│   ├── routes/
│   │   ├── ai.routes.ts
│   │   ├── rag.routes.ts
│   │   └── agent.routes.ts
│   │
│   ├── rag/
│   │   ├── cosine-similarity.ts
│   │   ├── vector-store.ts
│   │   └── rag.service.ts
│   │
│   ├── tools/
│   │   ├── invoice-balance.tool.ts
│   │   ├── invoice-status.tool.ts
│   │   ├── calculate-gst.tool.ts
│   │   ├── tool.registry.ts
│   │   └── tool.executor.ts
│   │
│   └── data/
│       ├── policies.ts
│       └── invoices.ts
│
├── tests/
│   ├── gateway.test.ts
│   ├── cosine-similarity.test.ts
│   ├── embedding-provider.test.ts
│   ├── vector-store.test.ts
│   ├── rag.service.test.ts
│   ├── invoice-balance.tool.test.ts
│   ├── invoice-status.tool.test.ts
│   ├── calculate-gst.tool.test.ts
│   ├── tool-registry.test.ts
│   ├── tool-executor.test.ts
│   └── agent.service.test.ts
│
├── index.ts
├── tool-demo.ts
├── agent-demo.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Gemini API key for real AI integration

The project was developed and tested using Node.js 24.

### Installation

Clone this repository and navigate into the project directory.

```bash
cd ai-gateway
npm ci
```

### Environment Configuration

Create a local `.env` file from `.env.example`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Configure the environment variables as required.

```env
AI_PROVIDER=mock

GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite

AI_TIMEOUT_MS=30000

EMBEDDING_PROVIDER=mock
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

RAG_TOP_K=3
RAG_SIMILARITY_THRESHOLD=0.5

TOOL_TIMEOUT_MS=30000

ENABLE_AGENT_DEMO=false
AGENT_MAX_ITERATIONS=5
AGENT_MAX_TOOL_CALLS=10
AGENT_TIMEOUT_MS=60000
```

For real Gemini generation, semantic retrieval and local agent demonstrations, update the following values in `.env`:

```env
AI_PROVIDER=gemini
EMBEDDING_PROVIDER=gemini
RAG_SIMILARITY_THRESHOLD=0.72
ENABLE_AGENT_DEMO=true
```

Provide a valid Gemini API key in your local `.env` file.

The similarity threshold of 0.72 was selected experimentally using a small sample of questions and documents. It is not a universally optimal production threshold.

Never commit real credentials to GitHub. The `.env` file must remain excluded from version control.

## Environment Variables

| Variable | Purpose | Default / Example |
|----------|---------|-------------------|
| AI_PROVIDER | Generation provider | mock |
| GEMINI_API_KEY | Gemini authentication | Your API key |
| GEMINI_MODEL | Generation model | gemini-3.1-flash-lite |
| AI_TIMEOUT_MS | Individual generation request timeout | 30000 |
| EMBEDDING_PROVIDER | Embedding provider | mock |
| GEMINI_EMBEDDING_MODEL | Embedding model | gemini-embedding-001 |
| RAG_TOP_K | Maximum retrieved documents | 3 |
| RAG_SIMILARITY_THRESHOLD | Minimum similarity score | 0.5 |
| TOOL_TIMEOUT_MS | Individual tool execution timeout | 30000 |
| ENABLE_AGENT_DEMO | Enable simulated-authentication agent endpoint | false |
| AGENT_MAX_ITERATIONS | Maximum tool execution rounds | 5 |
| AGENT_MAX_TOOL_CALLS | Maximum total tool calls per workflow | 10 |
| AGENT_TIMEOUT_MS | Overall agent workflow deadline | 60000 |

All timeout values are expressed in milliseconds.

## Running the Application

Start the development server:

```bash
npm run dev
```

The application runs locally at:

```text
http://localhost:3000
```

The learning server should remain bound to the local loopback interface.

## REST API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Application health check |
| POST | /api/generate | General AI text generation |
| POST | /api/rag/ask | Knowledge-based question answering |
| POST | /api/agent/ask | Multi-step financial AI agent |

### 1. Health Check

```http
GET /health
```

Check whether the application is running.

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/health"
```

### 2. Generate AI Response

```http
POST /api/generate
```

Request:

```json
{
    "prompt": "Explain how an AI gateway works."
}
```

PowerShell example:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/generate" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"prompt":"Explain how an AI gateway works."}' |
  ConvertTo-Json -Depth 8
```

Example response:

```json
{
    "provider": "gemini",
    "model": "gemini-3.1-flash-lite",
    "text": "An AI gateway provides a centralised interface for accessing AI providers.",
    "inputTokens": 10,
    "outputTokens": 20,
    "totalTokens": 30,
    "latencyMs": 3500
}
```

Token metrics and latency depend on the actual provider response.

### 3. Retrieval-Augmented Generation

```http
POST /api/rag/ask
```

Request:

```json
{
    "question": "Do I need permission to buy a $300 desk?"
}
```

PowerShell example:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/rag/ask" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"question":"Do I need permission to buy a $300 desk?"}' |
  ConvertTo-Json -Depth 10
```

Example abbreviated response:

```json
{
    "answer": "Yes. Office equipment costing more than $200 requires manager approval (DOC-001).",
    "sources": [
        {
            "id": "DOC-001",
            "title": "Expense Policy",
            "content": "Office equipment costing more than $200 requires manager approval.",
            "category": "expenses",
            "score": 0.778551
        }
    ],
    "generation": {
        "provider": "gemini",
        "model": "gemini-3.1-flash-lite",
        "inputTokens": 222,
        "outputTokens": 35,
        "totalTokens": 257,
        "latencyMs": 3027
    }
}
```

The response is illustrative; retrieved sources and token metrics vary with the configuration.

When no relevant documents meet the similarity threshold, the application returns:

```json
{
    "answer": "Insufficient information in the knowledge base.",
    "sources": []
}
```

This avoids unnecessary generation model requests.

### 4. AI Agent

```http
POST /api/agent/ask
```

The agent endpoint requires the local demonstration feature flag to be enabled and Gemini to be configured.

Request:

```json
{
    "question": "What is the outstanding balance and payment status of invoice INV-101?"
}
```

PowerShell example:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/agent/ask" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"question":"What is the outstanding balance and payment status of invoice INV-101?"}' |
  ConvertTo-Json -Depth 10
```

Example response:

```json
{
    "answer": "The outstanding balance for invoice INV-101 is AUD 5,000.00, and its current payment status is partially paid.",
    "toolResults": [
        {
            "callId": "example-call-001",
            "name": "getInvoiceBalance",
            "data": {
                "invoiceId": "INV-101",
                "outstandingCents": 500000,
                "outstandingAmount": "AUD 5,000.00",
                "currency": "AUD"
            }
        },
        {
            "callId": "example-call-002",
            "name": "getInvoiceStatus",
            "data": {
                "invoiceId": "INV-101",
                "status": "partially_paid"
            }
        }
    ],
    "metrics": {
        "iterations": 1,
        "totalToolCalls": 2,
        "latencyMs": 8222
    }
}
```

## Retrieval-Augmented Generation Pipeline

```mermaid
flowchart TD
    Documents[Knowledge Base Documents]
    Embeddings[Document Embeddings]
    Store[In-Memory Vector Store]

    Documents --> Embeddings
    Embeddings --> Store

    Question[Customer Question]
    Query[Query Embedding]
    Similarity[Cosine Similarity Search]
    Filter[Top-K and Relevance Threshold]
    Decision{Relevant documents found?}
    Context[Construct Grounded Prompt]
    LLM[Generation Model]
    Answer[Answer with Supporting Sources]
    Abstain[Insufficient Information]

    Question --> Query
    Query --> Similarity
    Store --> Similarity
    Similarity --> Filter
    Filter --> Decision
    Decision -->|Yes| Context
    Context --> LLM
    LLM --> Answer
    Decision -->|No| Abstain
```

### Knowledge Base

| Document ID | Policy | Category |
|-------------|--------|----------|
| DOC-001 | Expense Policy | Expenses |
| DOC-002 | Travel Policy | Travel |
| DOC-003 | Leave Policy | HR |
| DOC-004 | Payment Policy | Payments |
| DOC-005 | IT Security Policy | Security |

Document embeddings are generated during application initialisation and reused across customer requests.

Only the query embedding is generated for each retrieval request.

### Retrieval Optimisation

The Vector Store supports:

- Semantic similarity ranking
- Cosine similarity scoring
- Top-K retrieval
- Configurable relevance thresholds
- Reuse of document embeddings
- Empty-result handling

During manual testing, increasing the relevance threshold helped address unnecessary retrieval of unrelated policy documents.

A production implementation would require a larger evaluation dataset to optimise precision and recall reliably.

## Function Calling

The AI model receives approved tool definitions and generates structured function requests.

The application validates and executes the selected function through the Tool Registry and Tool Executor.

The model never directly executes application code.

### Available Tools

| Tool | Responsibility |
|------|----------------|
| getInvoiceBalance | Retrieve the outstanding balance of an authorised invoice |
| getInvoiceStatus | Retrieve the payment status of an authorised invoice |
| calculateGST | Calculate tax using a supplied rate and tax-exclusive amount |

### Example Function Call

```json
{
    "name": "getInvoiceBalance",
    "arguments": {
        "invoiceId": "INV-101"
    }
}
```

### Example Function Result

```json
{
    "invoiceId": "INV-101",
    "outstandingCents": 500000,
    "outstandingAmount": "AUD 5,000.00",
    "currency": "AUD"
}
```

## AI Agent Execution Workflow

```mermaid
flowchart TD
    Start[Customer Question]
    Model[Model Interaction]
    Check{Interaction state}
    Validate[Validate Call Limits and Deadline]
    Execute[Execute Approved Tools]
    Success{Tool Execution Successful?}
    Results[Return Tool Results to Model]
    Complete[Return Final Answer and Metrics]
    Failure[Terminate Safely]

    Start --> Model
    Model --> Check
    Check -->|Requires action| Validate
    Validate --> Execute
    Execute --> Success
    Success -->|Yes| Results
    Results --> Model
    Success -->|No| Failure
    Check -->|Completed with tool evidence| Complete
    Check -->|Unexpected state or missing evidence| Failure
    Validate -->|Limit exceeded| Failure
```

The agent supports:

- Single-tool execution
- Multiple independent tool requests
- Sequential dependent tool requests
- Dynamic model-directed tool selection
- Controlled execution through a reusable orchestration service

Independent tool requests are currently executed sequentially for simplicity.

### Example Multi-Step Workflow

Customer question:

```text
Retrieve the outstanding balance of invoice INV-101
and calculate an illustrative 10 percent GST on that amount.
```

Execution:

1. Gemini selects getInvoiceBalance.
2. The application retrieves the authorised invoice balance.
3. The balance of 500,000 cents is returned to Gemini.
4. Gemini selects calculateGST using the retrieved amount.
5. The deterministic calculation returns 50,000 cents.
6. Gemini generates the final explanation.

Result:

```text
Outstanding balance: AUD 5,000.00
Illustrative calculated tax: AUD 500.00
Illustrative total: AUD 5,500.00
```

This example demonstrates arithmetic and orchestration, rather than actual tax liability or invoice modification.

## Agent Execution Safeguards

| Safeguard | Implementation |
|-----------|----------------|
| Maximum iterations | Configurable execution-round limit |
| Maximum tool calls | Configurable total workflow call limit |
| Provider timeout | AbortSignal-based request timeout |
| Tool timeout | Promise.race and AbortController |
| Workflow deadline | Remaining execution time calculation |
| Authorisation | Permission-based tool checks |
| Tenant isolation | Invoice lookup scoped to tenant context |
| Tool allowlisting | Centralised Tool Registry |
| Argument validation | Runtime validation of unknown inputs |
| Failure handling | Stop execution when a tool fails |

## Financial Data Accuracy

Financial calculations are performed using deterministic application logic rather than delegating arithmetic entirely to the LLM.

Monetary values are represented using integer cents to reduce common floating-point issues.

For example:

```typescript
const totalCents = 600000;
const paidCents = 100000;

const outstandingCents = totalCents - paidCents;
```

The actual outstanding balance is 500,000 cents, equivalent to AUD 5,000.

During live integration testing, the generation model incorrectly interpreted 500,000 cents as 500,000 dollars.

To reduce this ambiguity:

- Structured tool results retain integer monetary values.
- Human-readable formatted amounts are included.
- Model instructions explicitly identify monetary units.
- Automated tests verify the underlying financial calculation.

This demonstrates the importance of separating tool execution accuracy from LLM generation accuracy.

Formatted outputs reduce interpretation errors but do not guarantee that model-generated responses are correct. Critical financial information should be displayed directly from authoritative structured data.

## Security

The project demonstrates application-level security controls including:

- Environment-based credential management
- Tool allowlisting
- Runtime argument validation
- Permission-based authorisation
- Simulated tenant isolation
- Generic public error messages
- Separation of trusted user context from model-generated arguments
- Data minimisation in tool responses

### Fictional Multi-Tenant Data

| Invoice | Organisation | Payment Status | Outstanding Balance |
|---------|--------------|----------------|---------------------|
| INV-101 | ORG-001 | Partially paid | AUD 5,000 |
| INV-102 | ORG-001 | Paid | AUD 0 |
| INV-103 | ORG-002 | Unpaid | AUD 8,000 |

The demonstration user belongs to ORG-001.

Attempts to access INV-103 are rejected by the application tools.

Nonexistent and cross-tenant invoice lookups intentionally produce equivalent public errors to reduce information disclosure.

The current authenticated identity is simulated. This endpoint is intended only for local demonstration and must not be deployed publicly until proper authentication and authorisation are implemented.

## Software Engineering Principles

### SOLID

- Single Responsibility Principle
- Open-Closed Principle
- Dependency Inversion Principle
- Focused interfaces and separation of concerns

### Design Patterns

| Pattern | Application |
|---------|-------------|
| Adapter | Standardised AI, embedding and agent provider integration |
| Factory | Generation provider creation |
| Registry | Centralised application tool registration |
| Dependency Injection | Provider, service and tool testability |

### Engineering Practices

- Modular architecture
- Separation of application logic from external SDKs
- Runtime input validation
- Automated unit testing
- Test-driven development exercises
- Configurable application behaviour
- Conventional Commits
- Safe error handling
- Measurable performance observations

## Automated Testing

Automated tests use mock providers and fictional records to avoid external API costs and nondeterministic model responses.

### Run Tests

```bash
npm test
```

### Run TypeScript Validation

```bash
npm run typecheck
```

### Test Suite

| Test Suite | Test Cases |
|------------|-----------:|
| AI Gateway | 5 |
| Cosine Similarity | 5 |
| Embedding Provider | 5 |
| Vector Store | 5 |
| RAG Service | 3 |
| Invoice Balance Tool | 6 |
| Invoice Status Tool | 5 |
| GST Calculation Tool | 6 |
| Tool Registry | 5 |
| Tool Executor | 5 |
| Agent Service | 7 |
| Total | 57 |

The current suite is designed to contain 57 tests across 11 test files.

Run npm test to verify the latest execution results.

### Covered Scenarios

- Successful provider responses
- Provider failure handling
- Request timeouts
- Cancellation signals
- Invalid timeout configuration
- Cosine similarity accuracy
- Invalid vector dimensions
- Relevant document retrieval
- Top-K limits
- Relevance threshold filtering
- Document embedding reuse
- RAG empty-result handling
- Invoice balance calculation
- Invoice payment status
- Cross-tenant access rejection
- Permission validation
- Invalid tool arguments
- Duplicate tool registration
- Unknown tool rejection
- Tool execution failures
- Multi-step agent execution
- Agent iteration limits
- Total tool-call limits

## Manual Integration Testing

Real Gemini API integration was manually tested using fictional data.

### Agent API Test Results

| Scenario | Tool Calls | Iterations | Observed Latency | Result |
|----------|-----------:|-----------:|-----------------:|--------|
| Retrieve invoice balance | 1 | 1 | 7,665 ms | Passed |
| Retrieve balance and status | 2 | 1 | 8,222 ms | Passed |
| Retrieve balance and calculate tax | 2 | 2 | 11,321 ms | Passed |
| Cross-tenant invoice request | 1 | Stopped | Not recorded | Correctly rejected |
| Empty question | 0 | 0 | Not recorded | Correctly rejected |

These values are individual manual integration observations and should not be interpreted as average or production performance benchmarks.

## Command-Line Demonstrations

The repository also contains standalone examples for exploring native Gemini function calling and multi-step agent execution.

### Function Calling Demo

```bash
npx tsx tool-demo.ts "What is the outstanding balance of invoice INV-101?"
```

### Invoice Status Demo

```bash
npx tsx tool-demo.ts "Is invoice INV-102 fully paid?"
```

### Multi-Step Agent Demo

```bash
npx tsx agent-demo.ts "What is the outstanding balance and payment status of invoice INV-101?"
```

### Dependent Tool Execution

```bash
npx tsx agent-demo.ts "Retrieve the balance of invoice INV-101, then calculate an illustrative 10 percent GST on that amount."
```

These demonstrations make real Gemini API requests and use fictional financial data.

## Error Handling

| Scenario | Current Behaviour |
|----------|-------------------|
| Invalid request input | HTTP 400 |
| Generation provider timeout | HTTP 504 |
| RAG generation timeout | HTTP 504 |
| Provider failure | Generic gateway error |
| Unknown tool | Structured internal tool error |
| Unauthorised invoice access | Generic tool execution failure |
| Agent execution failure | HTTP 502 |
| Agent demonstration disabled | HTTP 503 |
| Agent execution limit exceeded | Agent execution terminated |
| No relevant RAG documents | Safe insufficient-information response |

More precise typed error handling and HTTP status mapping are planned for future development.

## Current Limitations

This project is an enterprise-inspired learning prototype, not production accounting software.

Current limitations include:

- In-memory knowledge and invoice storage
- Document embeddings regenerated during server startup
- Linear vector similarity search
- Small fictional evaluation dataset
- Simulated authentication
- No production identity provider integration
- No persistent multi-tenant database
- No distributed rate limiting
- No circuit breaker or automatic fallback
- No response caching
- No comprehensive token-budget enforcement
- Cooperative rather than guaranteed cancellation
- Limited agent-specific deadline and malformed-response tests
- No automated HTTP integration test suite
- RAG and tool-based agent workflows currently exposed through separate endpoints
- Limited structured production observability
- Model-generated explanations may still contain inaccuracies

The Interactions API uses provider-side interaction continuity. Production use would require an appropriate data retention, privacy and security assessment.

## Development Roadmap

### Phase 1 — AI Gateway Foundation

- [x] Gemini integration
- [x] Provider abstraction
- [x] Mock provider
- [x] Provider Factory
- [x] Express REST API
- [x] Token monitoring
- [x] Latency monitoring
- [x] Configurable provider timeouts
- [x] Cancellation support
- [x] Automated gateway tests

### Phase 2 — Retrieval-Augmented Generation

- [x] Embedding provider abstraction
- [x] Mock and Gemini embeddings
- [x] Cosine similarity
- [x] In-memory vector store
- [x] Top-K retrieval
- [x] Configurable relevance thresholds
- [x] RAG service
- [x] RAG REST API
- [x] Automated retrieval tests

### Phase 3 — Function Calling and AI Agents

- [x] Tool interface
- [x] Invoice service tools
- [x] Deterministic tax calculation
- [x] Tool Registry
- [x] Tool Executor
- [x] Tool execution timeouts
- [x] Gemini native function calling
- [x] Multiple tool requests
- [x] Multi-step agent orchestration
- [x] Provider-independent agent interface
- [x] Agent Service
- [x] Agent REST API
- [x] Agent test implementation
- [x] Manual integration tests

### Phase 4 — Cloud Infrastructure and CI/CD

- [ ] Docker containerisation
- [ ] Docker Compose
- [ ] AWS deployment architecture
- [ ] IAM and secrets management
- [ ] Terraform infrastructure
- [ ] GitHub Actions CI/CD

### Phase 5 — Scalability and Reliability

- [ ] Request-level dynamic provider routing
- [ ] Model selection strategies
- [ ] Exponential backoff and jitter
- [ ] Provider fallback
- [ ] Circuit breaker
- [ ] Rate limiting
- [ ] Response caching
- [ ] Streaming responses
- [ ] Token and cost budgets

### Phase 6 — Production Quality and Security

- [ ] Persistent vector database
- [ ] Combined RAG and tool-based agent workflows
- [ ] Authentication and authorisation middleware
- [ ] Distributed tenant isolation
- [ ] AI evaluation datasets
- [ ] Retrieval and generation evaluation
- [ ] Prompt injection mitigation
- [ ] Structured logging
- [ ] Distributed tracing
- [ ] Performance and load testing
- [ ] Automated HTTP integration tests

## Project Motivation

This project was developed to explore how AI platforms can combine modern LLM capabilities with established enterprise software engineering practices.

It draws on my professional background in building financial trading applications, configurable product architectures, reusable software components, production reliability improvements and automated testing.

The objective is to build practical experience in developing maintainable, secure and reliable AI-enabled software systems.

## Author

**Nishadi de Zoysa**

Software Engineer | Full Stack Development | AI Engineering

Melbourne, Australia

- LinkedIn: https://www.linkedin.com/in/nishadi-de-zoysa/
- Portfolio: https://nishadide.github.io/

## Disclaimer

This repository is an educational and portfolio project.

All financial records, policy documents, organisations and transactions are fictional. The application is not intended to provide financial or tax advice or to process real financial transactions.

Real financial data should not be submitted to this demonstration.
