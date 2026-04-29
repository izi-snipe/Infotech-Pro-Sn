# Security Spec for Infotech Pro Sn Backend

## Data Invariants
1. `pages`: Read-only for everyone. Editable only by admins.
2. `quotes`: Creation is public. Read/update only by admins.
3. `messages`: Creation is public. Read/update only by admins.

## The "Dirty Dozen" Payloads
1. Create `quote` without required fields.
2. Create `quote` with spoofed status (not 'new').
3. Create `message` with a massive string to exhaust resources.
4. Anon user reads `quotes`.
5. Anon user deletes `quotes`.
6. Anon user edits `pages`.
... etc.
