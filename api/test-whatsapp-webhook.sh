#!/usr/bin/env bash
# Simulate Meta WhatsApp Cloud API GET verification & signed POST webhook payload
set -euo pipefail

WEBHOOK_URL="${WEBHOOK_URL:-https://sabil-api.muhamedabufaris.workers.dev/api/webhooks/whatsapp}"
VERIFY_TOKEN="${WHATSAPP_VERIFY_TOKEN:-sabil_wa_verify_change_me}"
APP_SECRET="${WHATSAPP_APP_SECRET:-test_secret}"
FROM_PHONE="${FROM_PHONE:-218910000001}"
MSG_TEXT="${MSG_TEXT:-Build a Libya Tour — I would like to plan a 5-day trip to Leptis Magna and Ghadames for 4 guests.}"

echo "=== 1. Testing GET Webhook Verification ==="
curl -i -s "${WEBHOOK_URL}?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=CHALLENGE_OK_123" | head -n 12
echo ""

echo "=== 2. Testing Signed POST Incoming Message ==="
MSG_ID="wamid.TEST_$(date +%s)"
PAYLOAD=$(cat <<JSON
{
  "object": "whatsapp_business_account",
  "entry": [{
    "id": "WHATSAPP_BUSINESS_ACCOUNT_ID",
    "changes": [{
      "field": "messages",
      "value": {
        "messaging_product": "whatsapp",
        "contacts": [{"profile": {"name": "Test Guest"}, "wa_id": "${FROM_PHONE}"}],
        "messages": [{
          "from": "${FROM_PHONE}",
          "id": "${MSG_ID}",
          "timestamp": "$(date +%s)",
          "type": "text",
          "text": {"body": "${MSG_TEXT}"}
        }]
      }
    }]
  }]
}
JSON
)

SIG="sha256=$(printf '%s' "$PAYLOAD" | openssl dgst -sha256 -hmac "$APP_SECRET" | awk '{print $2}')"
curl -i -s -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-Hub-Signature-256: ${SIG}" \
  -d "$PAYLOAD" | head -n 15
echo ""
