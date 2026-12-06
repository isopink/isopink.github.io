---
title: "Echo 3 : Consistency Gates and Attribution"
---
<div class="lang-toggle"><a href="/Work/Echo/Echo-3">KR</a></div>

<div class="home-notice"><div class="notice-text">

Leaving for the US on December 29.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Echo/Echo-2">Previous</a></p>

<div class="en-body" lang="en">

#### The Trap of Asynchronous Deployment

A static site is not live the instant `git push` completes. Calling external social APIs before GitHub Actions finishes building causes crawlers to hit `404` responses or cache stale thumbnails. Conversely, showing social approval prompts on every typo fix makes routine publishing tedious. Site deployment and external distribution are therefore decoupled behind two gates.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-3-en.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-3-en-dark.png]]

</div>
</div>

#### Gates and Idempotent State

The first gate polls the target URL until it returns `200 OK`. The second is a brief human-in-the-loop approval step: the terminal previews adapted drafts and hook candidates, publishing only channels confirmed with `Y`. State is tracked per post and per channel so retries and newly added platforms never trigger duplicate posts.

For Instagram, whose Graph API requires a publicly reachable HTTPS image URL, typography cards rendered via a headless browser are placed in `quartz/static/cards/`, outside the directory mirrored by `publish.ps1`. Every outbound link also carries channel-specific UTM parameters so web analytics can recover real traffic and engagement. Part 4 connects these metrics with the vault's knowledge graph in a Graph RAG self-improving loop.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Echo/">Echo</a><a class="series-next" href="/en/Work/Echo/Echo-4">Next</a></div>
