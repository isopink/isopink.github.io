---
title: "Autonomous Drive 5 : 남은 과제"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-4">이전 편</a></p>

#### 처음부터 끝까지

말로 물으면 기억한 자리로 찾아가 확인하는 로봇. 실제 실습실에서, 처음부터 끝까지 돌아갔다.

인식 모델은 가져다 썼다. 확률 기억, 통로 지도, 통로 이동기, 자율 순찰은 직접 만들었다.

핵심이었던 존재 확률은 실제로 먹혔다. 잘못 봐서 생긴 가짜 기억은 낮은 확률에 머물렀고, 여러 번 본 진짜 물체가 1순위로 올라왔다.

만들면서 문제 39건을 적었다. 지도, 위치, 이동, 기억, 메모리. 그중 큰 다섯 개는 고치기 전과 후를 같은 방법으로 재서 확인했다.

#### 남은 과제

- **물체별 탐지 기준값**: 기준값을 물체마다 따로 둬서, 잘못 보는 것 자체를 줄인다.
- **맵 끝쪽의 위치 추정**: AMCL이 길을 잃는 구간을 잡아서 순찰 범위를 넓힌다.
- **회전 중 관측**: 도는 중에도 기억할 수 있게 해서, 물체를 아무 데나 둬도 되게 만든다.

#### 출처

연재 전체에서 참고한 자료다.

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

<p class="back-link"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a></p>
