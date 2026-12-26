---
title: "Where Is My Cup"
date: 2026-12-12
description: "실습실을 순찰하며 물건을 확률로 기억하고, 음성 질문에 직접 찾아가 확인하는 로봇."
cover: "work-cover-cup.png"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive">EN</a></div>

<div class="work-progress" aria-hidden="true"></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<div class="work-post">

<p class="work-lead">실습실을 순찰하며 물건을 확률로 기억하고, 음성 질문에 직접 찾아가 확인하는 로봇.</p>

### 물건 찾는 로봇의 출발

#### 방금 내려놓은 컵은 어디로 갔을까

방금 내려놓은 컵을 어디에 뒀는지 까먹는 일은 생각보다 자주 생긴다. 2026년 2학기 지능형로봇 기말 프로젝트 주제를 고를 때, 우리는 그 단순한 불편에서 출발했다. 로봇이 실습실을 돌아다니며 눈에 보이는 물건을 알아서 기억해 뒀다가, 내가 영어로 "Where is the cup?"이라고 물으면 기억해 둔 자리로 직접 가서 아직 거기 있는지 확인해 주는 것이다. 처음엔 컵과 노트북만 잡았고, 12월 2일 시험에서는 바나나를 하나 더 얹었다.

![[ad-drive.gif|12월 2일 순찰 중 질문과 바나나 재확인 주행, 왼쪽 실습실 오른쪽 기억 지도와 이동 경로]]

12월 2일 시험 주행을 2배속으로 돌린 영상이다. 왼쪽이 실제 실습실이고, 오른쪽이 로봇 머릿속의 기억 지도와 이동 경로다.

막상 실습실에 로봇을 내려놓자 현실적인 제약 세 가지가 바로 발목을 잡았다. 책상 사이 통로는 생각보다 훨씬 좁아서 ROS 2 기본 내비게이션인 Nav2가 아예 길을 못 만들었다. 2D LiDAR는 무릎 높이만 훑고 지나가니 책상 위에 놓인 컵이나 노트북은 보이지도 않았다. 거기에 비전 인식 모델과 주행 스택 전체를 8 GB짜리 Jetson Xavier NX 한 대에 구겨 넣어야 했다. 결국 하드웨어 층수부터 직접 짠 통로 이동기, 메모리 캐시 해제까지 전부 이 세 가지 제약에서 나왔다.

더 까다로운 건 물체가 가만히 있지 않는다는 점이다. 사람은 컵을 옮기고, 인식 모델은 엉뚱한 물건을 컵이라고 우긴다. 마지막으로 본 자리 하나만 믿고 달려갔다간 헛걸음하기 십상이다. 그래서 **모든 기억에 존재 확률 $p$를 함께 달아두기로 했다.** 같은 자리에서 또 보이면 $p$가 올라가고, 시야 안에 들어왔는데 안 보이면 $p$가 내려간다. 질문을 받으면 의미 유사도에 이 존재 확률을 곱해서 가장 그럴듯한 자리부터 찾아간다.

#### 센서 높이에 맞춰 쌓은 3층 하드웨어

TurtleBot3 플레이트를 3층으로 쌓았다. 부품을 먼저 얹고 나중에 고민한 게 아니라, 두 센서가 봐야 할 높이부터 정해 두고 거기에 층수를 맞췄다. 1층 바닥판에 바퀴와 OpenCR, 배터리를 두고 그 위에 Jetson Xavier NX를 끼워 넣었다.

핵심은 2층과 3층이다. 2층의 2D LiDAR LDS-02는 바닥판에서 0.35 m 높이에 맞춰 스캔 평면이 딱 책상 하판을 스치게 했다. 이렇게 해두니 책상 다리를 일일이 예외 처리할 필요 없이 책상 자체가 깔끔한 벽으로 잡힌다. 반대로 깊이 카메라 D455f는 기본 높이에선 책상 위가 아예 안 보여서 기둥을 세워 바닥에서 0.815 m 높이인 3층까지 끌어올렸다.

![[ad-fig1-robot.jpg|로봇 하드웨어 구성, 왼쪽부터 분해도 기둥 설치 전 기둥 설치 후]]

왼쪽부터 분해도, 기둥을 세우기 전, 그리고 기둥을 세워 카메라 시야를 확보한 뒤의 모습이다.

