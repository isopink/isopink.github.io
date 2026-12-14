---
title: "Autonomous Drive 2 : 센서 높이에서 시작한 설계"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<p class="series-nav series-prev"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">이전 편</a></p>

#### 3층짜리 로봇

TurtleBot3 플레이트를 3층으로 쌓아 로봇을 구성했다. 다만 하드웨어를 조립한 뒤 센서를 붙인 것이 아니라, 센서 높이를 먼저 정하고 나머지 배치를 거기에 맞췄다.

LiDAR는 2층 가운데, 바닥판에서 0.35 m 높이에 두었다. 책상 하판 높이에 맞춘 배치다. 이렇게 두면 로봇의 시야에서 책상은 단순한 벽으로 잡힌다. 책상 다리 사이를 따로 처리할 필요가 없어지면서 주행 코드도 크게 단순해졌다.

문제는 카메라였다. 깊이 카메라 D455f를 기본 높이에 달면 책상 위가 보이지 않는다. 컵을 찾는 로봇이 책상 위를 볼 수 없다면 목적을 이룰 수 없으므로, 층 사이에 기둥을 세워 바닥에서 0.815 m 높이까지 카메라를 올렸다.

나머지 부품은 아래쪽에 모았다. 1층에는 바퀴와 OpenCR, 배터리를 배치했고, Jetson Xavier NX는 1층과 2층 사이 공간에 넣었다.

![[ad-fig1-robot.jpg]]

왼쪽부터 분해도, 기둥을 세우기 전, 기둥을 세운 뒤의 모습이다.

#### 돌고, 듣고, 찾아간다

로봇의 동작은 질문이 오기 전의 순찰과 질문이 온 뒤의 탐색, 두 단계로 나뉜다.

인식 모델과 지도 생성 도구는 기존 오픈소스를 활용했고, 확률 기억, 통로 지도, 자율 순찰, 통로 이동기는 직접 구현했다.

![[ad-fig2-system.png]]

실선은 직접 구현한 모듈, 점선은 기존 도구를 활용한 부분이다.

1. **순찰하며 기억**: 통로를 돌며 NanoOWL과 CLIP으로 물체를 인식하고, D455f 깊이 정보로 위치를 계산해 기억에 저장한다.
2. **음성 질문**: 노트북의 faster-whisper가 음성을 텍스트로 변환해 로봇에 전달한다.
3. **후보 순위**: 의미 유사도에 존재 확률을 곱해 점수를 매기고, 상위 세 곳을 후보로 고른다.
4. **이동**: Cartographer로 만든 지도 위에서 AMCL로 자기 위치를 추정하고, 통로 이동기로 후보 위치까지 이동한다.
5. **재확인**: 도착한 뒤 다시 관측해 물체가 있으면 결과를 알리고, 없으면 다음 후보로 넘어간다.

시스템 기반은 Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, Fast DDS다. 인식에는 OWL-ViT B/32 기반 NanoOWL과 OpenCLIP ViT-B-32를 TensorRT로 실행했다. 센서는 librealsense와 LDS-02 드라이버를, 지도와 위치 추정에는 Cartographer와 Nav2의 AMCL을 사용했다. faster-whisper는 노트북에서 구동했고, 나머지 처리는 PyTorch, NumPy, OpenCV로 구현했다.

#### 본 것을 점 하나로

카메라가 물체를 잡으면 검출 상자의 픽셀 좌표 u, v와 깊이 Z를 지도 위 점 하나로 변환한다. 카메라 내부 행렬 K의 역행렬로 카메라 좌표를 구하고, 카메라 장착 위치 B로 로봇 좌표로 옮긴 뒤, AMCL이 추정한 로봇 자세 A를 적용해 지도 좌표를 얻는다.

기억 하나에는 세 가지 정보가 담긴다.

| 항목 | 저장하는 값 | 갱신 방법 |
| --- | --- | --- |
| 무엇 | CLIP 이미지 특징, 512차원 벡터 | 질문 텍스트의 특징과 직접 비교 |
| 어디 | 위치 μ와 불확실성 Σ | 관측할 때마다 칼만 필터로 통합. 반복 관측될수록 Σ가 감소 |
| 얼마나 확신 | 존재 확률 p, 로그 오즈로 저장 | 베이즈 필터. 보이면 +2.08, 시야 안인데 안 보이면 −1.50 |

#### +2.08과 −1.50

이 수치는 검출 모델의 성능 가정에서 나온다.

물체가 실제로 있을 때 검출될 확률을 0.8, 없는데 잘못 검출될 확률을 0.1로 두었다. 그러면 한 번 관측될 때마다 로그 오즈가 0.8/0.1의 자연로그 값인 +2.08씩 오른다. 반대로 보여야 할 위치에서 관측되지 않으면 0.2/0.9의 자연로그 값인 −1.50씩 줄어든다.

질문이 들어오면 각 기억의 의미 유사도에 이 존재 확률을 곱해 순위를 매기고, 상위 세 곳을 차례로 찾아간다.

핵심은 겉보기에 비슷하더라도 최근에 관측되지 않은 자리는 자연스럽게 뒤로 밀린다는 점이다. 누군가 컵을 다른 곳으로 옮겼을 때 로봇이 비어 있는 옛 자리부터 헛걸음하는 일을 줄여 준다.

![[ad-fig3-memory.jpg]]

왼쪽은 깊이 카메라로 물체를 검출하는 화면이고, 오른쪽은 11월 28일 주행에서 쌓인 기억 지도다. 각 점에 존재 확률 p가 붙어 있으며, 주황 선은 통로 이동기가 생성한 경로다.

설계는 여기까지다. 이 구조를 실제 로봇에 올리자 39건의 문제가 차례로 드러났다.

#### 출처

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.

<div class="back-link back-link-row"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/Work/Autonomous-Drive/Autonomous-Drive-3">다음 편</a></div>
