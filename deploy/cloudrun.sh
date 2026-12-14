#!/usr/bin/env bash
# Plan by default. Supply Secret Manager names only, never secret values.
set -euo pipefail
cd "$(dirname "$0")/.."
PROJECT="" URL="" ISSUER="" REGION="us-central1" SERVICE="acme-mcp" APPLY=0
API="" API_SECRET="" ACCOUNT="" CATALOG=company CARD_SECRET_ID=acme-card-secret
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project) PROJECT="$2"; shift 2 ;;
    --url) URL="${2%/}"; shift 2 ;;
    --issuer) ISSUER="$2"; shift 2 ;;
    --region) REGION="$2"; shift 2 ;;
    --service) SERVICE="$2"; shift 2 ;;
    --service-account) ACCOUNT="$2"; shift 2 ;;
    --api-url) API="${2%/}"; shift 2 ;;
    --api-secret) API_SECRET="$2"; shift 2 ;;
    --card-secret) CARD_SECRET_ID="$2"; shift 2 ;;
    --demo) CATALOG=demo; shift ;;
    --apply) APPLY=1; shift ;;
    *) echo "Unknown flag. See docs/deploy.md." >&2; exit 2 ;;
  esac
done
fail() { echo "$1" >&2; exit 2; }
[[ -n "$PROJECT" && -n "$URL" && -n "$ISSUER" ]] || fail "Need --project, --url and --issuer."
[[ "$URL" =~ ^https://[a-zA-Z0-9.-]+$ && "$ISSUER" =~ ^https://[a-zA-Z0-9.-]+(/[a-zA-Z0-9._/-]*)?$ ]] || fail "Check HTTPS origin and issuer."
[[ "$CARD_SECRET_ID" =~ ^[a-zA-Z0-9_-]+$ ]] || fail "Expected the signing secret name."
VARS="AUTH_MODE=oidc,MCP_CATALOG=$CATALOG,PUBLIC_URL=$URL,OIDC_ISSUER=$ISSUER"
SECRETS="CARD_SECRET=$CARD_SECRET_ID:latest"
if [[ -n "$API" || -n "$API_SECRET" ]]; then
  [[ "$CATALOG" == company && "$API" =~ ^https://[a-zA-Z0-9.-]+$ && "$API_SECRET" =~ ^[a-zA-Z0-9_-]+$ ]] || fail "Provide both --api-url (HTTPS origin) and --api-secret (secret name) in company mode."
  VARS="$VARS,COMPANY_API_URL=$API"
  SECRETS="$SECRETS,COMPANY_API_TOKEN=$API_SECRET:latest"
fi
run() {
  printf '+ '; printf '%q ' "$@"; printf '\n'
  if [[ "$APPLY" == 1 ]]; then "$@"; fi
}
# Secrets must already exist and the runtime service account must have access.
set -- gcloud run deploy "$SERVICE" --project "$PROJECT" --region "$REGION" --source . \
  --allow-unauthenticated --min-instances 0 --max-instances 1 --memory 512Mi --cpu 1 --timeout 120 \
  --update-env-vars "$VARS" --update-secrets "$SECRETS"
if [[ -n "$ACCOUNT" ]]; then set -- "$@" --service-account "$ACCOUNT"; fi
run "$@"
echo "Route $URL to the service, then run pnpm smoke $URL/mcp"
