---
title: "Manipulation 1 : SO-101"
---
<div class="lang-toggle"><a href="/en/Work/Manipulation/Manipulation-1">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

#### 개요

12월 15일 Ralphthon Physical Track 1, Zero Shot Robots에 참가한다. Dream Labs의 Dream-1 모델로 별도 학습 없이 실제 로봇 팔을 제어하는 트랙이다. 대회 이틀 전 사전 미팅에서 수행한 하드웨어 연결, 캘리브레이션, WSL2 환경 구축, 카메라 배치 결과를 기록한다.

![[ralph-setup.jpg|SO-101 팔로워 보라색 팔과 리더 검은색 팔 연결 구성]]

보라색 팔이 작업을 수행하는 팔로워, 앞쪽 검은 팔이 조종용 리더다.

#### 하드웨어

SO-101 로봇 팔 2대를 노트북에 연결했다. 각 팔은 USB 시리얼 보드 1개와 Feetech STS3215 서보 6개로 구성된다. 관절 6개는 `shoulder_pan`, `shoulder_lift`, `elbow_flex`, `wrist_flex`, `wrist_roll`, `gripper`이며 ID 1~6을 쓴다.

| 항목 | 리더 | 팔로워 |
| --- | --- | --- |
| 포트 | `COM4` | `COM5` |
| 서보 전압 | 5 V | 12 V |
| 서보 수량 | 6개 | 6개 |
| 통신 속도 | 1 Mbps | 1 Mbps |

최초 연결 시 팔 1대만 인식됐다. 원인은 두 번째 USB 케이블이 로봇 팔이 아닌 웹캠 케이블이었기 때문이다. 케이블을 교체하자 서보 12개 모두 1 Mbps에서 응답했다.

#### 모니터링

실시간 상태 점검을 위해 `monitor.py`를 작성했다. `scservo_sdk`의 `GroupSyncRead`로 주소 56부터 8바이트를 읽어 12개 관절의 위치 0~4095, 속도, 부하, 전압, 온도를 약 110 Hz로 갱신한다. 640×480 카메라 영상 2개와 관절 상태를 단일 창에 함께 표시한다.

![[ralph-monitor.png|SO-101 관절 12개 상태와 카메라 2대 실시간 모니터링 화면]]

#### 캘리브레이션

캘리브레이션은 각 관절의 기준점 `homing_offset`과 가동 범위 `range_min`, `range_max`를 기록하는 절차다.

1. **1차 시도**: `quick_calib.py`로 팔로워 EEPROM의 기존 값을 유지하고, 리더는 `homing_offset`만 유지한 채 팔로워의 가동 범위를 복사했다. 소프트웨어는 완료로 인식했으나 리더 가동 범위 불일치로 팔로워가 비정상 자세로 이동했다.
2. **2차 시도**: `lerobot-calibrate`로 팔로워와 리더 양쪽 모두 각 관절을 양 끝까지 이동해 범위를 재기록했다. 소요 시간은 팔당 약 1분이었다.
3. **검증**: `lerobot-teleoperate`에서 `max_relative_target=10`으로 텔레오퍼레이션을 실행해 정상 추종을 확인했다.

![[ralph-teleop-2.gif|1차 캘리브레이션 불일치로 비정상 자세를 취하는 팔로워]]

1차 시도 결과. 리더 가동 범위 불일치로 팔로워가 엉뚱한 자세를 취한다.

![[ralph-teleop.gif|2차 캘리브레이션 후 정상 추종하는 텔레오퍼레이션]]

2차 캘리브레이션 완료 후 정상 동작하는 텔레오퍼레이션.

#### 제어 모델

일반적인 모방학습 파이프라인은 시연 수십 회 녹화 → 정책 학습 → 자율 실행 순서로 진행된다. GPU가 없는 노트북에서는 학습에만 수일이 걸린다.

Dream-1은 학습 단계를 생략한다. 카메라 영상, 관절 상태, 자연어 작업 지시를 입력하면 다음 관절 목표값을 출력한다.

#### WSL2 환경

Dream Labs 실행 도구는 Ubuntu와 Python 3.12를 요구한다. Windows 호스트에 WSL2 Ubuntu 환경을 구성하고 `usbipd`로 로봇 팔과 카메라를 패스스루했다.

| 장치 | WSL2 경로 | 확인 결과 |
| --- | --- | --- |
| 로봇 팔 시리얼 | `/dev/ttyACM0` | 1 Mbps, ID 1~6 응답 |
| 카메라 2대 | `/dev/video0`, `/dev/video2` | V4L2 MJPG, 1280×720, 약 27 fps |

연결 직후 `wsl_scan.py` 스캔에서 ID 6 그리퍼 서보가 1회 무응답했다. 재시도 후 ID 1~6 전부 정상 응답했다.

#### 카메라 배치

단일 팔 운용 시 Dream-1은 카메라 2대를 사용한다. 그리퍼에 장착해 손끝을 보는 손목 카메라와 작업 공간 전체를 내려다보는 테이블 카메라다.

손목 카메라는 두 가지 조건을 맞춰야 한다.

1. 그리퍼 개방 시 양쪽 집게 끝이 모두 화면 안에 들어올 것.
2. 고정 집게가 화면 하단 중앙에 위치할 것.

집게가 화면 밖으로 벗어나면 모델이 물체 옆을 집거나 밀어낸다. 각도를 수차례 조정해 기준 시점을 확보했다.

![[ralph-wrist.jpg|손목 카메라 시점의 개방된 집게와 작업 대상 블록]]

손목 카메라 시점. 개방된 집게 너머로 작업 대상 블록이 보인다.

![[ralph-table.jpg|작업 공간 전체를 내려다보는 테이블 카메라 시점]]

테이블 카메라 시점.

#### 다음 단계

하드웨어 연결, 캘리브레이션, 텔레오퍼레이션, WSL2 패스스루, 카메라 배치를 완료했다. Dream-1 설정, 무동작 시험 실행, 첫 자율 동작은 12월 15일 대회 당일에 진행한다.

<div class="back-link back-link-row"><a href="/Work/Manipulation/">Manipulation</a><a class="series-next" href="/Work/Manipulation/Manipulation-2">다음 편</a></div>
