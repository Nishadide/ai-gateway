\# AI Gateway



An incremental AI platform engineering project exploring centralised LLM integration, reusable architecture, observability, reliability and cost optimisation.



\## Current implementation



\- Google Gemini API integration using Node.js and TypeScript.

\- Secure API credential configuration through environment variables.

\- Input, output and total token monitoring.

\- End-to-end response latency measurement.

\- Initial prompt optimisation and performance experiments.



\## Technology stack



\- Node.js

\- TypeScript

\- Google GenAI SDK

\- dotenv

\- tsx



\## Getting started



1\. Clone the repository.

2\. Run `npm ci`.

3\. Copy `.env.example` to `.env`.

4\. Configure your Gemini API key.

5\. Run `npx tsx index.ts`.



\## Initial performance experiment



| Metric | Baseline | Optimised prompt |

|---|---:|---:|

| Input tokens | 8 | 11 |

| Output tokens | 826 | 57 |

| Total tokens | 834 | 68 |

| Latency | 5,820 ms | 7,337 ms |



Prompt optimisation reduced total token consumption by 91.8%. However, latency increased, demonstrating the need for repeated benchmarking before drawing performance conclusions.



\## Roadmap



\- \[x] Gemini API integration

\- \[x] Token and latency monitoring

\- \[x] Initial prompt optimisation experiment

\- \[ ] REST API gateway using Express

\- \[ ] Provider abstraction and adapter pattern

\- \[ ] Multi-provider routing

\- \[ ] Retry and fallback mechanisms

\- \[ ] Circuit breakers

\- \[ ] Authentication and rate limiting

\- \[ ] LLM evaluation

\- \[ ] Automated testing

\- \[ ] React observability dashboard

\- \[ ] Docker and CI/CD



\## Author



Nishadi de Zoysa — Software Engineer

