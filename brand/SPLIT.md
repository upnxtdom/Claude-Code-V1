# Splitting the vault into its own repo

The vault is already packaged (`brand/package.json`, name `@domcaldwell/brand`). It can be consumed from here today. Split it out when a **second** repo needs it — not before. A standalone repo you sync by hand is worse than a folder.

I cannot create the GitHub repo from this session; repo creation is outside this session's scope. The commands below are yours to run, and they take about two minutes.

## Option A — git subtree split (recommended, keeps history)

```bash
# 1. Create an empty repo on GitHub named `brand` (no README, no license, no .gitignore)

# 2. From Claude-Code-V1:
git subtree split --prefix=brand -b brand-only
git push git@github.com:upnxtdom/brand.git brand-only:main
git branch -D brand-only

# 3. Replace the folder with a submodule:
git rm -r --cached brand && rm -rf brand
git submodule add git@github.com:upnxtdom/brand.git brand
git commit -m "brand: consume vault as submodule"
```

Every commit that touched `brand/` carries over. The vault's history stays intact.

## Option B — npm package (best when several apps consume it)

After Option A, in the new repo:

```bash
npm version 0.1.0
npm publish --access restricted   # or set up a GitHub Packages registry
```

Then in each consumer:

```bash
npm i @domcaldwell/brand
```

```css
@import '@domcaldwell/brand/sovereignedge';
```

## Option C — leave it here

Entirely valid while `Claude-Code-V1` is the only consumer. The package manifest means Option A or B stays a two-minute job whenever that changes.

**Recommendation: stay on Option C until SovereignEdgeLocal needs the tokens. Then do Option A.** Splitting early buys nothing and costs you a sync step on every change.

## Consuming from another repo without splitting

Quickest path, no submodule, no registry:

```bash
git clone --depth 1 --filter=blob:none --sparse \
  git@github.com:upnxtdom/Claude-Code-V1.git /tmp/bv
cd /tmp/bv && git sparse-checkout set brand
cp -r /tmp/bv/brand ./vendor/brand
```

Fine for a one-off. Not a substitute for a real dependency once two projects need it.
