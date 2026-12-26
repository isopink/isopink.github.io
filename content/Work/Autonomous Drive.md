---
title: "Autonomous Drive"
date: 2026-12-12
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<nav class="work-toc" aria-label="목차"><div class="work-toc-title">목차</div><ul><li class="toc-h3"><a href="#%EA%B0%9C%EC%9A%94">개요</a></li><li class="toc-h4"><a href="#%EB%AA%A9%ED%91%9C">목표</a></li><li class="toc-h4"><a href="#%EA%B2%B0%EA%B3%BC-%EC%9A%94%EC%95%BD">결과 요약</a></li><li class="toc-h4"><a href="#%EC%A0%9C%EC%95%BD">제약</a></li><li class="toc-h4"><a href="#%EC%A1%B4%EC%9E%AC-%ED%99%95%EB%A5%A0">존재 확률</a></li><li class="toc-h3"><a href="#%EC%84%A4%EA%B3%84">설계</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4">하드웨어</a></li><li class="toc-h4"><a href="#%EC%8B%9C%EC%8A%A4%ED%85%9C-%ED%9D%90%EB%A6%84">시스템 흐름</a></li><li class="toc-h4"><a href="#%EC%9D%B8%EC%8B%9D-%EB%AA%A8%EB%8D%B8">인식 모델</a></li><li class="toc-h4"><a href="#%EC%A2%8C%ED%91%9C-%EB%B3%80%ED%99%98">좌표 변환</a></li><li class="toc-h4"><a href="#%ED%99%95%EB%A5%A0-%EA%B8%B0%EC%96%B5">확률 기억</a></li><li class="toc-h4"><a href="#slam%EA%B3%BC-%ED%8C%8C%ED%8B%B0%ED%81%B4-%ED%95%84%ED%84%B0">SLAM과 파티클 필터</a></li><li class="toc-h3"><a href="#%EB%AC%B8%EC%A0%9C">문제</a></li><li class="toc-h4"><a href="#%EB%AC%B8%EC%A0%9C-%EA%B8%B0%EB%A1%9D">문제 기록</a></li><li class="toc-h4"><a href="#slam-%EC%A7%80%EB%8F%84">SLAM 지도</a></li><li class="toc-h4"><a href="#%EC%A7%80%EB%8F%84-%EB%B6%84%EB%A6%AC">지도 분리</a></li><li class="toc-h4"><a href="#%ED%86%B5%EB%A1%9C-%EC%9D%B4%EB%8F%99%EA%B8%B0">통로 이동기</a></li><li class="toc-h4"><a href="#%EB%AC%BC%EC%B2%B4-%EC%A4%91%EB%B3%B5-%EC%A0%80%EC%9E%A5">물체 중복 저장</a></li><li class="toc-h4"><a href="#%EB%A9%94%EB%AA%A8%EB%A6%AC">메모리</a></li><li class="toc-h3"><a href="#%EC%8B%A4%ED%97%98">실험</a></li><li class="toc-h4"><a href="#%EC%88%98%EC%A0%95-%EC%A0%84%ED%9B%84-%EB%B9%84%EA%B5%90">수정 전후 비교</a></li><li class="toc-h4"><a href="#11%EC%9B%94-28%EC%9D%BC-%EC%A3%BC%ED%96%89">11월 28일 주행</a></li><li class="toc-h4"><a href="#12%EC%9B%94-2%EC%9D%BC-%EC%A3%BC%ED%96%89">12월 2일 주행</a></li><li class="toc-h4"><a href="#%ED%95%9C%EA%B3%84">한계</a></li><li class="toc-h3"><a href="#%EC%A0%95%EB%A6%AC">정리</a></li><li class="toc-h4"><a href="#%EC%A0%95%EB%A6%AC-1">정리</a></li><li class="toc-h4"><a href="#%EB%82%A8%EC%9D%80-%EA%B3%BC%EC%A0%9C">남은 과제</a></li><li class="toc-h4"><a href="#%EC%B6%9C%EC%B2%98">출처</a></li></ul></nav>

