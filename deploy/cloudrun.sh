#!/usr/bin/env bash
# Deploys the MCP server to Google Cloud Run. Prints every command first; nothing runs without --apply.
#
#   ./deploy/cloudrun.sh --project my-gcp-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/          # print
#   ./deploy/cloudrun.sh --project my-gcp-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/ --apply  # run
#
# Why Cloud Run: it runs a container from source, scales to zero, gives you https, and your MCP server is stateless.
# Any container host works (Fly.io, Render, Railway, ECS, Kubernetes): build the Dockerfile and set the same env vars.
set -euo pipefail

PROJECT="" URL="" ISSUER="" REGION="us-central1" SERVICE="acme-mcp" APPLY=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project) PROJECT="$2"; shift 2 ;;
    --url) URL="${2%/}"; shift 2 ;;
    --issuer) ISSUER="$2"; shift 2 ;;
    --region) REGION="$2"; shift 2 ;;
    --service) SERVICE="$2"; shift 2 ;;
    --apply) APPLY=1; shift ;;
    *) echo "Unknown flag $1" >&2; exit 2 ;;
  esac
done
[[ -n "$PROJECT" && -n "$URL" && -n "$ISSUER" ]] || { echo "Need --project, --url and --issuer." >&2; exit 2; }

run() {
  printf '+ %s\n' "$*"
  if [[ "$APPLY" == 1 ]]; then "$@"; fi
}

echo "# 1. APIs"
run gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com --project "$PROJECT"

echo "# 2. The card-token secret (created once; never printed)"
if [[ "$APPLY" == 1 ]] && ! gcloud secrets describe acme-card-secret --project "$PROJECT" >/dev/null 2>&1; then
  openssl rand -base64 48 | tr -d '\n' | gcloud secrets create acme-card-secret --project "$PROJECT" --data-file=-
else
  echo "+ openssl rand -base64 48 | gcloud secrets create acme-card-secret --project $PROJECT --data-file=-"
fi

echo "# 3. Build from source and deploy"
# --allow-unauthenticated: Cloud Run lets the request in, and the server's own OAuth check decides who it is.
# --max-instances=1: confirmations and card tokens are kept in memory unless UPSTASH_REDIS_REST_URL/TOKEN are set
#   (src/grants.ts). Set those before raising it.
run gcloud run deploy "$SERVICE" \
  --project "$PROJECT" --region "$REGION" --source . \
  --allow-unauthenticated \
  --min-instances 0 --max-instances 1 --memory 512Mi --cpu 1 --timeout 120 \
  --set-env-vars "AUTH_MODE=oidc,PUBLIC_URL=$URL,OIDC_ISSUER=$ISSUER" \
  --set-secrets "CARD_SECRET=acme-card-secret:latest"

echo "# 4. Point your domain at it (or use the run.app URL as PUBLIC_URL)"
run gcloud beta run domain-mappings create --service "$SERVICE" --domain "${URL#https://}" --region "$REGION" --project "$PROJECT"

echo "# 5. Smoke checks"
echo "curl -fsS $URL/health"
echo "curl -fsS $URL/.well-known/oauth-protected-resource"
echo "curl -i -X POST $URL/mcp   # expect 401 with a WWW-Authenticate resource_metadata header"
