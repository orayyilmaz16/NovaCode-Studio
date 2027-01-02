# Git and GitHub

## Connect your GitHub account
Git tab → **Sign in with GitHub**. It uses the device-code flow: a GitHub page opens with the code prefilled; approve and you are connected. The token is stored with OS encryption. An account is only needed for remote operations: push, pull, fetch, sync and publish branch. Status, staging, commit, branches, diff, history, stash and compare work without connecting one.

## Daily flow
1. **Diff tab:** see changes side by side or inline.
2. **Hunk staging:** stage or unstage only the selected hunk, not the whole file. You can also pick single lines of a block (see below). New, deleted and untracked files only support line selection; it is disabled for binary and non-UTF-8 files (the whole file can still be staged).
3. **Commit:** with nothing staged, the Commit button stages all changes (new files included) with your confirmation and commits. Secret files (`.env`, keys) are never staged.
4. **✦ commit message:** the local model reads the changes and writes a Conventional Commits message. Secret, lock and binary file contents are not sent to the model.
5. **Smart main button** changes with state: Commit → Publish branch → Push ↑N → Pull ↓N → Sync ↑N ↓M.

`Ctrl/⌘+Enter` only commits. A warning shows when the first line exceeds 72 characters; the message draft is kept locally per repository.

A quiet one-line hint also appears when the subject has no type prefix (`feat:`, `fix:` …), ends with a period, or has no blank line before the body. Hints never block a commit.

**Worktrees:** the Git panel has a **Worktrees** section: add a worktree for a new or existing branch (the folder is suggested next to your repo), or remove one. Removal asks for confirmation and never forces: if the worktree has uncommitted changes git refuses. The main worktree and locked ones cannot be removed.


## Branches and history
- Create, delete and push branches and tags
- Merge (resolve conflicts, abort, continue)
- Stash
- Amend or undo the last commit
- **Revert** and **cherry-pick:** buttons appear when you open a commit in history. Both create a new commit and never rewrite history.

## GitHub
Open a PR, publish a repository, see open PR and Actions status.

## Pitfalls
- If a file changes while staging, nothing is applied; refresh and retry.
- Commit is disabled while conflicts exist; resolve them first.

## GitHub repos in the Agent Window

In the Agent Window, the "GitHub" button above the chat box, next to the folder button, lists the repos of your connected GitHub account (private included). Picking one clones it into a folder you choose and opens it as a project; already cloned repos open directly. If GitHub is not connected, use "Connect GitHub" in the menu to sign in.

Clicking a repo does not clone it: the right panel switches to a repo view showing the latest commits (changed files and +/− lines on click) and the folder structure with file sizes. Press "Clone and open" in the panel to open it as a local folder.

## Commit and push in the Agent Window

In the "Changes" tab, tick the files to include, write the message (optionally suggested by the local AI) and press "Commit" or "Commit and push". No need to go to the editor or the GitHub site. Your GitHub account must be connected.

Clicking a file in the repo view does not redirect to GitHub: it opens as a read-only tab in the right-hand viewer (up to 1 MB, binary files are not shown). Use "Clone and open" to edit.

## See also

[Editor and Explorer](Editor-and-Explorer) · [Privacy and Security](Privacy-and-Security) · [Shortcuts](Shortcuts)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Git-ve-GitHub)
<!-- vault:lang:end -->

## Line blame
The status bar shows who last changed the line under the cursor and when ("Name, 3 days ago · commit subject"). Click to copy the short commit hash. The data comes from local `git blame` and is never sent anywhere.

## File history and stash preview
Right-click a file in the explorer and choose **Show file history** to list the commits that changed it in the Git panel; click one to open its diff. Click a stash row to see the files inside it and open a file's diff. All data is local git data.

## Branch comparison
The compare button on the branch row compares two branches (or a remote branch or tag). The panel shows how many commits ahead/behind, the commits in the compared branch that the base lacks, and the files changed since the common ancestor; click a file to open its diff. The swap button flips the direction. Nothing is changed, it is read-only.

## Search and filter in history
The search box in the History section looks in commit messages, author names and hashes (up to 100 characters, treated as plain text). The selector next to it limits the history to one branch, remote branch or tag. Search results are a flat list (no branch lanes). Lists longer than 300 only draw the visible rows; at most 20,000 commits load, use search for older ones. Everything runs on local git, nothing leaves your device.

## Compare two versions
In file history, tick two versions and press **Compare the two selected versions**: the older one opens on the left, the newer on the right.

## Stash management
In the **Stash** section you can create a stash with an optional message (optionally with untracked files), apply it, apply and remove it, rename it (the new name moves to the top) or delete it. Deleting asks for confirmation inside the app. Click a row to list its files, click a file to open the diff.

## Bisect: find the commit that introduced a bug
In **Bug hunt (bisect)** pick a bad commit (has the bug) and a good one (no bug), then press **Start searching**. At each step the project switches to that version: try it and press **Good**, **Bad** or **Skip**. The first bad commit is shown when found; **Finish** returns to the original branch. It will not start while tracked files have unsaved changes.
## Commit type and template
The button next to the commit box writes a Conventional Commits type (feat, fix, docs...) at the start of the message or replaces the existing one. "Insert the project's commit template" adds the file set in `commit.template` (only inside the project or your home folder, up to 16 KB). Your own text is never removed.