<details class="work-toc-inline"><summary>목차</summary><ul><li class="toc-h3"><a href="#%EA%B0%9C%EC%9A%94">개요</a></li><li class="toc-h4"><a href="#%EB%AA%A9%ED%91%9C">목표</a></li><li class="toc-h4"><a href="#%EA%B2%B0%EA%B3%BC-%EC%9A%94%EC%95%BD">결과 요약</a></li><li class="toc-h4"><a href="#%EC%A0%9C%EC%95%BD">제약</a></li><li class="toc-h4"><a href="#%EC%A1%B4%EC%9E%AC-%ED%99%95%EB%A5%A0">존재 확률</a></li><li class="toc-h3"><a href="#%EC%84%A4%EA%B3%84">설계</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4">하드웨어</a></li><li class="toc-h4"><a href="#%EC%8B%9C%EC%8A%A4%ED%85%9C-%ED%9D%90%EB%A6%84">시스템 흐름</a></li><li class="toc-h4"><a href="#%EC%9D%B8%EC%8B%9D-%EB%AA%A8%EB%8D%B8">인식 모델</a></li><li class="toc-h4"><a href="#%EC%A2%8C%ED%91%9C-%EB%B3%80%ED%99%98">좌표 변환</a></li><li class="toc-h4"><a href="#%ED%99%95%EB%A5%A0-%EA%B8%B0%EC%96%B5">확률 기억</a></li><li class="toc-h4"><a href="#slam%EA%B3%BC-%ED%8C%8C%ED%8B%B0%ED%81%B4-%ED%95%84%ED%84%B0">SLAM과 파티클 필터</a></li><li class="toc-h3"><a href="#%EB%AC%B8%EC%A0%9C">문제</a></li><li class="toc-h4"><a href="#%EB%AC%B8%EC%A0%9C-%EA%B8%B0%EB%A1%9D">문제 기록</a></li><li class="toc-h4"><a href="#slam-%EC%A7%80%EB%8F%84">SLAM 지도</a></li><li class="toc-h4"><a href="#%EC%A7%80%EB%8F%84-%EB%B6%84%EB%A6%AC">지도 분리</a></li><li class="toc-h4"><a href="#%ED%86%B5%EB%A1%9C-%EC%9D%B4%EB%8F%99%EA%B8%B0">통로 이동기</a></li><li class="toc-h4"><a href="#%EB%AC%BC%EC%B2%B4-%EC%A4%91%EB%B3%B5-%EC%A0%80%EC%9E%A5">물체 중복 저장</a></li><li class="toc-h4"><a href="#%EB%A9%94%EB%AA%A8%EB%A6%AC">메모리</a></li><li class="toc-h3"><a href="#%EC%8B%A4%ED%97%98">실험</a></li><li class="toc-h4"><a href="#%EC%88%98%EC%A0%95-%EC%A0%84%ED%9B%84-%EB%B9%84%EA%B5%90">수정 전후 비교</a></li><li class="toc-h4"><a href="#11%EC%9B%94-28%EC%9D%BC-%EC%A3%BC%ED%96%89">11월 28일 주행</a></li><li class="toc-h4"><a href="#12%EC%9B%94-2%EC%9D%BC-%EC%A3%BC%ED%96%89">12월 2일 주행</a></li><li class="toc-h4"><a href="#%ED%95%9C%EA%B3%84">한계</a></li><li class="toc-h3"><a href="#%EC%A0%95%EB%A6%AC">정리</a></li><li class="toc-h4"><a href="#%EC%A0%95%EB%A6%AC-1">정리</a></li><li class="toc-h4"><a href="#%EB%82%A8%EC%9D%80-%EA%B3%BC%EC%A0%9C">남은 과제</a></li><li class="toc-h4"><a href="#%EC%B6%9C%EC%B2%98">출처</a></li></ul></details>

<div class="work-post">

### 개요

#### 목표

실습실을 순찰하며 본 물체를 기억하고, 음성 질문을 받으면 기억한 위치로 이동해 다시 확인하는 로봇이다. 2026년 2학기 지능형로봇 기말 프로젝트로, 2인 팀이 개발했다.

- **대상 물체**: 컵, 노트북. 12월 2일 시험에서 바나나 추가.
- **입력**: "Where is the cup?" 형태의 영어 음성 질문.
- **출력**: 후보 위치 방문, 재관측, 발견 여부 보고.

![[ad-drive.gif|12월 2일 순찰 중 질문과 바나나 재확인 주행, 왼쪽 실습실 오른쪽 기억 지도와 이동 경로]]

12월 2일 시험, 2배속. 왼쪽은 실습실, 오른쪽은 기억 지도와 이동 경로다.

#### 결과 요약

