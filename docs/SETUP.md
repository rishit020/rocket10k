# Repository Setup

## Prerequisites

- macOS Terminal
- Git
- Node.js
- Claude Code installed and authenticated
- a GitHub account
- a Supabase account

A Supabase project is useful during Stage 0, but Claude can begin the application scaffold before credentials are available.

## 1. Extract the bootstrap pack

Extract `rocket-claude-bootstrap.zip` and rename the resulting folder to `rocket`.

The root must contain:

```text
rocket/
├── .gitignore
├── CLAUDE.md
├── CLAUDE-BOOTSTRAP-PROMPT.txt
├── README.md
├── START-HERE.md
└── docs/
```

Do not put this folder inside another empty `rocket` folder. `CLAUDE.md` must be at the root where Claude Code runs.

## 2. Initialize Git

From the repository root:

```bash
git init
git branch -M main
git add .
git commit -m "docs: add Rocket product and engineering context"
```

Create a private GitHub repository named `rocket`, then connect and push when ready:

```bash
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## 3. Open Claude Code

From the same repository root:

```bash
claude
```

Paste the entire contents of `CLAUDE-BOOTSTRAP-PROMPT.txt`.

Claude must create the application in the current repository root. It must not create a nested app directory.

## 4. Create Supabase development credentials

When needed, create a Supabase development project and place real values in `.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

`.env.example` contains variable names only. Never commit `.env.local` or paste the service-role key into documentation, chat, screenshots, issues, or source code.

## 5. Expected Stage 0 validation

Claude should run the scripts it creates, including:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

It should also apply or validate the SQL migration and test Row Level Security when the development environment permits it.

## What not to add

Do not combine this pack with:

- the old planning ZIP
- the old `CLAUDE.md`
- the old stage documents
- `RESEARCH.md`
- an independently scaffolded Next.js application

Conflicting instructions and duplicate application roots will make Claude's work less reliable.