### 인식, 기억, 그리고 위치 추정

#### 순찰에서 재확인까지의 전체 흐름

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig2-system-motion-slow.webp|순찰과 기억, 음성 질문, 후보 순위, 이동, 재확인, 1차 미발견 재시도 루프와 2차 발견 보고 흐름 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-motion-slow-dark.webp|순찰과 기억, 음성 질문, 후보 순위, 이동, 재확인, 1차 미발견 재시도 루프와 2차 발견 보고 흐름 애니메이션]]

</div>
</div>

실선이 우리가 직접 짠 모듈, 점선이 가져다 쓴 모델과 도구다. Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy와 Fast DDS 위에서 돌아간다. 동작은 크게 질의 전 순찰과 질의 후 탐색으로 갈린다. 순찰할 때는 NanoOWL과 OpenCLIP으로 물체를 잡아내고 D455f 깊이로 지도 좌표를 계산해 확률 기억에 쌓는다. 그러다 음성 질문이 들어오면 노트북의 faster-whisper가 텍스트로 바꿔 로봇에 넘긴다. 로봇은 의미 유사도와 존재 확률의 곱으로 상위 3곳을 추린 뒤, Cartographer 지도 위에서 AMCL로 자기 위치를 잡으며 통로 이동기로 움직인다. 도착해서 다시 카메라로 훑어보고 있으면 보고하고, 없으면 바로 다음 후보로 넘어간다.

#### ViT 기반 NanoOWL과 OpenCLIP

물체 검출엔 ViT 기반 오픈 보캐퓰러리 모델인 NanoOWL을 썼다. OWL-ViT B/32 백본을 TensorRT로 최적화해서 Jetson Xavier NX에서 실시간으로 돌렸다. 이미지를 패치 토큰으로 잘라 Vision Transformer 인코더로 특징을 뽑고, 텍스트 프롬프트 임베딩과의 유사도로 경계 상자를 찾는 구조다. 고정 클래스에 묶여 있지 않다는 게 제일 편했다. 12월 2일 시험에서 바나나를 갑자기 추가할 때도 모델을 다시 학습시킬 필요 없이 프롬프트만 던져 바로 잡아냈다.

검출된 영역은 OpenCLIP ViT-B-32에 넣어 512차원 특징 벡터로 기억한다. 음성 질문이 들어오면 질문 텍스트 벡터 $q$와 기억해 둔 특징 벡터 $f_k$의 코사인 유사도에 존재 확률 $p_k$를 곱해 방문 순위를 매긴다.

$$\text{score}_k = \frac{q \cdot f_k}{\|q\|\|f_k\|} \cdot p_k$$

실제 로봇에서 물체 검출부터 특징 추출까지 걸린 시간은 평균 130 ms, 길어도 158 ms였다.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-nanoowl-v2.png|ViT 기반 NanoOWL 패치와 텍스트 질의 유사도 행렬, 혼동 물체 상자 제외, 512차원 특징 저장 구조 도식]]

</div>
<div class="theme-figure-dark">

![[ad-fig-nanoowl-v2-dark.png|ViT 기반 NanoOWL 패치와 텍스트 질의 유사도 행렬, 혼동 물체 상자 제외, 512차원 특징 저장 구조 도식]]

</div>
</div>

#### 픽셀 하나를 지도 좌표로 옮기기

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-motion-slow.webp|검출 픽셀 좌표 u, v, 깊이 Z가 내부 행렬 역변환, 장착 위치 B, 로봇 자세 A를 거쳐 지도 좌표로 변환되는 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-motion-slow-dark.webp|검출 픽셀 좌표 u, v, 깊이 Z가 내부 행렬 역변환, 장착 위치 B, 로봇 자세 A를 거쳐 지도 좌표로 변환되는 애니메이션]]

</div>
</div>

카메라 화면에 바운딩 박스가 떴다고 로봇이 거기로 갈 수 있는 건 아니다. 픽셀 좌표 $u, v$와 깊이 값 $Z$를 세 번의 좌표 변환을 거쳐 지도 위 한 점으로 옮겨야 한다. 카메라 내부 행렬 $K$의 역행렬로 카메라 기준 3차원 좌표를 복원하고, 로봇 몸체에 카메라가 달린 장착 변환 $B$를 곱해 로봇 좌표로 바꾼 뒤, 마지막으로 AMCL이 추정한 현재 로봇 자세 $A$를 얹어야 비로소 전역 지도 좌표가 나온다.