| 항목 | 결과 |
| --- | --- |
| 11월 28일 첫 전체 주행 | 질문 3회, 3회 모두 발견 |
| 12월 2일 순찰 중 질문 | 순찰 중단 후 바나나 발견, 존재 확률 1.00 |
| SLAM 출발점 오차 | 8.8 m → 0.14 m |
| AMCL 위치 오차 | 1.8 m → 3 cm |
| 컵 오검출 | 컵 기억 6개 중 5개 오검출, 반복 관측 후 실제 컵 1순위, 실험 절 참고 |
| 노트북 오검출 | 노트북 기억 19개 중 대부분 모니터 오검출, 실험 절 참고 |

#### 제약

| 제약 | 내용 | 대응 |
| --- | --- | --- |
| 좁은 통로 | Nav2가 책상 사이 통로에서 경로 생성 실패 | 직진과 90° 회전만 쓰는 통로 이동기 구현, 문제 절 참고 |
| 센서 높이 | 2D LiDAR는 무릎 높이 단면만 관측 | LiDAR는 책상 하판 높이, 카메라는 기둥으로 상향, 설계 절 참고 |
| 연산 자원 | 인식 모델과 주행 스택을 Jetson 8 GB 한 대에서 실행 | 모델 로딩 시 파일 캐시 해제, 문제 절 참고 |

#### 존재 확률

물체는 사람이 옮기고, 인식 모델은 오검출한다. 마지막 관측 위치만으로는 탐색 순서를 정할 수 없다.

각 기억에 존재 확률 p를 함께 저장한다. 다시 관측되면 p가 오르고, 시야 안인데 관측되지 않으면 p가 내려간다. 탐색 순서는 의미 유사도와 p의 곱으로 정한다.

### 설계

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

![[ad-fig2-system-motion-slow.webp|순찰과 기억, 음성 질문, 후보 순위, 이동, 재확인, 1차 미발견 재시도 루프와 2차 발견 보고 흐름 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-motion-slow-dark.webp|순찰과 기억, 음성 질문, 후보 순위, 이동, 재확인, 1차 미발견 재시도 루프와 2차 발견 보고 흐름 애니메이션]]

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

#### 인식 모델

물체 검출에는 ViT 기반 오픈 보캐퓰러리 모델인 NanoOWL을 사용했다. OWL-ViT B/32 백본을 TensorRT로 최적화해 Jetson Xavier NX에서 구동했다. 이미지를 고정 크기 패치 토큰으로 분할해 Vision Transformer 인코더로 시각 특징을 추출하고, 텍스트 프롬프트 임베딩과의 유사도로 경계 상자를 예측한다. 사전 고정 클래스에 묶이지 않아 컵, 노트북에 이어 12월 2일 시험에서 바나나를 재학습 없이 추가했다.

검출 영역은 OpenCLIP ViT-B-32로 512차원 특징 벡터로 변환해 기억에 저장한다. 음성 질의가 들어오면 질의 텍스트 벡터 $q$와 기억 특징 벡터 $f_k$의 코사인 유사도에 존재 확률 $p_k$를 곱해 방문 순위를 정한다.

$$\text{score}_k = \frac{q \cdot f_k}{\|q\|\|f_k\|} \cdot p_k$$

물체 검출과 특징 추출 소요 시간은 평균 130 ms, 최대 158 ms다.

#### 좌표 변환

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-motion-slow.webp|검출 픽셀 좌표 u, v, 깊이 Z가 내부 행렬 역변환, 장착 위치 B, 로봇 자세 A를 거쳐 지도 좌표로 변환되는 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-motion-slow-dark.webp|검출 픽셀 좌표 u, v, 깊이 Z가 내부 행렬 역변환, 장착 위치 B, 로봇 자세 A를 거쳐 지도 좌표로 변환되는 애니메이션]]

</div>
</div>

검출 상자의 픽셀 좌표 u, v와 깊이 Z를 지도 좌표 한 점으로 변환한다.

1. 카메라 내부 행렬 K의 역행렬 → 카메라 좌표
2. 카메라 장착 위치 B → 로봇 좌표
3. AMCL 로봇 자세 A → 지도 좌표

#### 확률 기억

| 항목 | 저장하는 값 | 갱신 방법 |
| --- | --- | --- |
| 무엇 | CLIP 이미지 특징, 512차원 벡터 | 질문 텍스트 특징과 코사인 유사도 비교 |
| 어디 | 위치 $\mu$, 불확실성 $\Sigma$ | 칼만 필터로 관측 통합, 반복 관측 시 $\Sigma$ 감소 |
| 얼마나 확신 | 존재 확률 $p$, 로그 오즈 저장 | 이진 베이즈 필터. 관측 +2.08, 시야 안 미관측 −1.50 |

