# Guide inbox and delivery feedback

The Guide conversation checks inbox compatibility independently of encrypted
message loading, so a host can inspect and repair their settings even when old
messages are visible. The public `/api/chat/guide-delivery` endpoint returns only
the worker's normalized `allowedInboxRelays`. It reads the deployed idle-worker
configuration, or `BITCOINWALK_GUIDE_DELIVERY_CONFIG` when configured. Unavailable,
oversized or invalid configuration returns an unavailable state, never readiness.

Inbox discovery distinguishes a missing signed list from an unavailable read.
Repair adds supported web-setup destinations, preserves existing usable relay
choices, asks the host to review the resulting list, checks for concurrent changes,
and requires their signer. The published list is read back before the composer is
reopened. Lists exceeding the browser's twenty-relay bound require client setup.

The sender reports pending signing, relay acknowledgement, or a deferred send.
When the recipient relay has acknowledged but saving the sender copy fails, retry
only saves that copy. These statuses describe this browser's send operation.
They do not expose the worker's private queue, prove a message was read, promise
an AI answer, or change account eligibility. Worker queue inspection remains an
operator diagnostic requiring server permissions.

Public inbox setup and Armada instructions were verified live on 13 December
2026. The production idle-reminder timer was enabled and last ran that day;
its next scheduled scan was 14 December at 10:15 UTC. Per-delivery outcomes were
not available to the non-root deployment account.
