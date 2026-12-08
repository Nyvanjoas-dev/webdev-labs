# Lab 2 — Git and GitHub: Answers

**Student:** Yvan-joas Noutchogouin · **GitHub:** Nyvanjoas-dev

## Prediction 5a

- After `git init`, `ls -a` shows a new hidden folder, `.git/`. That folder is where Git stores the repository (objects, refs, config).
- `git status` reports *On branch main*, *No commits yet*, and *nothing to commit* — the folder is empty, so Git has nothing to track yet.

## Prediction 5b

After I emptied `README.md`, typed nonsense, and saved, `git restore README.md` put back the last committed content. Only the uncommitted changes were thrown away. This shows that committed work is safe: Git keeps every committed snapshot and can restore it, while work that was never committed is easy to lose.

## Question 5

The staging area lets me choose exactly what goes into the next commit. If I changed three files but only two belong to the feature I just finished, I can `git add` those two and commit a clean, focused snapshot, leaving the third file for a later commit. It also lets me review the changes before saving them, so the history stays readable and each commit means one thing.

## Prediction 8

Before `git pull`, the commit made on GitHub is **not** in the local `git log`, because it exists only on the remote. After `git pull`, the same commit appears in the local history.

## Prediction 9

On `main`, the contact line is **not** there; after `git switch add-contact`, it **is** there. The branch keeps its own changes separate from `main` until it is merged.

## Question 10

Two habits that avoid most conflicts:

1. **Pull before starting and push often.** Everyone works on the latest version instead of on an old copy.
2. **Do not edit the same lines.** Split the work by file or feature, use a branch per feature, merge small changes regularly, and say who is changing what.

## Part 10 — `git log --oneline --graph`

```text
* d354c08 forgotten git ignor
| * c0c506f Add contact line
|/
* d3c5255 Add aline abouot GitHub
* a78602e Ignore system files, dependencies, and temporary files
* 1e20f2b Describe the purpose of the repository
* 1c561f8 Add README
```

<!-- If you complete Part 10 (the merge-conflict merge), replace the block above with the graph that shows the two lines joining. -->
