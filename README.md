# Permissions Explorer

Interactive visualizer for the **Permissions dev** test company — its user hierarchy and
which users can view which accounts. Data is a hardcoded snapshot of the Confluence page
"Testing Environment - 'Permissions dev' company".

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the access rules
npm run build    # static production build
```

## How it works

- **Click an account** → highlights every user who can view it and lists them in the side
  panel, grouped by reason (assigned: owner/team-member, vs full-access).
- **Click a user** → highlights every account that user can view.
- **Profile filter chips** dim users by permission profile.
- **Show manager hierarchy** overlays the reporting tree (dashed grey edges).

## Access rule

A user views an account if their profile is **Full Account Access**, OR they are the
account **owner / team member**. Manager rollup is not part of the rule (hierarchy is
visual only). See `src/domain/access.ts` — the single source of truth, covered by
`src/domain/access.test.ts`.

## Updating the data

Edit `src/data/seed.ts` to match the Confluence page. That's the only data file.
