---
title: "Echo 4 : Self-Improving Loop with Graph RAG"
---
<div class="lang-toggle"><a href="/Work/Echo/Echo-4">KR</a></div>

<div class="home-notice"><div class="notice-text">

Leaving for the US on December 29.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Echo/Echo-3">Previous</a></p>

<div class="en-body" lang="en">

#### The Limit of Static Rules

The pipeline through Part 3 automates multi-language, multi-channel distribution, yet its rule matrix and prompts remain fixed. Which topic, opening hook, and community resonate evolves as entries accumulate. A closed loop is needed so collected reader data continuously updates the agent's own judgment.

#### Dual Graphs and Graph RAG

Choosing **Graph RAG** over plain vector retrieval is deliberate. Unlike surface-level text similarity, a personal archive's strength lies in structural intersections across distinct domains—and notes accumulated in Obsidian already form a graph of links and concepts.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-4-en.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-4-en-dark.png]]

</div>
</div>

The loop combines two graphs. The **Vault Graph** surfaces multi-hop connections across research memos and past essays to deepen context during adaptation, while the **Performance Graph** records `D+3` and `D+7` UTM traffic and engagement metrics as edge weights.

On each new release, Graph RAG runs contrastive retrieval within the relevant topic cluster—pulling both high-performing and underperforming subgraphs—to guide the channel adapter. When publishing, distribution, and learning close into one loop, the reach of a single manuscript compounds by system design. In the final part, Part 5 brings all four layers into a single architecture and defines the ultimate goal of Echo.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Echo/">Echo</a><a class="series-next" href="/en/Work/Echo/Echo-5">Next</a></div>