#### 칼만 필터와 베이즈 필터로 만든 확률 기억

기억 하나에는 세 가지가 들어간다. 무엇인지 나타내는 512차원 CLIP 특징 벡터, 어디에 있는지 나타내는 위치 $\mu$와 불확실성 공분산 $\Sigma$, 그리고 얼마나 확신하는지 나타내는 존재 확률 $p$다.

물체는 일단 제자리에 놓여 있다고 보고 정지 상태 칼만 필터로 위치를 갱신한다. 상태 전이 행렬은 항등 행렬이고, 새 관측 위치 $z_t$와 관측 노이즈 공분산 $Q_t$가 들어올 때마다 칼만 이득 $K_t$를 구해 평균과 공분산을 업데이트한다.

$$K_t = \Sigma_{t-1}(\Sigma_{t-1} + Q_t)^{-1}$$

$$\mu_t = \mu_{t-1} + K_t(z_t - \mu_{t-1}), \qquad \Sigma_t = (I - K_t)\Sigma_{t-1}$$

존재 확률 $p$는 로그 오즈 $l_t = \ln \frac{p_t}{1 - p_t}$ 형태의 이진 베이즈 필터로 다룬다.

$$l_t = l_{t-1} + \ln \frac{P(z_t \mid m)}{P(z_t \mid \neg m)}, \qquad p_t = \frac{1}{1 + e^{-l_t}}$$

물체가 실제로 있을 때 검출될 확률을 0.8, 없을 때 오검출될 확률을 0.1로 잡았다. 계산해 보면 물체가 보일 때마다 로그 오즈에 $+2.08$이 쌓이고, 시야 안에 있어야 할 자리에서 안 보이면 $-1.50$이 깎인다. 의미 유사도가 아무리 높아도 최근에 안 보인 자리는 자연스럽게 뒤로 밀리니, 이미 치워진 옛날 자리를 먼저 찾아가는 헛수고가 확 줄어든다.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-kalman-v2.webp|정지 상태 칼만 필터 공분산 융합과 베이즈 로그 오즈 시그모이드 갱신, 표준편차 3 cm 하한 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig-kalman-v2-dark.webp|정지 상태 칼만 필터 공분산 융합과 베이즈 로그 오즈 시그모이드 갱신, 표준편차 3 cm 하한 애니메이션]]

</div>
</div>

<div class="bayes-lab" data-l="0" data-n="0" data-hist="0.50"><div class="bayes-lab-head"><span class="bayes-lab-title">존재 확률 로그 오즈 실험</span></div><div class="bayes-lab-readout"><div class="bayes-lab-stat"><span>로그 오즈 l<sub>t</sub></span><strong data-out="l">0.00</strong></div><div class="bayes-lab-stat"><span>존재 확률 p<sub>t</sub></span><strong data-out="p">0.500</strong></div><div class="bayes-lab-stat"><span>갱신 횟수</span><strong data-out="n">0</strong></div></div><div class="bayes-lab-bar" aria-hidden="true"><div class="bayes-lab-fill" style="width:50%"></div></div><div class="bayes-lab-actions"><button type="button" onclick="var r=this.closest('.bayes-lab'),l=parseFloat(r.dataset.l)+(2.08),n=parseInt(r.dataset.n,10)+1,p=1/(1+Math.exp(-l)),h=(r.dataset.hist+' → '+p.toFixed(2)).split(' → ').slice(-6).join(' → ');r.dataset.l=l.toFixed(4);r.dataset.n=n;r.dataset.hist=h;r.querySelector('[data-out=l]').textContent=(l>=0?'+':'')+l.toFixed(2);r.querySelector('[data-out=p]').textContent=p.toFixed(3);r.querySelector('[data-out=n]').textContent=n;r.querySelector('.bayes-lab-fill').style.width=(p*100).toFixed(1)+'%';r.querySelector('[data-out=h]').textContent=h;">관측 +2.08</button><button type="button" onclick="var r=this.closest('.bayes-lab'),l=parseFloat(r.dataset.l)+(-1.5),n=parseInt(r.dataset.n,10)+1,p=1/(1+Math.exp(-l)),h=(r.dataset.hist+' → '+p.toFixed(2)).split(' → ').slice(-6).join(' → ');r.dataset.l=l.toFixed(4);r.dataset.n=n;r.dataset.hist=h;r.querySelector('[data-out=l]').textContent=(l>=0?'+':'')+l.toFixed(2);r.querySelector('[data-out=p]').textContent=p.toFixed(3);r.querySelector('[data-out=n]').textContent=n;r.querySelector('.bayes-lab-fill').style.width=(p*100).toFixed(1)+'%';r.querySelector('[data-out=h]').textContent=h;">시야 안 미관측 −1.50</button><button type="button" class="is-reset" onclick="var r=this.closest('.bayes-lab');r.dataset.l='0';r.dataset.n='0';r.dataset.hist='0.50';r.querySelector('[data-out=l]').textContent='0.00';r.querySelector('[data-out=p]').textContent='0.500';r.querySelector('[data-out=n]').textContent='0';r.querySelector('.bayes-lab-fill').style.width='50%';r.querySelector('[data-out=h]').textContent='0.50';">초기화</button></div><div class="bayes-lab-trail" data-out="h">0.50</div></div>

