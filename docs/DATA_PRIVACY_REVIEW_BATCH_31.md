# Batch 31 — Scientific review data privacy coverage

## Change

The scientific review workflow introduced the local-storage key `bioacademy.scientific-review.v1`. This batch adds that exact key to the privacy center's explicit allowlist so users can inspect its contribution to stored-record totals and delete it through the existing confirmation flow.

The Privacy Center now also discloses that review records, reviewer notes, and revision audit events remain local and are not included in the existing learning-progress backup.

## Safeguards

- The allowlist contains one exact key; no wildcard or broad `bioacademy.*` deletion was introduced.
- Unrelated browser keys remain untouched.
- Scientific review records are intentionally not added to the progress backup because reviewer notes and audit history have a distinct governance lifecycle and need a separately designed export format.
- No remote transmission or account sync was added.

## Tests

The data-governance tests now assert that the scientific review key is listed and deleted, while unrelated third-party data remains intact.

## Limitations

This change does not make local reviewer identities authenticated, does not add encrypted storage, and does not make the event log tamper-evident. The public privacy notice still requires legal review and a real support/contact channel before public release.
