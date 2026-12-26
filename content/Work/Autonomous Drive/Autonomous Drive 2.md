---
title: "Autonomous Drive 2 : 설계"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">이전 편</a></p>

#### 하드웨어

TurtleBot3 플레이트 3층 구조다. 센서 높이를 먼저 정하고 나머지 배치를 맞췄다.

| 층 | 부품 | 높이와 배치 |
| --- | --- | --- |
| 3층 | 깊이 카메라 D455f | 바닥에서 0.815 m, 책상 위 관측 |
| 2층 | 2D LiDAR LDS-02 | 바닥판에서 0.35 m, 책상 하판 높이, 360° 스캔 |
| 1층 | 바퀴, OpenCR, 배터리, Jetson Xavier NX | Jetson은 1층과 2층 사이 |

- **LiDAR 높이**: 스캔 평면이 책상 하판을 지나므로 책상이 벽으로 관측된다. 책상 다리 처리 코드가 필요 없다.
- **카메라 높이**: 기본 높이에서는 책상 위가 보이지 않아 층 사이 기둥으로 0.815 m까지 올렸다.

![[ad-fig1-robot.jpg|로봇 하드웨어 구성, 왼쪽부터 분해도 기둥 설치 전 기둥 설치 후]]

왼쪽부터 분해도, 기둥 설치 전, 기둥 설치 후.

#### 시스템 흐름

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig2-system-v2.png|자율주행 물체 기억 로봇 시스템 흐름도]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-v2-dark.png|자율주행 물체 기억 로봇 시스템 흐름도]]

</div>
</div>

실선은 직접 구현한 모듈, 점선은 기존 모델과 도구다.

1. **순찰과 기억**: NanoOWL과 CLIP으로 물체 인식, D455f 깊이로 위치 계산, 확률 기억에 저장.
2. **음성 질문**: 노트북의 faster-whisper가 음성을 텍스트로 변환해 로봇에 전송.
3. **후보 순위**: 의미 유사도 × 존재 확률로 정렬, 상위 3곳 선택.
4. **이동**: Cartographer 지도 위에서 AMCL로 위치 추정, 통로 지도와 통로 이동기로 후보까지 이동.
5. **재확인**: 도착 후 재인식. 발견 시 보고, 미발견 시 다음 후보.

| 구분 | 사용 기술 |
| --- | --- |
| 플랫폼 | Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, Fast DDS |
| 인식 | NanoOWL, OWL-ViT B/32 기반 / OpenCLIP ViT-B-32, TensorRT |
| 센서 | librealsense, LDS-02 드라이버 |
| 지도와 위치 | Cartographer, Nav2 AMCL |
| 음성 | faster-whisper, 노트북 실행 |
| 기타 | PyTorch, NumPy, OpenCV |
| 직접 구현 | 확률 기억, 통로 지도, 자율 순찰, 통로 이동기 |

#### 좌표 변환

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord.png|검출 픽셀 좌표에서 카메라, 로봇, 지도 좌표로 이어지는 변환 과정 도식]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-dark.png|검출 픽셀 좌표에서 카메라, 로봇, 지도 좌표로 이어지는 변환 과정 도식]]

</div>
</div>

검출 상자의 픽셀 좌표 u, v와 깊이 Z를 지도 좌표 한 점으로 변환한다.

1. 카메라 내부 행렬 K의 역행렬 → 카메라 좌표
2. 카메라 장착 위치 B → 로봇 좌표
3. AMCL 로봇 자세 A → 지도 좌표

#### 확률 기억

| 항목 | 저장하는 값 | 갱신 방법 |
| --- | --- | --- |
| 무엇 | CLIP 이미지 특징, 512차원 벡터 | 질문 텍스트 특징과 비교 |
| 어디 | 위치 μ, 불확실성 Σ | 관측마다 칼만 필터로 통합, 반복 관측 시 Σ 감소 |
| 얼마나 확신 | 존재 확률 p, 로그 오즈 저장 | 베이즈 필터. 관측 +2.08, 시야 안 미관측 −1.50 |

갱신값은 검출 모델 가정에서 나온다.

- 물체가 있을 때 검출 확률 0.8, 없을 때 검출 확률 0.1.
- 관측: ln 0.8/0.1 = +2.08.
- 시야 안 미관측: ln 0.2/0.9 = −1.50.

유사도가 높아도 최근 관측되지 않은 위치는 순위가 내려간다. 옮겨진 물체의 이전 위치를 먼저 방문하는 경우가 줄어든다.

![[ad-fig3-memory.jpg|왼쪽 깊이 카메라 검출 화면 오른쪽 11월 28일 주행 기억 지도와 통로 이동기 경로]]

왼쪽은 깊이 카메라 검출 화면, 오른쪽은 11월 28일 주행의 기억 지도. 점마다 존재 확률 p, 주황 선은 통로 이동기 경로다.

#### 출처

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.

<div class="back-link back-link-row"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/Work/Autonomous-Drive/Autonomous-Drive-3">다음 편</a></div>