![[ad-fig3-memory.jpg|왼쪽 깊이 카메라 검출 화면 오른쪽 11월 28일 주행 기억 지도와 통로 이동기 경로]]

왼쪽이 깊이 카메라 검출 화면, 오른쪽이 11월 28일 주행에서 쌓인 기억 지도다. 점마다 존재 확률 $p$가 찍혀 있고 주황 선이 통로 이동기가 잡은 경로다.

#### Cartographer Graph SLAM과 파티클 필터

사전 지도는 2D Graph SLAM인 Cartographer로 그렸다. 프론트엔드가 연속 LiDAR 스캔을 로컬 서브맵에 정합해 궤적 노드를 쌓으면, 백엔드가 루프 클로저 제약을 포함한 포즈 그래프의 비선형 최소제곱 오차를 최소화해서 누적된 드리프트를 한 번에 당겨 맞춘다.

$$x^* = \arg\min_{x} \sum_{(i,j) \in \mathcal{C}} e_{ij}(x_i, x_j)^{\top} \Omega_{ij} e_{ij}(x_i, x_j)$$

여기서 $x_i$와 $x_j$는 궤적 노드의 자세, $\mathcal{C}$는 제약 쌍 집합, $e_{ij}$는 정합 오차, $\Omega_{ij}$는 정보 행렬이다.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-graphslam-v2.png|Cartographer 2D 포즈 그래프의 보정 전 누적 오차 8.8 m 궤적과 루프 폐합 0.14 m 최적화 경로 비교 도식]]

</div>
<div class="theme-figure-dark">

![[ad-fig-graphslam-v2-dark.png|Cartographer 2D 포즈 그래프의 보정 전 누적 오차 8.8 m 궤적과 루프 폐합 0.14 m 최적화 경로 비교 도식]]

</div>
</div>

지도 $m$이 준비되면 주행 중 자기 위치는 파티클 필터 기반 AMCL이 맡는다. 로봇 자세 $x_t$의 사후 분포를 $J$개 가중 파티클 $\{x_t^{[i]}, w_t^{[i]}\}_{i=1}^{J}$로 근사한다. 오도메트리 입력 $u_t$로 각 파티클을 $x_t^{[i]} \sim p(x_t \mid u_t, x_{t-1}^{[i]})$처럼 흩뿌린 뒤, 현재 LiDAR 스캔 $z_t$가 원본 지도와 얼마나 잘 맞는지로 가중치 $w_t^{[i]} \propto p(z_t \mid x_t^{[i]}, m)$를 매기고, 저분산 $1/J$ 간격으로 리샘플링한다. 혹시 주행 중 완전히 길을 잃어도 지도 전체에 파티클을 고르게 다시 뿌려 위치를 찾는 MCL 기반 재위치 기능을 붙여 뒀다. 한 번 복구하는 데 약 9초가 걸린다.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-amcl-v2.webp|240빔 스캔 기반 AMCL 파티클 가중치 갱신과 저분산 1/J 재표본화 룰러 애니메이션]]