위치 추정은 정지 물체를 가정한 칼만 필터 갱신식을 따른다. 상태 전이 행렬을 항등 행렬로 두고, 새 관측 위치 $z_t$와 관측 노이즈 공분산 $Q_t$가 들어올 때마다 칼만 이득 $K_t$를 계산해 평균과 공분산을 갱신한다.

$$K_t = \Sigma_{t-1}(\Sigma_{t-1} + Q_t)^{-1}$$

$$\mu_t = \mu_{t-1} + K_t(z_t - \mu_{t-1}), \qquad \Sigma_t = (I - K_t)\Sigma_{t-1}$$

초기 구현은 초당 5프레임을 모두 독립 관측으로 처리해 위치 표준편차가 3 mm까지 과소 추정되는 필터 과신이 발생했다. 이후 로봇 이동 20 cm당 1회 갱신, 위치 표준편차 하한 3 cm, 관측 오차 방향 0.06 rad과 거리 0.05 m로 조정해 바나나 2개의 중복 기억을 4개에서 2개로 줄였다.

존재 확률 $p$는 로그 오즈 $l_t = \ln \frac{p_t}{1 - p_t}$ 형태의 이진 베이즈 필터로 갱신한다.

$$l_t = l_{t-1} + \ln \frac{P(z_t \mid m)}{P(z_t \mid \neg m)}, \qquad p_t = \frac{1}{1 + e^{-l_t}}$$

검출 모델 가정은 물체가 있을 때 검출 확률 0.8, 없을 때 오검출 확률 0.1이다.

- 관측 시 갱신값: $\ln \frac{0.8}{0.1} = +2.08$.
- 시야 안 미관측 시 갱신값: $\ln \frac{0.2}{0.9} = -1.50$.

유사도가 높아도 최근 관측되지 않은 위치는 순위가 내려간다. 옮겨진 물체의 이전 위치를 먼저 방문하는 경우가 줄어든다.

![[ad-fig3-memory.jpg|왼쪽 깊이 카메라 검출 화면 오른쪽 11월 28일 주행 기억 지도와 통로 이동기 경로]]

왼쪽은 깊이 카메라 검출 화면, 오른쪽은 11월 28일 주행의 기억 지도. 점마다 존재 확률 p, 주황 선은 통로 이동기 경로다.

#### SLAM과 파티클 필터

사전 지도 작성에는 2D Graph SLAM인 Cartographer를 사용했다. 프론트엔드는 연속 LiDAR 스캔을 로컬 서브맵에 정합해 궤적 노드를 만들고, 백엔드는 루프 클로저 제약을 포함한 포즈 그래프의 비선형 최소제곱 오차를 최소화해 누적 드리프트를 보정한다.

$$x^* = \arg\min_{x} \sum_{(i,j) \in \mathcal{C}} e_{ij}(x_i, x_j)^{\top} \Omega_{ij} e_{ij}(x_i, x_j)$$

여기서 $x_i$, $x_j$는 궤적 노드 자세, $\mathcal{C}$는 제약 쌍 집합, $e_{ij}$는 정합 오차, $\Omega_{ij}$는 정보 행렬이다.

주행 중 자기 위치 추정에는 파티클 필터 기반 AMCL을 사용했다. 지도 $m$ 위에서 로봇 자세 $x_t$의 사후 분포를 $M$개 가중 파티클 $\{x_t^{[i]}, w_t^{[i]}\}_{i=1}^{M}$로 근사한다.

1. **예측**: 오도메트리 입력 $u_t$에 따라 각 파티클을 모션 모델 $x_t^{[i]} \sim p(x_t \mid u_t, x_{t-1}^{[i]})$로 전파한다.
2. **가중치 갱신**: 현재 LiDAR 스캔 $z_t$와 원본 지도의 정합 우도로 $w_t^{[i]} \propto p(z_t \mid x_t^{[i]}, m)$를 계산한다.
3. **리샘플링**: 가중치에 비례해 파티클을 재표집한다.

위치를 완전히 상실하면 지도 전체에 파티클을 균등 재분포시켜 복구하는 MCL 기반 재위치 기능을 수행하며, 1회 소요 시간은 9초다.

### 문제

#### 문제 기록

기간은 11월 20일 실기 탑재부터 11월 28일 첫 전체 주행 성공까지. 총 39건.

