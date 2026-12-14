---
title: "Autonomous Drive 5 : 남은 과제"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-4">이전 편</a></p>

#### 처음부터 끝까지

말로 물으면 기억해 둔 자리로 찾아가 물건을 다시 확인하는 로봇을 실제 실습실 환경에서 처음부터 끝까지 동작시켰다.

인식 모델과 지도 도구는 기존 오픈소스를 활용했고, 확률 기억, 통로 지도, 통로 이동기, 자율 순찰은 직접 구현했다.

설계의 핵심이었던 존재 확률은 실제 주행에서도 제 역할을 했다. 잘못 인식해 쌓인 가짜 기억은 낮은 확률에 머물렀고, 여러 차례 관측된 진짜 물체가 1순위로 올라왔다.

구현 과정에서 기록한 문제는 총 39건이었다. 지도, 위치 추정, 이동, 기억, 메모리 영역에서 가장 영향이 컸던 다섯 가지는 수정 전후를 같은 기준으로 측정해 개선을 확인했다.

#### 남은 과제

- **물체별 탐지 기준값**: 기준값을 물체마다 따로 두어 오탐 자체를 줄이는 작업이 필요하다.
- **맵 끝쪽의 위치 추정**: AMCL이 위치를 잃는 구간을 보완해 순찰 범위를 넓혀야 한다.
- **회전 중 관측**: 회전하는 동안에도 안정적으로 기억할 수 있게 만들면 물체 배치 제약을 줄일 수 있다.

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
