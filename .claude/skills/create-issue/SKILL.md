---
name: create-issue
description: Turn a rough idea, change or bug into a well-specified GitHub issue for Path of Tower, asking clarifying questions first. Use whenever the user wants to create, write, file, draft or plan an issue or ticket, says something like "I want the game to...", "let's add...", or "X is broken" and wants it handed to the agent, or wants a bigger feature broken into issues.
---

# Create an issue

The issue becomes the whole brief for an automated agent (`.github/workflows/agent-loop.yml`) that implements it, and for a second one that reviews the result against it. Neither can ask the user anything. A gap in the issue becomes a guess in the game, so settle the gaps now, while the user is here.

## 1. Look before asking

- Read `CLAUDE.md` and the code the idea touches, so you don't ask what the code already answers.
- Run `gh issue list --state open --json number,title,labels,body` and `gh pr list --state open --json number,title,headRefName` as two separate plain commands. Look for duplicates, and for unmerged work this depends on.
- Check that the groundwork exists. If the idea needs something the game lacks, such as selling towers before they can be placed, say so and offer to write that issue first.
- For a bug, trace the cause in the code. Reproduce it if that is quick.

## 2. Ask what you need to know

Ask only when different answers would lead to a noticeably different game. If the idea is already clear, skip the questions.

- Use the AskUserQuestion tool, with up to 4 questions at a time. Offer concrete options, put your recommendation first, and say what each choice means for the player.
- Hold the draft until the answers are in. A finished-looking draft built on guesses invites a quick yes to things the user never chose.
- Ask about the game, not the code. Decide technical details yourself from `CLAUDE.md`.
- If an answer opens a new important question, ask again. Two rounds is usually plenty; then pick sensible defaults and list them as assumptions in the draft.

Gaps that often matter:

- **Rules and numbers:** costs, damage, ranges, timing, limits, how effects stack
- **Player's view:** how it is triggered, what is shown, how it is cancelled
- **Edge cases:** not enough gold, invalid spot (on the road or another tower), paused, between waves, target dies mid-shot, game over
- **Interactions:** existing towers, modifiers, enemies, waves
- **Bugs:** steps, expected against actual result, whether it happens every time

If you see a simpler or more fun version of the idea, suggest it in a sentence. The user decides.

## 3. Check the size

One issue should be one pull request that can be played and tested on its own. If the idea is bigger, propose a split in build order, each part leaving the game working, and agree on it before drafting.

## 4. Draft it and get approval

Show the full title and body of each issue and wait for the user's go-ahead, because the repository is public and the text drives real work. Leave out private details.

The agent receives text only, so describe any screenshot in words. It also cannot edit `.github/`, so offer to make workflow changes directly instead.

Feature, titled `[Feature] <what the player can do>`, label `feature`:

```markdown
### What to build
What changes for the player and why, in a few sentences.

### Behavior
The rules, numbers and edge cases that were decided.

### Acceptance criteria
- [ ] Specific and checkable, one behavior each

### Tests
The rules to cover with unit tests, and the flows to cover with integration tests.

### Out of scope
Nearby things the agent should not build.

### Context
Relevant files, dependencies (`Depends on #N`), and assumptions made.
```

Bug, titled `[Bug] <what goes wrong>`, label `bug`:

```markdown
### What is broken
### Steps to reproduce
### Expected behavior
### Acceptance criteria
- [ ] Includes a test that fails without the fix
### Context
Likely cause and files, marked as confirmed or suspected.
```

Leave out sections that would be empty. Write criteria that can be judged true or false: "Selling refunds 70% of the cost, rounded down", not "Selling feels fair". Say what should happen rather than how to code it, unless the user decided the how.

## 5. Create it

Write the body to a temporary file outside the repository and run `gh issue create --title ... --label ... --body-file ...`. Create split issues in build order so later ones can reference earlier numbers. Share the links.

The `agent` label starts the implementation, so add it only when the user says to. After creating the issue, ask whether to start it now. First point out any unmerged pull request or open dependency it needs: the agent works from `master` and won't see unmerged code. For split issues, start only the first one.
