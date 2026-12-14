---
title: "Autonomous Drive 5 : 한계"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-4">이전 편</a></p>

#### 정리

- **구현 범위**: 음성 질문, 후보 순위, 이동, 재확인까지 실습실에서 전체 동작.
- **직접 구현**: 확률 기억, 통로 지도, 통로 이동기, 자율 순찰. 인식 모델과 지도 도구는 기존 것 사용.
- **존재 확률**: 오검출 기억 p 0.07~0.20, 반복 관측된 실제 물체 1순위.
- **문제 기록**: 39건. 지도, 위치 추정, 이동, 기억, 메모리 5건은 수정 전후 동일 방법으로 측정.

| 핵심 수치 | 수정 전 | 수정 후 |
| --- | --- | --- |
| SLAM 출발점 오차 | 8.8 m | 0.14 m |
| AMCL 위치 오차 | 1.8 m | 3 cm |
| 바나나 2개 기억 수 | 4 | 2 |
| 인식 워커 실행 | 4회 중 1회 성공 | 4회 연속 성공 |

#### 남은 과제

| 과제 | 목표 |
| --- | --- |
| 물체별 탐지 기준값 | 공통 기준값 0.08 대신 물체별 기준값으로 오검출 감소 |
| 맵 끝쪽 위치 추정 | x 약 7 m 구간 AMCL 안정화, 순찰 범위 확대 |
| 회전 중 관측 | 회전 중 기억 허용, 물체 배치 제약 제거 |

#### 출처

연재 전체 참고 자료.

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

<p class="back-link"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a></p>
