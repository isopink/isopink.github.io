---
title: "Echo 2 : 하이브리드 분류와 현지화"
---
<div class="lang-toggle"><a href="/en/Work/Echo/Echo-2">EN</a></div>

<div class="home-notice"><div class="notice-text">

12월 29일에 미국으로 출국합니다

</div></div>

<p class="series-nav series-prev"><a href="/Work/Echo/Echo-1">이전 편</a></p>

#### 왜 LLM에게 전부 맡기지 않는가

원고를 통째로 LLM에 넣고 채널 선정부터 홍보 문구까지 맡기면 구현은 쉽다. 하지만 실제 운영에서는 거의 모든 글을 전 채널에 과잉 배포하려는 경향이 생긴다. 이를 막기 위해 분류 책임을 셋으로 나눴다.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-2.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-2-dark.png]]

</div>
</div>

글자 수 기반 밀도와 시각 매체 포함 여부, 시리즈 후속편 여부는 결정론적인 코드로 먼저 판별한다. LLM은 글의 도메인과 문화권 적합성만 구조화된 태그로 붙이고, 최종 채널은 고정된 룰 매트릭스가 결정한다.

#### 언어와 채널에 맞춘 각색

채널이 정해지면 원문의 사실과 논지는 유지한 채 플랫폼 문법으로 포맷을 바꾼다. 링크 노출 페널티가 있는 X는 핵심 트윗과 답글 링크의 2단 스레드로 나누고, LinkedIn은 배경과 통찰 중심으로 재구성한다. 공식 API가 없거나 스팸 차단 위험이 큰 GeekNews, Hacker News, Reddit은 수동 등록 큐로 분리했다.

본진 웹사이트는 한영 두 축으로 단순하게 두되, 확산 계층에서는 파급력이 큰 중국어권과 일본의 주요 테크 플랫폼까지 현지어로 각색해 도달 반경을 넓힌다. 3편에서는 실제 운영에서 부딪히는 배포 정합성과 측정 설계를 다룬다.

<div class="back-link back-link-row"><a href="/Work/Echo/">Echo</a><a class="series-next" href="/Work/Echo/Echo-3">다음 편</a></div>
