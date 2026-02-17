# Specification

## Summary
**Goal:** Replace Internet Identity admin gating with a single-admin email/password authentication flow for all `/admin` routes, including first-time admin setup and session-based authorization.

**Planned changes:**
- Frontend: Replace Internet Identity-based admin route guarding with an email/password login experience for all `/admin` routes, including login/logout UI and clear English error states.
- Frontend: Add a first-time Admin Setup flow on `/admin` to configure the single admin email and password when no admin is yet configured; hide setup once configured.
- Frontend: Update admin navigation visibility (e.g., “Admin” link in the header) to reflect the new email/password admin session state instead of Internet Identity.
- Backend: Add single-admin support including (1) an API to check whether an admin is configured, (2) a login API that returns a session/token, and (3) server-side authorization checks that protect all admin-only operations using that session/token.
- Backend: Enforce single-admin-only behavior so no backend API can create or configure a second admin account.

**User-visible outcome:** Visiting `/admin` while logged out shows an email/password login (or a one-time setup form if no admin exists yet). After logging in, the admin can access existing admin pages (dashboard, offers, posts, analytics). Logging out removes access, while public pages remain accessible without login.