| 분류 | 건수 | 예 |
| --- | --- | --- |
| 소프트웨어 | 21 | 주행 기록 회전 누락, 물체 중복 저장, 인식 워커 메모리 부족 |
| 네트워크와 도구 | 7 | 실습실 Wi-Fi 인증서, Jetson SSH 접속 |
| 하드웨어 | 6 | LiDAR 역장착, 배터리 방전, 카메라 내부 값 |
| 미들웨어 | 5 | ROS 노드 간 탐색 실패, Jetson 시계 오류 |

일별 최다는 11월 27일, 11건. 아래는 결과에 영향이 큰 5건이다.

#### SLAM 지도

초기 지도는 벽이 여러 각도로 겹쳤고, 한 바퀴 주행 후 출발점 오차가 8.8 m였다.

| 원인 | 증상 | 조치 |
| --- | --- | --- |
| LiDAR 역장착 | 전방 물체가 185° 방향에 관측 | 스캔 180° 회전 |
| 주행 기록 회전 누락 | 바퀴 회전에도 기록 회전 0° | 바퀴 각도로 회전 직접 계산 |
| 스캔별 빔 개수 불일치 | SLAM이 스캔의 60% 이상 폐기 | 빔 개수 240개 고정 |
| 수동 조종 회전 과다 | 회전 오버슈트 | 직진, 좌 90°, 우 90°, 정지 4개 명령만 사용 |

![[ad-slam.gif|조치 후 지도 작성 주행 4배속 영상]]

조치 후 지도 작성 주행, 4배속.

- 출발점 오차: 8.8 m → 0.14 m
- 지도 범위: 14.6 × 15.5 m → 13.9 × 7.8 m, 중복 벽 제거

![[ad-fig4-slam.png|왼쪽 초기 SLAM 지도 오른쪽 수정 후 지도]]

왼쪽 초기 지도, 오른쪽 수정 후 지도.

#### 지도 분리

- **원인**: 원본 지도로 경로를 계획하면 미관측 회색 영역을 빈 공간으로 해석해 경로가 지도 밖으로 생성된다.
- **조치 1**: 주행 궤적에서 0.5 m 이내만 남긴 통로 지도를 경로 계획용으로 생성.
- **부작용**: 통로 지도를 위치 추정에 쓰면 통로 밖이 모두 벽이 되어 어느 위치에서나 스캔이 일치한다. 위치 오차 1.8 m.
- **조치 2**: 위치 추정은 원본 지도, 경로 계획은 통로 지도로 분리.

| 항목 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 위치 오차 | 1.8 m | 3 cm, 방향 2° |
| 스캔 일치율 | 38% | 86% |

![[ad-fig5-maps.png|왼쪽 위치 추정용 원본 지도 오른쪽 경로 계획용 통로 지도]]

왼쪽 위치 추정용 원본 지도, 오른쪽 경로 계획용 통로 지도.

위치 상실 대비로 전역 스캔 매칭 복구 도구를 구현했다. 1회 9초.

#### 통로 이동기

- **원인**: Nav2가 책상 사이 통로에서 경로 생성에 실패하거나 목표 0.31 m 앞에서 주행을 중단.
- **조치**: 직진과 90° 회전만 쓰는 통로 이동기 구현.

1. **경로 탐색**: 통로 지도에서 A\*로 직진과 90° 꺾임만으로 된 경로 탐색, 꺾임 최소 경로 선택.
2. **주행**: AMCL 위치 기준으로 축 방향 회전 후 다음 모서리까지 직진, 반복.
3. **도착 확인**: 좌우 ±15° 3회 관측으로 물체 재확인.

회전마다 방향 오차가 생기고 이동 거리에 비례해 누적된다. 꺾임 수 최소화가 오차 최소화다.

#### 물체 중복 저장

- **증상**: 같은 물체를 다른 각도에서 보면 새 기억으로 저장. 11월 28일 기억 파일에서 노트북 1대가 여러 기억으로 분할. 컵 1개는 223회 관측, 존재 확률 0.9999, 위치 표준편차 3 mm.
- **원인**: 필터 과신. 초당 5장의 거의 같은 프레임을 독립 증거로 계산해 불확실성이 과소 추정됨. 작은 위치 차이도 다른 물체로 판정.

| 조치 | 내용 |
| --- | --- |
| 같은 물체 판정 | 같은 이름, 0.6 m 이내 기억 병합 |
| 증거 횟수 | 로봇 이동 20 cm마다 확률 1회 갱신 |
| 불확실성 하한 | 위치 표준편차 최소 3 cm |
| 관측 오차 | 방향 0.03 → 0.06 rad, 거리 0.02 → 0.05 m |