</div>
<div class="theme-figure-dark">

![[ad-fig-amcl-v2-dark.webp|240빔 스캔 기반 AMCL 파티클 가중치 갱신과 저분산 1/J 재표본화 룰러 애니메이션]]

</div>
</div>

### 실기에서 쏟아진 39건의 문제

#### 8.8 m나 엇나가던 SLAM 지도

시뮬레이션에선 그럴듯하던 코드도 11월 20일 실제 로봇에 올리자마자 문제가 쏟아졌다. 11월 28일 첫 전체 주행에 성공할 때까지 적어 둔 문제만 딱 39건이다. 소프트웨어 21건, 네트워크와 도구 7건, 하드웨어 6건, 미들웨어 5건. 성공 하루 전인 11월 27일에는 하루에만 11건이 터졌다.

제일 먼저 막힌 건 지도였다. 처음 뽑은 실습실 지도는 벽이 여러 각도로 겹쳐서 어디가 통로인지도 알 수 없었다. 한 바퀴 돌고 출발점에 돌아왔을 때 오차가 무려 8.8 m였다. 로그를 뜯어보니 문제 네 개가 한꺼번에 엉켜 있었다. LiDAR가 거꾸로 달려 있어서 전방 물체가 185°에 찍히고 있었고, 바퀴는 도는데 오도메트리 회전각은 0°로 박혀 있었다. 게다가 스캔마다 빔 개수가 제각각이라 Cartographer가 스캔의 60% 이상을 그냥 버리고 있었고, 수동 조종으로 돌릴 때마다 회전이 넘쳐 벽이 계속 밀렸다.

하나씩 잡았다. 스캔은 180° 돌리고, 오도메트리 회전각은 바퀴 각도로 직접 계산했다. 빔 개수는 240개로 못 박고, 수동 조종은 아예 직진, 좌 90°, 우 90°, 정지 네 버튼만 쓰게 제한했다.

![[ad-slam.gif|조치 후 지도 작성 주행 4배속 영상]]

네 가지를 다 고치고 다시 돌린 지도 작성 주행이다. 4배속으로 재생했다.

효과는 바로 나왔다. 한 바퀴 출발점 오차가 **8.8 m에서 0.14 m로** 줄었고, 중복 벽 때문에 14.6 × 15.5 m까지 부풀어 있던 지도도 13.9 × 7.8 m로 딱 맞아떨어졌다.

![[ad-fig4-slam.png|왼쪽 초기 SLAM 지도 오른쪽 수정 후 지도]]

왼쪽이 벽이 겹쳐 있던 처음 지도, 오른쪽이 네 가지 원인을 다 잡고 난 뒤의 지도다.

#### 지도를 둘로 나눈 이유

지도가 멀쩡해지니 이번엔 경로 계획이 말썽이었다. 원본 지도를 그대로 넘기니 스캔이 안 닿은 회색 영역을 빈 공간으로 착각해서 실습실 벽 바깥으로 길을 뚫어 버렸다. 그래서 로봇이 실제로 지나간 궤적에서 0.5 m 이내만 남기고 나머지는 싹 막아 버린 통로 지도를 따로 만들었다.

그런데 이 통로 지도를 위치 추정에도 같이 썼더니 더 큰 문제가 터졌다. 통로 바깥이 전부 벽으로 칠해져 있다 보니 로봇이 어디에 서 있든 LiDAR 스캔이 다 그럴듯하게 맞아 버린 것이다. 위치 오차가 1.8 m까지 튀었다. 결국 지도를 역할대로 완전히 쪼갰다. 위치 추정은 진짜 벽이 담긴 원본 지도로, 경로 계획은 안전한 통로 지도로 분리하자 위치 오차가 **1.8 m에서 3 cm와 방향 2°로** 내려앉았고 스캔 일치율도 38%에서 86%까지 올라왔다.

![[ad-fig5-maps.png|왼쪽 위치 추정용 원본 지도 오른쪽 경로 계획용 통로 지도]]

왼쪽이 위치 추정용 원본 지도, 오른쪽이 경로 계획용 통로 지도다.

#### Nav2를 버리고 만든 통로 이동기

