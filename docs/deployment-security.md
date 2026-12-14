# Deployment security

The site is a static bundle deployed to S3. There is no backend and no runtime
npm dependency, so the security work lives in CI/CD and hosting. This document
records the settings the workflows assume.

## 1. GitHub → AWS without long-lived keys (OIDC)

`.github/workflows/deploy.yaml` no longer uses `AWS_ACCESS_KEY_ID` /
`AWS_SECRET_ACCESS_KEY`. It assumes an IAM role through GitHub's OIDC provider.

### Create the OIDC provider (once per account)

- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

### Create the deploy role

Trust policy. Because the job declares `environment: production`, the subject is
scoped to that environment:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:leroyj/grizzly:environment:production",
          "token.actions.githubusercontent.com:ref": "refs/heads/main"
        }
      }
    }
  ]
}
```

Pinning both the environment and the branch is intentional: the environment-scoped
`sub` alone does not constrain which branch may deploy, and IAM Access Analyzer
warns about that. The `ref` condition resolves the warning and keeps the role
limited to pushes to `main`.

Least-privilege permissions policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::grizzly.djoo.org"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::grizzly.djoo.org/*"
    },
    {
      "Effect": "Allow",
      "Action": ["cloudfront:CreateInvalidation"],
      "Resource": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<DISTRIBUTION_ID>"
    }
  ]
}
```

### Configure the repository

- Secret `AWS_DEPLOY_ROLE_ARN`: ARN of the role above.
- Variable `AWS_S3_BUCKET`: bucket name (a secret with the same name is still
  accepted as a fallback).
- Variable `CF_DISTRIBUTION_ID`: CloudFront distribution ID (optional; enables
  cache invalidation).
- Delete the old `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` secrets.

## 2. HTTPS and security headers

S3 static website endpoints cannot send custom headers, so serve the bucket
through CloudFront (with an Origin Access Control and a private bucket) and
attach a Response Headers Policy.

Recommended headers:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
X-Frame-Options: DENY
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

Notes:

- The CSP assumes the production HTML has no inline scripts; Vite emits an
  external module bundle. Apply these headers at CloudFront only, because the
  Vite dev server needs looser rules for HMR.
- Redirect HTTP to HTTPS at CloudFront (`Viewer protocol policy:
Redirect HTTP to HTTPS`).
- Keep the bucket private and grant CloudFront access with an OAC.

## 3. Caching

`index.html` must never be cached long, because it references hashed bundle
names. A stale HTML file pointing at a bundle deleted by `s3 sync --delete`
produces a 403 on the JS asset and a broken page.

The deploy workflow therefore:

- uploads `dist/assets/*` with `Cache-Control: public,max-age=31536000,immutable`
  (Vite hashes these filenames, so they can be cached forever);
- uploads everything else with `public,max-age=3600`;
- uploads `index.html` last with `Cache-Control: no-cache,must-revalidate`;
- invalidates `/*` when the `CF_DISTRIBUTION_ID` repository variable is set.

The current distribution uses the legacy cache behaviour with
`MinTTL=0`, `DefaultTTL=3600`, `MaxTTL=86400`, so `no-cache` on HTML is honoured
and the immutable assets are capped at one day. Raise `MaxTTL` to `31536000` if
you want the full year.

If a deploy ever publishes new assets while browsers still hold an old
`index.html`, invalidate the distribution and hard-reload the page:

```bash
aws cloudfront create-invalidation \
  --distribution-id <DISTRIBUTION_ID> \
  --paths '/*'
```

## 4. Local deploy script

`yarn deploy` mirrors `dist` to S3 with `aws s3 sync --delete`. It uses your
local AWS credentials and is only meant for manual recovery; CI is the normal
deployment path.
