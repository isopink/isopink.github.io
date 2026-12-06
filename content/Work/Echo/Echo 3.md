---
title: "Echo 3 : 배포 정합성과 유입 측정"
---
<div class="lang-toggle"><a href="/en/Work/Echo/Echo-3">EN</a></div>

<div class="home-notice"><div class="notice-text">

12월 29일에 미국으로 출국합니다

</div></div>

<p class="series-nav series-prev"><a href="/Work/Echo/Echo-2">이전 편</a></p>

#### 비동기 배포의 함정

정적 사이트는 `git push` 직후 바로 반영되지 않는다. GitHub Actions 빌드가 끝나기 전 SNS API를 호출하면 크롤러가 `404`를 읽거나 예전 썸네일을 캐시한다. 반대로 오타를 고칠 때마다 발행 승인 창이 뜨면 배포가 번거로워진다. 그래서 사이트 배포와 외부 확산 실행기를 분리하고 두 개의 게이트를 두었다.

<div class="theme-figure">
<div class="theme-figure-light">

![[global-publishing-3.png]]

</div>
<div class="theme-figure-dark">

![[global-publishing-3-dark.png]]

</div>
</div>

#### 게이트와 멱등 상태 관리

첫 번째는 대상 URL이 실제로 `200 OK`를 반환할 때까지 기다리는 폴링 게이트다. 두 번째는 사람의 1초 승인으로, 터미널에서 채널별 각색 초안과 훅 후보를 확인하고 승인한 채널만 내보낸다. 발행 이력은 단순 글 단위가 아니라 글과 채널 조합 단위로 캐싱해 실패 재시도나 채널 추가 시에도 중복 게시를 막는다.

공개 HTTPS 이미지 URL이 필요한 Instagram은 미러링에서 제외된 정적 경로 `quartz/static/cards/`에 Headless 브라우저로 렌더링한 타이포 카드를 올려 처리한다. 마지막으로 모든 외부 링크에 채널별 UTM 파라미터를 자동 부착해 실제 유입과 체류를 회수한다. 4편에서는 이 데이터와 볼트 지식망을 Graph RAG로 묶는 자기 개선 루프를 다룬다.

<div class="back-link back-link-row"><a href="/Work/Echo/">Echo</a><a class="series-next" href="/Work/Echo/Echo-4">다음 편</a></div>