지도를 나눠 놔도 ROS 2 기본 내비게이션인 Nav2는 책상 사이 좁은 통로에서 여전히 쩔쩔맸다. 아예 경로를 못 만들거나 목표 0.31 m 앞에서 멈춰 서 버렸다. 범용 곡선 주행에 매달릴 이유가 없었다. 실습실은 직각 통로니까, 직진과 90° 회전만으로 움직이는 통로 이동기를 직접 짰다.

통로 지도 위에서 A\*로 직진과 90° 꺾임만으로 된 길을 찾되 **꺾임 횟수가 제일 적은 경로**를 고른다. 로봇은 한 번 돌 때마다 방향 오차가 생기고, 그 오차는 직진할수록 거리에 비례해 커진다. 덜 꺾는 게 곧 덜 틀어지는 길이다. 주행할 때는 AMCL 위치에 맞춰 축 방향으로 돌고 다음 모서리까지 직진하는 걸 반복하다가, 도착하면 좌우 ±15°로 세 번 고개를 돌려 물체를 확인한다.

### 필터 과신과 8 GB 메모리의 벽

#### 초당 5프레임이 만든 필터 과신

11월 28일 주행이 끝나고 기억 파일을 열어 봤다가 웃픈 광경을 봤다. 같은 노트북 한 대가 각도마다 다른 물체로 쪼개져 있었고, 컵 하나는 223번 관측되면서 존재 확률 0.9999에 위치 표준편차 3 mm라는 말도 안 되는 확신도를 찍고 있었다.

원인은 교과서에서만 보던 **필터 과신**이었다. 초당 5장씩 들어오는 거의 똑같은 프레임을 매번 독립된 새 증거로 칼만 필터에 밀어 넣으니 공분산 $\Sigma$가 너무 작아져 버린 것이다. 위치가 몇 센티미터만 흔들려도 기존 기억과 아예 다른 물체라고 판정했다. 중요한 건 프레임 숫자가 아니라 독립된 증거의 수였다. 로봇이 20 cm 움직일 때마다 확률을 한 번만 갱신하게 바꾸고, 같은 이름으로 0.6 m 안에 들어오면 한 기억으로 합쳤다. 위치 표준편차 하한도 3 cm로 묶고, 관측 오차 역시 방향 0.03 → 0.06 rad, 거리 0.02 → 0.05 m로 현실에 맞게 키웠다. 그러자 12월 2일 시험에서 4개로 쪼개지던 바나나 2개의 기억이 깔끔하게 2개로 잡혔다.

![[ad-fig6-dup.png|왼쪽 11월 28일 중복 저장 수정 전 노트북 분할 오른쪽 12월 2일 수정 후 바나나 2개]]

왼쪽이 수정 전 11월 28일 기록, 오른쪽이 수정 후 12월 2일 기록이다. 바나나 2개가 정확히 기억 2개로 정리됐다.

#### GPU 메모리를 가로막던 리눅스 파일 캐시

가장 허무하면서도 찾기 까다로웠던 건 메모리 문제였다. 인식 워커 하나가 약 4.65 GB를 쓰는데, 띄울 때마다 4번 중 3번은 GPU 메모리 할당 실패로 뻗었다. 이상한 건 `free`로 보면 여유 메모리가 2.0 GB나 남는데 정작 GPU가 손댈 수 있는 메모리는 0.15 GB뿐이었다는 점이다.

파고들어 보니 리눅스 파일 캐시가 약 2.4 GB를 쥐고 있었다. Jetson은 CPU와 GPU가 물리 메모리를 같이 쓰지만, GPU는 CPU처럼 파일 캐시를 스스로 비우고 가져다 쓰지 못한다. 모델 파일을 읽어 들이면서 해당 파일의 페이지 캐시를 계속 해제해 주도록 고쳤더니 그 뒤로는 4번 연속 한 번도 안 뻗고, 재부팅 없이 워커를 다시 띄울 수 있게 됐다.

### 두 번의 실전 주행과 남은 한계

#### 수정 전후 숫자로 확인한 변화

다섯 가지 문제를 고친 뒤 실제 로봇에서 같은 조건으로 다시 쟀다. SLAM 스캔 사용률은 38%에서 경고 0건의 100%가 됐고, 제자리 90° 회전 시 0°로 찍히던 오도메트리는 90.5°로 LiDAR 실측 88.5°에 바짝 붙었다. 임시값 615를 쓰고 있던 카메라 초점 거리 $f_x$도 실측값 386.98로 고쳐 약 60%나 되던 방향 오차를 잡았다.

