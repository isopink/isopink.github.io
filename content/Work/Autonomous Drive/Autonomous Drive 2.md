---
title: "Autonomous Drive 2 : 센서 높이에서 시작한 설계"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">이전 편</a></p>

#### 3층짜리 로봇

TurtleBot3 플레이트를 3층으로 쌓았다. 순서는 반대였다. 센서 높이를 먼저 정하고, 나머지를 거기에 맞췄다.

LiDAR는 가운데 2층, 바닥판에서 0.35 m 위. 일부러 책상 하판 높이에 맞췄다. 그러면 로봇 눈에는 **책상이 그냥 벽으로 보인다.** 책상 다리 사이를 어떻게 처리할지 고민할 필요가 없어졌고, 그만큼 코드가 줄었다.

카메라가 문제였다. 깊이 카메라 D455f를 기본 높이에 달면 책상 위가 안 보인다. 컵을 찾는 로봇이 책상 위를 못 보면 곤란하니, 층 사이에 기둥을 세워 바닥에서 0.815 m까지 올렸다.

나머지는 아래로 몰았다. 1층에 바퀴와 OpenCR, 배터리. Jetson Xavier NX는 1층과 2층 사이 틈에 끼워 넣었다.

![[ad-fig1-robot.jpg]]

왼쪽부터 분해도, 기둥 세우기 전, 세운 후.

#### 돌고, 듣고, 찾아간다

로봇이 하는 일은 둘로 나뉜다. 질문이 오기 전엔 순찰, 온 뒤엔 탐색.

인식 모델과 지도 도구는 있는 걸 가져다 썼다. 확률 기억, 통로 지도, 자율 순찰, 통로 이동기는 직접 만들었다.

![[ad-fig2-system.png]]

실선이 직접 만든 부분, 점선이 가져다 쓴 부분이다.

1. **순찰하며 기억**: 통로를 돌며 NanoOWL과 CLIP으로 물체를 알아보고, D455f 깊이로 위치를 잡아 기억에 넣는다.
2. **음성 질문**: 노트북의 faster-whisper가 말을 글로 바꿔 로봇에 넘긴다.
3. **후보 순위**: 의미 유사도에 존재 확률을 곱해 줄을 세우고, 상위 3곳을 고른다.
4. **이동**: Cartographer로 만든 지도 위에서 AMCL로 자기 위치를 잡고, 통로 이동기로 후보 자리까지 간다.
5. **재확인**: 도착하면 다시 본다. 있으면 보고, 없으면 다음 후보로.

밑바닥은 Ubuntu 20.04와 JetPack 5.1.5, ROS 2 Foxy, Fast DDS. 인식은 OWL-ViT B/32 기반 NanoOWL과 OpenCLIP ViT-B-32를 TensorRT로 돌렸다. 센서는 librealsense와 LDS-02 드라이버, 지도와 위치는 Cartographer와 Nav2의 AMCL. faster-whisper는 노트북에서 돌렸고, 나머지는 PyTorch와 NumPy, OpenCV다.

#### 본 것을 점 하나로

카메라가 물체를 잡으면, 검출 상자의 픽셀 좌표 u, v와 깊이 Z를 지도 위 점 하나로 바꾼다. 카메라 내부 행렬 K의 역행렬로 카메라 좌표를, 카메라 장착 위치 B로 로봇 좌표를, AMCL이 추정한 로봇 자세 A로 지도 좌표를. 세 번 갈아타면 끝이다.

기억 하나에는 세 가지가 들어간다.

| 항목 | 저장하는 값 | 갱신 방법 |
| --- | --- | --- |
| 무엇 | CLIP 이미지 특징, 512차원 벡터 | 질문 글의 특징과 바로 비교 |
| 어디 | 위치 μ와 불확실성 Σ | 볼 때마다 칼만 필터로 합침. 여러 번 볼수록 Σ가 작아짐 |
| 얼마나 확신 | 존재 확률 p, 로그 오즈로 저장 | 베이즈 필터. 보이면 +2.08, 시야 안인데 안 보이면 −1.50 |

#### +2.08과 −1.50

숫자는 검출 모델에서 나온다.

물체가 있을 때 잡힐 확률을 0.8, 없는데 잡힐 확률을 0.1로 뒀다. 그러면 한 번 보일 때마다 로그 오즈가 0.8/0.1의 자연로그, 그러니까 +2.08씩 오른다. 보여야 할 자리에서 안 보이면 0.2/0.9의 자연로그만큼, −1.50씩 깎인다.

질문이 오면 기억마다 질문과의 의미 유사도에 이 확률을 곱해 순위를 매기고, 위에서부터 3곳을 찾아간다.

포인트는 이거다. **비슷해 보여도 최근에 안 보인 자리는 뒤로 밀린다.** 누가 컵을 옮겨 놨다면, 로봇이 빈 옛 자리부터 헛걸음할 일이 줄어든다.

![[ad-fig3-memory.jpg]]

왼쪽은 깊이 카메라로 물체를 잡는 화면, 오른쪽은 11월 28일 주행의 기억 지도. 점마다 존재 확률 p가 붙어 있고, 주황 선은 통로 이동기가 그린 경로다.

설계는 여기까지. 실제 로봇에 올리자 문제가 39건 쏟아졌다.

#### 출처

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.

<div class="back-link back-link-row"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/Work/Autonomous-Drive/Autonomous-Drive-3">다음 편</a></div>
