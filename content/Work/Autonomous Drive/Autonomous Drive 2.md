---
title: "Autonomous Drive 2 : 센서 높이에서 시작한 설계"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">이전 편</a></p>

#### 3층으로 쌓은 로봇

로봇은 TurtleBot3 플레이트를 3층으로 쌓아 만들었다. 두 센서의 높이를 먼저 정하고 나머지를 거기에 맞췄다.

LiDAR는 가운데인 2층, 바닥판에서 0.35 m 위에 두었다. 스캔 평면이 책상 하판 높이를 지나게 해서 책상이 벽으로 보이게 하려는 의도였다. 덕분에 책상을 따로 다루는 복잡한 코드가 줄었다. 깊이 카메라 D455f는 기본 높이에서 책상 위를 보지 못해서, 층 사이에 기둥을 세워 바닥에서 0.815 m까지 올렸다. 1층에는 바퀴와 OpenCR, 배터리를 두고, Jetson Xavier NX는 1층과 2층 사이 공간에 넣었다.

![[ad-fig1-robot.jpg]]

왼쪽부터 로봇 분해도, 기둥을 세우기 전, 기둥을 세운 후의 모습이다.

#### 순찰하고, 듣고, 찾아간다

동작은 질문 전의 순찰 단계와 질문 후의 탐색 단계로 나뉜다. 인식 모델과 지도 작성 도구는 기존 것을 썼고, 확률 기억, 통로 지도, 자율 순찰, 통로 이동기는 직접 만들었다.

![[ad-fig2-system.png]]

실선 상자는 직접 구현한 부분이고, 점선 상자는 기존 모델과 도구다.

1. **순찰하며 기억**: 통로를 돌면서 NanoOWL과 CLIP으로 물체를 인식하고, D455f 깊이로 위치를 구해 확률 기억에 저장한다.
2. **음성 질문**: 노트북의 faster-whisper가 음성을 글로 바꿔 로봇에 보낸다.
3. **후보 순위**: 의미 유사도와 존재 확률을 곱해 순위를 매기고 상위 3곳을 고른다.
4. **이동**: Cartographer로 만든 지도 위에서 AMCL로 위치를 추정하고, 통로 지도와 통로 이동기로 후보 자리까지 간다.
5. **재확인**: 도착하면 다시 인식한다. 찾으면 보고하고, 못 찾으면 다음 후보로 간다.

플랫폼은 Ubuntu 20.04와 JetPack 5.1.5, ROS 2 Foxy, Fast DDS다. 물체 인식은 OWL-ViT B/32 기반의 NanoOWL과 OpenCLIP ViT-B-32를 TensorRT로 돌렸다. 센서는 librealsense와 LDS-02 드라이버로, 지도와 위치는 Cartographer와 Nav2의 AMCL로 다뤘다. 음성 인식인 faster-whisper는 노트북에서 돌렸고, 그 밖에 PyTorch와 NumPy, OpenCV를 썼다.

#### 본 것을 지도 위의 점으로

카메라가 물체를 검출하면 검출 상자의 픽셀 좌표 u, v와 깊이 Z를 지도 위의 점 하나로 바꾼다. 카메라 내부 행렬 K의 역행렬로 카메라 좌표를 구하고, 카메라 장착 위치 B로 로봇 좌표를, AMCL이 추정한 로봇 자세 A로 지도 좌표를 차례로 구한다.

이렇게 만든 기억 하나에는 세 가지를 저장한다.

| 항목 | 저장하는 값 | 갱신 방법 |
| --- | --- | --- |
| 무엇 | CLIP 이미지 특징, 512차원 벡터 | 질문 글의 특징과 바로 비교 |
| 어디 | 위치 μ와 불확실성 Σ | 볼 때마다 칼만 필터로 합침. 여러 번 볼수록 Σ가 작아짐 |
| 얼마나 확신 | 존재 확률 p, 로그 오즈로 저장 | 베이즈 필터. 보이면 +2.08, 시야 안인데 안 보이면 −1.50 |

#### +2.08과 −1.50

갱신 값은 검출 모델에서 나온다. 물체가 있을 때 검출될 확률을 0.8, 없는데 검출될 확률을 0.1로 두었다. 그러면 한 번 보일 때 로그 오즈는 0.8/0.1에 자연로그를 취한 +2.08만큼 오른다. 시야 안인데 보이지 않으면 0.2/0.9에 자연로그를 취한 −1.50만큼 내려간다.

질문이 오면 기억마다 질문 글과의 의미 유사도에 존재 확률을 곱해 순위를 정하고, 상위 3곳을 차례로 방문한다. 유사도가 높아도 최근에 보이지 않은 자리는 순위가 내려가므로, 옮겨진 물건의 옛 자리를 먼저 찾아가는 일이 줄어든다.

![[ad-fig3-memory.jpg]]

왼쪽은 깊이 카메라 영상에서 물체를 검출한 화면이고, 오른쪽은 11월 28일 주행의 기억 지도다. 기억마다 존재 확률 p가 표시되고, 주황 선은 통로 이동기가 만든 경로다.

설계는 여기까지였다. 실제 로봇에 올리자 문제가 39건 나왔다. 다음 편은 그 기록이다.

#### 출처

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.

<div class="back-link back-link-row"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/Work/Autonomous-Drive/Autonomous-Drive-3">다음 편</a></div>
