---
title: "Echo 2 : Hybrid Routing and Localization"
---
<div class="lang-toggle"><a href="/Work/Echo/Echo-2">KR</a></div>

<div class="home-notice"><div class="notice-text">

Leaving for the US on December 29.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Echo/Echo-1">Previous</a></p>

<div class="en-body" lang="en">

#### Why Not Leave Everything to an LLM

Passing a manuscript to an LLM to both select channels and write promotional copy is easy to build. In practice, however, an unconstrained model tends to over-post almost every entry across every platform. To prevent this, classification is split into three distinct stages.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-2-en.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-2-en-dark.png]]

</div>
</div>

Deterministic code first extracts objective features: text length, presence of visual media, and series follow-up status. The LLM only attaches structured tags for domain and cultural scope, while a fixed rule matrix decides the target channels.

#### Adaptation Across Languages and Channels

Once channels are selected, the adapter reformats the piece for each platform while preserving its facts and argument. On X, where body links penalize reach, posts split into a two-part thread of core insight plus a link reply; on LinkedIn, they are reframed around context and takeaways. Communities without official APIs or with strict anti-spam rules—GeekNews, Hacker News, and Reddit—are isolated into a manual submission queue.

While the home site stays strictly bilingual in Korean and English, the distribution layer extends into high-impact Chinese and Japanese tech ecosystems through native adaptation. Part 3 examines deployment consistency and traffic measurement in production.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Echo/">Echo</a><a class="series-next" href="/en/Work/Echo/Echo-3">Next</a></div>
