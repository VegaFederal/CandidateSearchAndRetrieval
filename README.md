# CSAR: Cleared Candidate Resume Database

Internal, access-controlled, searchable database of TS-cleared candidate resumes. Recruiters bulk-upload historical resumes, the system extracts name, contact, location, clearance, skills, and work history, and recruiters search with relevance-ranked results. Phase 2 (ATS and public job board) reuses the same API and data model.

Full scope, requirements, data model, and timeline: [REQUIREMENTS.md](REQUIREMENTS.md).

## Status

The development upload endpoint issues five-minute presigned addresses. It has no sign-in or malware checks. Use synthetic files only. Deploy the shared storage stack before the application.

## Target architecture (Phase 1)

```mermaid
flowchart LR
    web["Recruiter web app"] --> api
    bulk["Admin bulk import"] --> api
    board["Public job board (Phase 2)"] -.-> api
    api["API service<br/>SSO and roles, search and ranking, audit log"]
    api -->|queues new files| worker["Ingestion worker<br/>malware scan, text extraction and OCR,<br/>field and skill extraction"]
    api --> stores
    worker --> stores
    subgraph stores["Encrypted data stores"]
        files[("File storage")]
        pg[("PostgreSQL")]
        idx[("OpenSearch")]
    end
```

| Layer                   | Choice                                             |
| ----------------------- | -------------------------------------------------- |
| Front end               | React, TypeScript                                  |
| API and worker          | Python (FastAPI), Celery with Redis or cloud queue |
| Text extraction and OCR | Apache Tika, Tesseract                             |
| Field extraction        | Rules and skills dictionary, spaCy                 |
| Database                | PostgreSQL                                         |
| Search                  | OpenSearch                                         |
| File storage            | Encrypted object storage (S3)                      |
| Sign-in                 | SSO via company IdP (Entra ID or Okta)             |
| Deployment              | Docker containers, CI-built                        |

## Repository layout

| Path                             | Contents                                                          |
| -------------------------------- | ----------------------------------------------------------------- |
| `infrastructure/cloudformation/` | `main-template.yaml` and nested stacks in `templates/`            |
| `src/lambda/example-function/`   | Python Lambda issuing presigned uploads to Incoming               |
| `src/frontend/sandbox/`          | Dev-only React application                                        |
| `src/frontend/shared/`           | Vega assets, Manrope fonts, theme and common control styles       |
| `scripts/compute-deploy-name.sh` | Deterministic per-branch resource name                            |
| `scripts/org-defaults.env`       | Default region, VPC, and subnet IDs                               |
| `config/project-config.json`     | Settings read by every workflow                                   |
| `.github/workflows/`             | `main.yml`, `pull-request.yml`, `manual-destroy.yml`              |
| `.github/actions/`               | Composite actions: `destroy-cloudformation`, `destroy-serverless` |
| `docs/`                          | Architecture and deployment docs                                  |

## Local development

Use Node.js 24 to match the frontend workflows.

Run `npm ci` once, then use `npm run dev:sandbox` to start the static UI.
Run `npm run build:sandbox` before `npm run preview:sandbox` to preview the compiled site.
The shorter `dev`, `build`, and `preview` scripts default to the sandbox.

Future admin and public sites will live in `src/frontend/admin/` and
`src/frontend/public/` with separate build outputs. Keep application-specific
components in each site and reusable assets and styles in `src/frontend/shared/`.

```bash
npm ci
npm run lint        # eslint .
npm run format      # prettier --check .
npm run format:fix  # prettier --write .
```

CloudFormation lint (matches CI):

```bash
pip install cfn-lint
cfn-lint $(find infrastructure/cloudformation -name '*.yaml')
```

## CloudFormation

`main-template.yaml` deploys three nested stacks. Templates are uploaded to S3 and referenced by `TemplateURL`.

**Parameters**

| Parameter        | Description                                       |
| ---------------- | ------------------------------------------------- |
| `Environment`    | `dev`, `test`, or `prod`. Pipeline passes `dev`.  |
| `VpcId`          | Existing company VPC                              |
| `TemplateBucket` | S3 bucket holding nested templates and Lambda zip |
| `DeploymentName` | Per-branch resource prefix (see Naming)           |

**Nested stacks**

| Stack                 | Template               | Resources                                                                                                       |
| --------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `SecurityGroupsStack` | `security-groups.yaml` | `WebServerSecurityGroup` (80/443 inbound). Exported, not attached to any resource yet.                          |
| `ApiStack`            | `api.yaml`             | Python 3.13 Lambda, execution role, log group, and `POST /api/uploads` with auto-deploy                         |
| `StaticWebsiteStack`  | `static-website.yaml`  | S3 bucket (AES256, versioned), CloudFront with OAC, default behavior to S3, `/api/*` behavior to the API origin |

