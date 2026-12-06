---
title: "Echo 1 : Frictionless Static Publishing"
---
<div class="lang-toggle"><a href="/Work/Echo/Echo-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Leaving for the US on December 29.

</div></div>

<div class="en-body" lang="en">

#### Publishing Friction

Notes pile up in Obsidian, yet very few ever reach the outside world. Repetitive chores—copyediting, English translation, static builds, and platform-specific reformatting—stand between writing and publishing. The goal for `W` is simple: I author thoughts and project logs solely in Korean inside Obsidian, and hand publishing, localization, distribution, and analytics over to a pipeline and an agent.

#### Layer 1: Static Publishing and Bilingual Sync

The foundation is a single-column static site on Quartz v5 and GitHub Pages. All distracting widgets are stripped away, leaving only `Who`, `Work`, and `Writing`.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-1-en.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-1-en-dark.png]]

</div>
</div>

Inside the vault, folder location itself defines publication state. Moving a note into `Done` and running the publish script triggers the agent to proofread the Korean text and sync a refined standard English translation into `en`. The pipeline then collects referenced media, and `build-index.mjs` locks in bilingual routes, series links, and immutable publish timestamps before pushing.

Publishing friction is now gone. Yet placing essays on a personal site does not bring readers on its own. Part 2 covers the distribution layer that adapts a single manuscript for platforms and communities across major regions.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Echo/">Echo</a><a class="series-next" href="/en/Work/Echo/Echo-2">Next</a></div>