| 측정 항목 | 수정 전 | 수정 후 |
| --- | --- | --- |
| SLAM 사용 스캔 비율 | 38% | 100%, 경고 0 |
| 제자리 90° 회전 주행 기록 | 0° | 90.5°, LiDAR 기준 88.5° |
| 한 바퀴 출발점 오차 | 8.8 m | 0.14 m |
| AMCL 로봇 위치 | 1.8 m 오차, 스캔 일치 38% | 3 cm, 2°, 스캔 일치 86% |
| 카메라 초점 값 fx | 615, 임시값, 방향 오차 약 60% | 386.98, 실측값 |
| 인식 워커 재시작 | 재부팅 필요 | 재부팅 없이 성공 |

전체 파이프라인은 11월 28일과 12월 2일 두 번 끝까지 돌았다. 11월 28일 첫 주행에서는 질문을 세 번 던졌고, 로봇이 이동당 두세 번 꺾으며 질문 시점부터 93초에서 112초 안에 세 번 모두 목표를 찾아냈다.

12월 2일에는 아예 자율 순찰 도중 음성 질문을 끼워 넣었다. 위아래 통로를 잇는 13개 지점을 돌며 지점마다 4초씩 멈춰 "a yellow banana"와 "a cup"을 찾았고, 헷갈리는 모니터와 공유기, 스위치는 함께 질의해서 걸러냈다. 누운 바나나 점수가 0.15 아래로 떨어져서 탐지 기준값을 0.08까지 내렸다. 순찰하던 중 "Where is the banana?"라고 묻자 1초 만에 순찰 목표를 접고 탐색으로 전환해 바나나 앞으로 갔고, 존재 확률 1.00으로 찾아냈다. 실제 인식 거리는 바나나가 약 1 m 이내, 텀블러는 0.5 m 거리에서 점수 0.32로 컵으로 잡혔다.

![[ad-patrol.gif|12월 2일 자율 순찰 중 기억 지도 영상]]

12월 2일 자율 순찰 중에 기억 지도가 실시간으로 채워지는 모습이다. 원본 10배속 영상을 4배속으로 재생했다.

#### 솔직히 남은 한계와 다음 숙제

주행은 성공했지만 아쉬운 구석도 뚜렷했다. 지도 끝쪽 $x$ 약 7 m 부근에서는 특징이 밋밋해서 AMCL이 위치를 자주 잃었고, 결국 그 구간은 순찰 경로에서 빼야 했다. 회전할 때는 화면이 번져서 오검출이 쏟아지니 회전 중에는 기억을 멈추고 물체도 통로 근처에 두는 쪽으로 타협했다.

제일 신경 쓰였던 건 역시 오검출이다. 모니터를 노트북으로 착각해 노트북 기억 19개 중 대부분이 모니터로 쌓였고, 바나나를 잡겠다고 전체 공통 탐지 기준값을 0.08로 내리자 컵 기억 6개 중 5개가 가짜였다. 그래도 이 가짜 컵 사태는 우리가 만든 **확률 기억이 왜 필요한지 제대로 증명해 준 장면**이기도 했다. 스쳐 지나간 오검출들은 존재 확률이 0.07에서 0.20 사이에 머물렀지만, 반복해서 보인 진짜 컵은 확률이 0.06에서 0.5까지 치고 올라가 결국 탐색 1순위를 가져갔다.

음성 질문부터 후보 순위, 자율 주행, 도착 후 재확인까지 실습실에서 끝까지 굴러가는 로봇을 완성했다. 다음에 이 프로젝트를 더 밀어붙인다면 할 일은 분명하다. 물체마다 따로 탐지 기준값을 줄 수 있게 쪼개서 0.08 공통 기준값 때문에 생기는 컵 오검출을 줄이고, 지도 끝 $x$ 약 7 m 구간에서도 AMCL이 흔들리지 않게 보강해야 한다. 회전 중 영상 번짐까지 잡아서 물체 배치 제약을 없애는 게 마지막 숙제다.

### 출처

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