## Line-by-line staging and discard
In the **Change blocks** bar of a diff tab, the **Select lines** button next to a block opens its lines as checkboxes. Tick the ones you want, then press **Stage selected lines** (on a staged diff: **Unstage**) or **Discard selected lines**. Discarding changes the file in your working tree and cannot be undone, so it asks first. Keyboard: Space selects, Up/Down move between lines, Ctrl+Enter applies, Esc closes. If the file changed in the meantime or the patch does not fit, nothing is written and the list refreshes. Very large blocks (over 400 lines) can only be handled as a whole block. New/deleted/untracked files have no discard, and secret files (.env, keys) are never staged. If the index and working tree use different line endings (LF/CRLF), a warning shows after the action; the "n lines applied" message stays after the list refreshes.

## Line selection from the diff editor gutter
In a diff tab, small checkboxes appear in the gutter next to changed lines. Click one to select or deselect a line; **Shift+click** selects every line between two clicks. With the keyboard, while the editor is focused: **Space** selects the cursor line, **Shift+Space** selects a range, **Ctrl/Cmd+Enter** applies, **Esc** clears the selection. While a selection exists, the block bar shows **Stage selected lines** (on a staged diff: unstage) and **Discard selected lines**; you can select lines from several blocks at once. Every change of selection is announced to screen readers. In inline view, removed lines cannot be picked from the gutter; use **Select lines** in the block list. Blocks larger than 400 lines list their lines page by page, and your selection is kept across pages.

## Conflict resolver
When a merge, cherry-pick, revert, rebase or stash apply produces conflicts, the conflict section of the Git panel shows a **Resolve conflicts** button. The window lists the conflicting files. In text files you choose **Ours**, **Theirs** or **Both** (and **Base** when available) for each conflict block; the **Three-way** tab shows base, ours and theirs side by side. **Save** writes the file, **Save and stage** also stages it once no block is left open. Binary, deleted, special and secret files only offer **File: ours / theirs**. Before writing, the original file is backed up inside the `.git` folder; a file that still has conflict markers (`<<<<<<<`) is never staged. **Undo all** returns everything you resolved in this session to the original conflict (it asks first). When all are resolved, **Continue operation** makes the commit or finishes the operation; **Abort operation** restores everything to before it started. No data leaves your device.

## More commits in history
The commit graph shows the first 150 commits. **Load more** below it adds older commits 100 at a time (up to 2000). Branch and merge lines continue; this view is read-only.

## Compare with Git HEAD
Right-click a file in the explorer and choose **Compare with Git HEAD**: the HEAD version opens on the left, the current working-tree file on the right. In the **Show file history** list, the compare button next to each commit compares that version with the current file.

## Pull requests (read-only)
With a connected GitHub account, the Git panel's **Pull requests** section lists open PRs; pick one to see changed-file counts, check status, the description and the latest comments. Merging and commenting stay on GitHub.

## Interactive rebase
Git panel → **Interactive rebase**: load the last N commits, then keep, reword, squash/fixup or drop each and reorder with ▲▼. A `nova-backup/...` branch is created first (undo with `git reset --hard <backup>` or `git reflog`). Needs a clean working tree; on a conflict the conflict resolver continues or aborts. Already-pushed commits are marked; force-pushing is up to you.

## PR description draft
**Draft a PR description** (under the commit box) writes a title and description from your branch's committed changes using the local model. You can edit and copy it; nothing is published, and secret files are never sent. Verify the tests yourself.

## Who changed this line, and why?
Right-click a line in the editor and choose "Who changed this line, and why? (AI)". Your local model explains it from git blame, the commit subject and the commit's diff for that file. Nothing leaves your device; the author's name is only shown to the local model.

## AI code review
With local changes and a local model installed, the Git panel shows "Review changes with AI". The model comments on added lines (bug, style, security); comments that do not match the diff are dropped. "Turn into a fix" starts the agent, and edits still need your approval. The diff only goes to your local model.

## AI hint for merge conflicts
In the conflict resolver each block has "AI suggestion" (needs a local model). It summarises what each side does and recommends Ours, Theirs or Both. "Select suggestion" only fills the choice; nothing is written until you confirm. It never writes merged code and is never used on secret files.

## Suggest commit split
With 3 or more changed files and a local model, the Git panel offers "Suggest commit split". Only file paths are sent (no contents; secret files are left out). Each suggested group shows its files; "Stage this group" stages just that group (after asking before it unstages other staged files) and fills in the commit message. Nothing is committed for you.

## Review the agent's changes
After an agent run changed files, the code review panel in the Git panel shows "Review the agent's changes". It reviews only the files the agent touched, with the same read-only local model review; you can hand a finding back to the agent with "Fix". Nothing starts automatically.

- **Push confirmation on the main branch:** pushing directly to the main branch (main/master or the repo's default) shows how many commits will go and asks first; other branches push without asking.

- **Pre-commit secret warning:** if added lines match a key/token/password pattern, the file, line and rule name are listed before commit and you are asked to confirm (the value is never shown, everything stays local). It is not a guarantee; you can still commit.

- **Deleted branch restore hint:** deleting a branch shows its last commit id; create a new branch from that commit to restore it.

- **Git hooks:** the Git hooks section in the Git panel lists the repository hooks read-only; contents are not shown or run.

- **PR files:** the PR detail in the Git panel now also lists changed files with +/- counts (read-only).

- **Single-file stash:** the archive button next to a file in the changes list stashes only that file.

- **Release notes draft:** the branch menu in the Git panel copies a grouped draft of commits since the last tag; review it before publishing.

- **Branch from issue:** the Issues section of the Git panel lists open issues; the branch icon creates a `123-short-name` branch. If the branch starts with a number, PRs get `Refs #123` in the body.

- **Submodules and LFS:** the "Submodules and LFS" section of the Git panel shows submodule status and the LFS patterns in `.gitattributes`, and warns if Git LFS is not installed. It is read-only and changes nothing.
