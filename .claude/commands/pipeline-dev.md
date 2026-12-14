---
description: Work on a pipeline task end-to-end — fetch design + tests, implement, submit report
---

**Отвечай пользователю на русском языке** на всех шагах этого флоу: статусы, выводы, вопросы и итоговый отчёт пиши по-русски. Имена инструментов, поля API, идентификаторы стадий и пути к файлам оставляй как есть (английские).

You are implementing a task from the AI Pipeline. The user starts this workflow with a task number (Claude Code: `/pipeline-dev 42`; Codex: `$pipeline-dev 42`; both mean TASK-042), optionally with a project slug first (`/pipeline-dev todo-api 42` or `$pipeline-dev todo-api 42`), or with no number at all (then you pick from the open tasks).

## Workflow map

- [Step 0a — identify the project](#step-0a--which-project-are-you-in-do-this-first)
- [Step 0 — check for rework](#step-0--first-time-or-rework)
- [Steps 1–3 — discover stages, gather context, explore code](#step-1--discover-the-tasks-actual-pipeline)
- [Steps 4–6 — branch, implement, verify](#step-4--create-a-branch)
- [Steps 7–8 — submit and push](#step-7--submit-the-implementation-report)
- [Notes](#notes)

## Step 0a — Which project are you in? (do this FIRST)

One MCP login reaches **all** your projects, so before anything else figure out which project THIS repository belongs to and pass it as `project=<slug>` to every tool call.

1. Get the current repo's remote: run `git remote get-url origin`.
2. Call `pipeline_list_projects` — it returns every project you can access, each with its `slug` and repo URLs.
3. Match the `origin` URL to a project's repo URL → that's your project; remember its **`slug`**.
   - If the user named a project explicitly (`/pipeline-dev <slug> 42`), use that.
   - If nothing matches, or several do, **ask the user which project** — don't guess.
4. From here, pass `project=<slug>` to **every** `pipeline_*` tool call (`pipeline_get_task_stages`, `pipeline_get_artifact`, `pipeline_submit_implementation`, …).

If a task tool works without `project=` (it never says "No project selected"), the session is already pinned to one project — a per-project token or an `X-Pipeline-Project` header — and you may omit `project=`.

If the user gave **no task number**, call `pipeline_list_tasks(project=<slug>)`, show the open tasks, and ask which one to implement.

## Step 0 — First-time or rework?

**Always start here. Skipping this step is the #1 failure mode of this flow.**

Call `pipeline_get_rework_feedback(task_number)` (optionally with `repo=<your repo>`). Two outcomes:

- **"No pending feedback"** → this is a first-time implementation, proceed to Step 1.
- **"⚠️ Task is in rework"** → the reviewer has already seen your previous submission and rejected it with specific issues. **STOP and read every issue.** Each rejection lists:
  - the repo + track it applies to
  - the artifact version that was reviewed
  - the exact problems that must be fixed
  
  When reworking, **you are not "re-submitting a report" — you are fixing the listed issues in the code**. If you can't or won't fix an issue, document the concrete reason in the `deviations` field of the final submit. A submission that acknowledges the issue without fixing it will be rejected again on the next review.

On rework, Steps 1–4 (discover / context / explore / branch) are typically already done — jump to Step 5 with the feedback in hand.

**Found a gap in an already approved stage?** (requirements, design, plan) Don't work around it and don't open a second task: return the task with `pipeline_rollback_to_stage(task_number, target_key="<passed stage key>", comment="<what is wrong>")`. `pipeline_get_task_stages` lists the stages it can return to, or why it can't right now. The stage's approval stays, and its next generation receives your comment. It needs `project.update` (roles `admin` or `pm`) and is refused while a generation or a runner is active on the task.

## Step 1 — Discover the task's actual pipeline

**Pipelines are fully custom per project/task — never assume the classic `1_analysis → 2_design → 3_test_cases → 4_implementation` set exists.** A task may have extra stages, skipped stages, renamed/custom stages, or non-AI stages (manual gates, webhooks).

Call `pipeline_get_task_stages(task_number)` first. It returns the real ordered stages for THIS task, each with:
- `key` — the artifact stage key to pass to `pipeline_get_artifact`
- `kind` — `ai` / `manual_gate` / `webhook` / `shell` / `external_api`
- `role` — ba, sa, qa, dev, …
- stage status (done/current/pending) and artifact status (approved/pending_review/draft/—)

From this list, identify:
- **The implementation stage** — the one with `role=dev`. That's where you submit (Step 7), and everything *above* it is the spec you implement against.
- **The spec** — every APPROVED upstream artifact (analysis, design, architecture, ui/ux, …), not just one "design" stage.
- **Acceptance criteria** — the `role=qa` stage if present.
- **Visual design** — if there's a UI/UX stage (`role=ux_designer`, classically `1_1_ui_ux`), the task likely has approved mockups. You'll pull them in Step 2 and build to match.

## Step 2 — Gather context

Call in parallel:

- `pipeline_project_context(task_number)` — repos, infra, integrations.
- `pipeline_get_artifact(task_number, <key>)` for **each approved upstream stage** from Step 1 — these collectively are the spec you must follow. Convenience shims: `pipeline_get_design(task_number)` resolves to the `role=sa` stage, `pipeline_get_tests(task_number)` to the `role=qa` stage (both fall back to `2_design`/`3_test_cases` on classic pipelines).
- `pipeline_get_mockups(task_number)` — **for any task that touches UI.** Returns the task's *approved* mockups: rendered screenshots (actually look at them) + the source HTML/Tailwind markup + file URLs. `pipeline_get_design` gives the *text* spec; this gives the **visual** — build the UI to match it (layout, spacing, components, states, copy). Pass `include_html=false` to skip the markup when you only need the screenshots. If it returns "no approved mockups", nothing is approved yet — build from the textual spec and don't block on it.

If a required upstream stage shows as not `approved` in Step 1 (still draft/pending_review, or no artifact), the spec isn't ready. Stop and tell the user which stage needs approval first — don't implement against an unapproved or missing spec.

## Step 3 — Explore the code

For "why was this done?" and "how do we do things here?", consult documentation
and Wiki before implementing:
- `pipeline_search_docs(query, project)` searches repository, generated, external
  and uploaded documentation together.
- `pipeline_get_project_doc(chunk_id, project)` reads the full uploaded-document
  fragment using its id from search. Repository fragments are already returned whole.
- `pipeline_wiki_pages(kind, project)` lists Wiki slugs and titles, optionally by kind.
- `pipeline_search_wiki(query, project)` finds business rules, decisions and module purpose.
- `pipeline_get_wiki_page(slug, project)` reads a page; follow `[[slug]]` references
  with subsequent calls.

For "how is it implemented in code?", use `pipeline_search_code`. Pass the selected
`project` to every tool; omit it only for a project-pinned session. Retrieved
knowledge supplies context and does not replace the task's approved artifacts.

Use `pipeline_search_code(query)` / `pipeline_search_with_deps(query)` / `pipeline_find_usages(name)` / `pipeline_repo_structure(repo_name)` to locate the files you'll touch. Don't guess paths — search for them.

## Step 4 — Create a branch

Name it `task/TASK-NNN` (or `task/TASK-NNN-short-slug`). When the first push hits this branch, the pipeline auto-creates a PR with the design/test-cases checklist. If you use a different pattern, the auto-PR won't fire.

## Step 5 — Implement

**First-time:** write the code to implement the design. Stick to the design — if you find a reason to deviate, note it in the `deviations` field at submit. Keep changes focused; don't refactor adjacent code unless the design says to.

**Rework:** you already have issues from `pipeline_get_rework_feedback` in Step 0. For each issue, make a real code change that addresses it. Ground each fix in actual files (read them with the Read tool, then edit — use the `pipeline_search_*` tools to locate paths first). Don't just add a note to the implementation report — the reviewer is evaluating *the code on the branch*, not the narrative. When done, list each fix in the `summary` field referencing the original issue wording.

## Step 6 — Verify against test cases (and mockups)

Walk through each TC from the `role=qa` stage (via `pipeline_get_tests` or `pipeline_get_artifact`). Make sure your implementation satisfies each one. If a TC is ambiguous, resolve it now — don't punt to review. If the task has no QA stage in its pipeline, verify against the acceptance criteria embedded in the design/upstream artifacts instead.

**Visual check (UI tasks).** If you pulled mockups in Step 2, confirm the result actually matches them — don't ship UI you haven't looked at. Render the screen you changed (run the app / its dev server, or drive it with the Playwright MCP tools / `npx playwright`), screenshot it, and compare against the mockup screenshot: layout, spacing, components, every state (empty / loading / error), and copy. Fix divergences before submitting; if something intentionally differs from the mockup, say so in `deviations`. If you genuinely can't render it, at least diff your markup against the mockup's HTML.

## Step 7 — Submit the implementation report

Call `pipeline_submit_implementation(task_number, summary, files_changed, repo?, track?, pr_url?, commit_sha?, test_results?, deviations?, force_oversize?)`:

- `summary` — what was done, key decisions.
- `files_changed` — array of repo-relative paths, e.g. `["app/api/tasks.py", "app/workers/git_worker.py"]`.
- `repo` — **required when the task touches multiple repos.** The name of the repo this report covers (e.g. `"backend"`, `"frontend"` — match `pipeline_repo_structure()`). The PR lands in `task_prs` keyed by this repo; the reviewer sees one row per repo.
- `track` (optional) — override for the `task_prs` track label (`"frontend"`, `"backend"`, `"mobile"`, `"infra"`). Defaults to the repo's language mapping; only set it when one repo spans multiple tracks.
- `pr_url` (strongly preferred) — URL of the PR you pushed. Stored against the repo if `repo` is set. Must be a real `/pull/<number>` URL — the `/pull/new/<branch>` create-redirect placeholder is rejected.
- `commit_sha` (optional) — head commit the report describes.
- `test_results` (optional) — pytest / npm test output or a short summary per TC.
- `deviations` (optional) — if anything diverged from the technical design, explain why.
- `force_oversize` (optional) — bypass the file-size decomposition gate. The submit is **rejected** if any file in `files_changed` exceeds the per-project size threshold; split the file along natural seams and resubmit. Only set `force_oversize=true` for legitimate exceptions (generated code, vendored blobs) and justify it in `deviations` — the reviewer sees a visible warning.

This creates an implementation artifact (the `role=dev` stage, classically `4_implementation`) the reviewer will look at alongside the PR. For multi-repo tasks each repo submits its own report — the reviewer waits for all of them before approving.

## Step 8 — Push

Push your branch. The pipeline's GitHub webhook will:
1. Reindex the repo
2. Open a PR whose body contains the change request summary, design highlights, and a `- [ ]` checklist from the test cases
3. Store the PR URL on the task

When the reviewer leaves comments on the PR, they sync into the task's implementation artifact comments automatically.

## Notes

- Don't approve your own artifacts — that's the reviewer's job.
- The stage keys are **not fixed** — always get them from `pipeline_get_task_stages(task_number)`, then pull content with `pipeline_get_artifact(task_number, <key>)`. On a classic pipeline the keys are `1_analysis`, `1_1_ui_ux`, `1_5_architecture`, `2_design`, `2_5_design_verification`, `3_test_cases`; a custom pipeline may differ.
- Some stages are non-AI (`kind` = `manual_gate` / `webhook` / `shell` / `external_api`) and have no artifact to read — don't try to implement against those; they gate or automate the flow.
- For UI work, `pipeline_get_mockups(task_number)` is the source of truth for *how it should look*; the design/spec artifacts are the source of truth for *what it should do*. Use both, and only the **approved** mockups are returned — pending/rejected ones are intentionally withheld.
- `pipeline_submit_implementation` creates a new artifact version each time it's called — rerun it if the summary needs updating.
