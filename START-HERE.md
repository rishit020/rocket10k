# Start Here

This folder is the complete context pack for beginning Rocket in Claude Code.
It intentionally contains product and engineering instructions, but no application code yet.
Claude Code will create the application inside this same repository root.

## Final root layout before starting Claude Code

```text
rocket/
├── .gitignore
├── CLAUDE.md
├── CLAUDE-BOOTSTRAP-PROMPT.txt
├── README.md
├── START-HERE.md
└── docs/
    ├── ARCHITECTURE-FUTURE.md
    ├── HANDOFF.md
    ├── PRD.md
    ├── SETUP.md
    ├── STAGES.md
    └── stages/
        ├── stage-0.md
        ├── stage-1.md
        ├── stage-2.md
        ├── stage-3.md
        ├── stage-4.md
        ├── stage-5.md
        └── stage-6.md
```

`CLAUDE.md` must be directly in the repository root. Do not put this pack inside another project subfolder.

## Do this now

1. Extract this ZIP.
2. Rename the extracted folder to `rocket`.
3. Open Terminal in that folder.
4. Initialize Git and make the baseline documentation commit.
5. Open Claude Code from that exact folder.
6. Paste the full contents of `CLAUDE-BOOTSTRAP-PROMPT.txt`.

Commands:

```bash
git init
git branch -M main
git add .
git commit -m "docs: add Rocket product and engineering context"
claude
```

You may connect GitHub before or after Claude completes Stage 0. Do not upload the old planning ZIP or the research document into this repository.

## Important clarification

Claude Code does not need this ZIP uploaded as a chat attachment. It needs the extracted files available in the local folder where Claude Code is running.

The first prompt tells Claude to:

- preserve this documentation
- scaffold the Next.js application in the repository root
- avoid creating a nested application folder
- implement only Stage 0
- validate the result honestly

## Supabase

Claude can begin scaffolding before credentials exist. Create a Supabase development project when requested and place real values only in `.env.local`.
Never paste or commit the service-role key.
