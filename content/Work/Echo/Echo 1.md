---
title: "Echo 1 : 마찰 없는 정적 출판"
---
<div class="lang-toggle"><a href="/en/Work/Echo/Echo-1">EN</a></div>

<div class="home-notice"><div class="notice-text">

12월 29일에 미국으로 출국합니다

</div></div>

#### 출판의 마찰

옵시디언에 메모는 쌓이는데 세상으로 나가는 글은 드물다. 맞춤법 교정, 영문 번역, 정적 빌드, 플랫폼별 각색 같은 반복 노동이 글쓰기와 발행 사이에 끼어 있기 때문이다. 웹사이트 `W`의 목표는 단순하다. 나는 옵시디언에 한글로 생각과 작업만 적고, 이후 출판과 다국어화, 확산, 분석은 전부 파이프라인과 에이전트에게 넘기는 것이다.

#### 1층: 정적 출판과 한영 동기화

기반은 Quartz v5와 GitHub Pages로 구축한 단일 컬럼 정적 사이트다. 불필요한 위젯을 모두 걷어내고 `Who`, `Work`, `Writing` 세 축만 남겼다.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-1.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-1-dark.png]]

</div>
</div>

볼트에서는 폴더 위치 자체가 발행 상태다. `Done` 폴더로 노트를 옮기고 배포 스크립트를 돌리면 에이전트가 맞춤법을 교정하고 표준 에세이 영어로 번역해 `en` 폴더에 동기화한다. 이어 참조 미디어를 수집하고 `build-index.mjs`가 한영 전환 경로, 시리즈 링크, 최초 공개 시각을 고정한 뒤 푸시한다.

이제 발행의 마찰은 사라졌다. 다만 사이트에 올려두는 것만으로는 독자에게 닿지 않는다. 2편에서는 원고 한 편을 주요국 플랫폼과 커뮤니티 문법에 맞춰 퍼뜨리는 확산 계층을 다룬다.

<div class="back-link back-link-row"><a href="/Work/Echo/">Echo</a><a class="series-next" href="/Work/Echo/Echo-2">다음 편</a></div>
