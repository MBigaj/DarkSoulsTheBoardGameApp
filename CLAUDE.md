# Bonfire Ledger — agent guide

Repo for the Dark Souls board game companion: `web/` (frontend; read `web/CLAUDE.md`), `api/` (FastAPI backend), `data/` (fixtures).
Task rules (statuses, branch, commit and PR formats) live in the project doc `claude/task-board.md`.

## Tasks live in ClickUp
- Every task (goal, scope, acceptance criteria, status, comments) is in the ClickUp list "DSTBG Progress" (space DarkSoulsTheBoardGameApp, list ID `901208596525`): https://app.clickup.com/24415137/v/l/li/901208596525
- Look the task up there before starting, and use its text as the spec. The ID is in the branch name: `CU-869fnz04m_FE-20-…` → task `869fnz04m`.
- Status changes and acceptance-criteria ticks happen in ClickUp, not in the repo.

## Never commit
- Images or media (.png .jpg .webp .svg .mp4 …), inlined `data:` images or other binaries. Images are served by the API and the data store (`/images`), not the repo. Only exception: the existing `web/public/favicon.svg`.
- Secrets or personal data: `.env` files, keys, tokens, passwords, credentialed connection strings, email addresses. `.env.example` keeps placeholder values only.

## Review loop (every task)
When the acceptance criteria pass and the checks are green, before the final commit:
1. Run the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`). Pass it the ticket (ID, goal, scope, acceptance criteria), the base branch, and the spec excerpts that apply; it can't read the project docs.
2. Fix every finding it returns, then rerun the checks. If you disagree with a finding, don't fix it silently or drop it: write why under "Review notes" in the PR body.
3. Run a fresh `code-reviewer` again to confirm. Stop at APPROVE, or after 3 rounds; then list what's left under "Open review points" in the PR body.
4. Add to the PR body: `Self-review: <rounds> rounds, <n> findings fixed`.

Only the agent working the task starts the reviewer (subagents can't start subagents). The reviewer never edits; the working agent makes every fix.