**Stack outputs:** `WebsiteBucketName`, `CloudFrontDistributionDomainName`, `WebsiteUrl`, `ApiEndpoint`, `WebServerSecurityGroupId`.

Manual deploy:

```bash
aws cloudformation deploy \
  --template-file infrastructure/cloudformation/main-template.yaml \
  --stack-name <deployment-name> \
  --parameter-overrides \
    Environment=dev \
    VpcId=<vpc-id> \
    TemplateBucket=<bucket> \
    DeploymentName=<deployment-name> \
  --capabilities CAPABILITY_NAMED_IAM
```

Nested templates must be in `s3://<bucket>/templates/` and the Lambda zip at `s3://<bucket>/lambda/example-function.zip` first. Normally the pipeline does this.

## CI/CD

### Workflows

| Workflow             | Trigger                                                             | Jobs                                                                                                 |
| -------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pull-request.yml`   | PR to `main`                                                        | lint (ESLint, Prettier), security-scan (Trivy), infrastructure-validation (cfn-lint, Checkov), build |
| `main.yml`           | Push (except `dependabot/**`), PR closed to `main`, manual dispatch | `lint` then `deploy` on push or dispatch `deploy`; `cleanup` on merged PR or dispatch `cleanup`      |
| `manual-destroy.yml` | Manual dispatch                                                     | Destroys `dev` or `prod` after typing `DESTROY`; runs in the matching GitHub Environment             |

### Deploy (`main.yml`)

1. `lint`: `npm run lint`, `npm run format`, `cfn-lint`. Failure blocks deploy.
2. Read `config/project-config.json` (`infraType`, `applicationType`, `vpcId`).
3. Compute `DEPLOY_NAME` and build the developer sandbox with `npm run build:sandbox`.
4. Create `${DEPLOY_NAME}-templates-<timestamp>` bucket; upload nested templates and the zipped Lambda.
5. `aws cloudformation deploy` with `CAPABILITY_NAMED_IAM`.
6. Sync only `dist/sandbox/` to the website bucket, invalidate CloudFront and print the site URL.
7. If `applicationType` is `serverless`, run `serverless deploy`. It is empty in this repo, so the step is skipped.

### Cleanup

Runs when a PR to `main` is merged, or on manual dispatch with `action: cleanup`. It recomputes `DEPLOY_NAME` from the PR head branch, destroys the Serverless stack (if used), empties the website and template buckets, deletes the CloudFormation stack, then deletes the merged branch (PR trigger only).

### Naming

`scripts/compute-deploy-name.sh <repo> <branch>` returns `<repo[:8]>-<branch-slug>-<sha256(branch)[:8]>`, max 24 characters. Prod is `<repo[:8]>-prod`. The CloudFormation stack, nested-stack resources, and S3 buckets all use it, so deploy and destroy derive the same name independently.

### Concurrency and permissions

- `main.yml` and `manual-destroy.yml` (dev) share the concurrency group `deploy-<branch>` with `cancel-in-progress: false`.
- `pull-request.yml` cancels superseded runs per PR.
- Default `permissions: contents: read`. `security-scan` adds `security-events: write`; `cleanup` adds `contents: write`.

### Configuration

`config/project-config.json`:

| Key               | Used for                                                                     |
| ----------------- | ---------------------------------------------------------------------------- |
| `infraType`       | `cloudformation`                                                             |
| `applicationType` | `serverless`, `container`, `ec2`, or empty. Empty skips the app-layer steps. |
| `awsRegion`       | Region metadata                                                              |
| `vpcId`           | Passed to the stack as `VpcId`                                               |
| `subnetIds`       | Not used by any current step                                                 |

Repository secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, optional `AWS_REGION` (default `us-east-1`). GitHub Environments `dev` and `prod` are used by `manual-destroy.yml`.

## Docs

- [REQUIREMENTS.md](REQUIREMENTS.md)
- [docs/deployment/ci-cd-pipeline.md](docs/deployment/ci-cd-pipeline.md)
- [docs/architecture/best-practices.md](docs/architecture/best-practices.md)
- [docs/architecture/vpc-integration.md](docs/architecture/vpc-integration.md)
- [infrastructure/cloudformation/README.md](infrastructure/cloudformation/README.md)