- **결과**: 12월 2일 바나나 2개 기준, 기억 4개 → 2개.

![[ad-fig6-dup.png|왼쪽 11월 28일 중복 저장 수정 전 노트북 분할 오른쪽 12월 2일 수정 후 바나나 2개]]

왼쪽 수정 전 11월 28일, 노트북 1대가 여러 기억으로 분할. 오른쪽 수정 후 12월 2일, 바나나 2개가 기억 2개.

#### 메모리

- **증상**: 인식 워커 GPU 메모리 할당 실패, 4회 중 3회.
- **수치**: 워커 1개 약 4.65 GB 사용. `free` 기준 여유 2.0 GB, GPU 실사용 가능 0.15 GB.
- **원인**: 파일 캐시 약 2.4 GB 점유. Jetson은 CPU와 GPU가 메모리를 공유하지만 GPU는 파일 캐시를 회수하지 못한다.
- **조치**: 모델 파일 로딩 중 해당 파일 캐시를 지속 해제.
- **결과**: 4회 연속 성공, 재부팅 없이 워커 재시작 가능.

### 실험

#### 수정 전후 비교

실기에서 같은 방법으로 측정했다.

| 측정 항목 | 수정 전 | 수정 후 |
| --- | --- | --- |
| SLAM 사용 스캔 비율 | 38% | 100%, 경고 0 |
| 제자리 90° 회전 주행 기록 | 0° | 90.5°, LiDAR 기준 88.5° |
| 한 바퀴 출발점 오차 | 8.8 m | 0.14 m |
| AMCL 로봇 위치 | 1.8 m 오차, 스캔 일치 38% | 3 cm, 2°, 스캔 일치 86% |
| 카메라 초점 값 fx | 615, 임시값, 방향 오차 약 60% | 386.98, 실측값 |
| 인식 워커 재시작 | 재부팅 필요 | 재부팅 없이 성공 |

- 물체 인식과 특징 추출 시간: 평균 130 ms, 최대 158 ms.

#### 11월 28일 주행

| 항목 | 결과 |
| --- | --- |
| 질문 횟수 | 3 |
| 목표 도착과 발견 | 3 / 3 |
| 이동당 꺾임 | 2~3회 |
| 질문부터 발견까지 | 93~112초 |

#### 12월 2일 주행

자율 순찰 중 음성 질문. 순찰 중단 후 바나나 위치로 이동해 발견.

![[ad-patrol.gif|12월 2일 자율 순찰 중 기억 지도 영상]]

12월 2일 자율 순찰 중 기억 지도. 원본 10배속 영상을 4배속으로 재생.

| 항목 | 설정과 결과 |
| --- | --- |
| 순찰 경로 | 위아래 두 통로를 잇는 13개 지점, 지점당 4초 정지 |
| 인식 대상 | "a yellow banana", "a cup" |
| 혼동 물체 제외 | 모니터, 공유기, 스위치를 함께 질의 후 제외 |
| 탐지 기준값 | 0.08, 누운 바나나 점수 0.15 미만 |
| 질문 처리 | 순찰 목표 취소 후 1초 뒤 탐색 전환 |
| 질문 결과 | "Where is the banana?", 존재 확률 1.00으로 발견 |
| 인식 거리 | 바나나 약 1 m 이내, 텀블러 0.5 m에서 컵으로 검출, 점수 0.32 |

#### 한계

| 한계 | 수치 | 현재 대응 |
| --- | --- | --- |
| 맵 끝쪽 위치 상실 | x 약 7 m 부근 | 순찰 경로에서 제외 |
| 컵 오검출 | 컵 기억 6개 중 5개 오검출 | 반복 관측으로 순위 분리 |
| 모니터를 노트북으로 검출 | 노트북 기억 19개 중 대부분 | "computer monitor" 함께 질의, 해당 상자 제외 |
| 회전 중 관측 | 영상 번짐 | 회전 중 기억 중지, 물체를 통로 근처에 배치 |

- **컵 오검출의 순위**: 반복 관측 후 실제 컵 p 0.06 → 0.5로 1순위. 오검출 기억은 p 0.07~0.20 유지.
- **남은 문제**: 탐지 기준값이 전체 물체 공통값. 바나나 검출을 위해 0.08로 낮추자 컵 오검출이 증가.

### 정리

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


- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- 지능형로봇 강의자료, 서울시립대학교, 2026년 2학기.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<p class="back-link"><a href="/Work/">Work</a></p>
