# CloudGuard AI Engine 🛡️🤖
### Real-Time Event-Driven Cloud Security Log Pipeline & Autonomous Mitigation Playground

A production-grade, event-driven security orchestration platform designed to ingest cloud network infrastructure logs, parse transactions with mathematical type safety, and utilize localized AI heuristics to generate instantaneous boundary containment fixes.

---

## 🏗️ System Architecture & Data Flow

The system operates as a decoupled, asynchronous log ingestion framework processing high-throughput telemetry streams:

1. **Telemetry Generation:** Upstream AWS CloudTrail infrastructures dump raw network and IAM interaction events as multi-tenant JSON footprints into a hardened AWS S3 storage bucket.
2. **Compute & Ingestion Engine:** An asynchronous worker layer running on **AWS ECS Fargate** ingests the stream. A Node.js engine evaluates the data payload under strict pure-functional constraints.
3. **Relational State Storage:** Validated security transactions, risk evaluations, and mitigation paths are logged into an isolated **PostgreSQL** database positioned inside a secure custom VPC private subnet.
4. **Autonomous AI Containment:** High-severity boundary breaches trigger localized context processing models to synthesize operational AWS CLI remediation vectors automatically.
5. **UI Aggregation Layer:** Security operations vectors are polled instantly by a highly responsive **React SPA** distributed globally via **AWS CloudFront** edge points.

---

## 🛠️ Deep Technical Stack Breakdown

### 💻 Backend & Core Functional Architecture
* **Node.js & TypeScript:** Written using modern ECMAScript Module (ESM) standards with strict type validation rules enabled.
* **Functional Programming Framework (`fp-ts`):** Utilizes monadic structures like the `Either` core type to encapsulate and isolate operational runtime exceptions during malformed log analysis. Completely avoids data side-effects.
* **Database Pooling:** Scaled Postgres queries using raw connection pools optimized for fast database ingestion routines.

### 🎨 Frontend Operations Interface
* **React & Vite:** Scaffolding utilizing ultra-fast build pipelines, TypeScript strict component states, and deterministic rendering loops.
* **Tailwind CSS:** Engineered with a minimalist, high-contrast dark design language mirroring leading cloud dev-tools (Datadog, Vercel).

### 🐳 DevOps & Infrastructure Optimization
* **Docker Orchestration:** Multi-stage image architecture built on isolated alpine footprints to significantly shrink runtime vectors and prevent target exposure.
* **GitHub Actions CI/CD:** Continuous Integration pipelines automatically validate syntax, run structural builds, and check type declarations on every unified branch push*

<img width="2134" height="496" alt="PIPELINE" src="https://github.com/user-attachments/assets/33a1935d-655d-4ae2-9364-0a67e4182c05" />

