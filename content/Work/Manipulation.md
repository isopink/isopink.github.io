---
title: "Manipulation"
date: 2026-12-14
---
<div class="lang-toggle"><a href="/en/Work/Manipulation">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

<nav class="work-toc" aria-label="목차"><div class="work-toc-title">목차</div><ul><li class="toc-h3"><a href="#so-101">SO-101</a></li><li class="toc-h4"><a href="#%EA%B0%9C%EC%9A%94">개요</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4">하드웨어</a></li><li class="toc-h4"><a href="#%EB%AA%A8%EB%8B%88%ED%84%B0%EB%A7%81">모니터링</a></li><li class="toc-h4"><a href="#%EC%BA%98%EB%A6%AC%EB%B8%8C%EB%A0%88%EC%9D%B4%EC%85%98">캘리브레이션</a></li><li class="toc-h4"><a href="#%EC%A0%9C%EC%96%B4-%EB%AA%A8%EB%8D%B8">제어 모델</a></li><li class="toc-h4"><a href="#wsl2-%ED%99%98%EA%B2%BD">WSL2 환경</a></li><li class="toc-h4"><a href="#%EC%B9%B4%EB%A9%94%EB%9D%BC-%EB%B0%B0%EC%B9%98">카메라 배치</a></li><li class="toc-h4"><a href="#%EC%82%AC%EC%A0%84-%EB%AF%B8%ED%8C%85-%EC%99%84%EB%A3%8C-%EC%83%81%ED%83%9C">사전 미팅 완료 상태</a></li><li class="toc-h3"><a href="#rebot-b601-rs">reBot B601-RS</a></li><li class="toc-h4"><a href="#%EA%B0%9C%EC%9A%94-1">개요</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4-1">하드웨어</a></li><li class="toc-h4"><a href="#%EC%B9%B4%EB%A9%94%EB%9D%BC">카메라</a></li><li class="toc-h4"><a href="#can-%EC%97%B0%EA%B2%B0">CAN 연결</a></li><li class="toc-h4"><a href="#%EA%B7%B8%EB%A6%AC%ED%8D%BC">그리퍼</a></li><li class="toc-h4"><a href="#%EC%86%90%EB%AA%A9-%EC%B6%A9%EB%8F%8C">손목 충돌</a></li><li class="toc-h4"><a href="#%EB%8F%99%EC%8B%9C-%EA%B5%AC%EB%8F%99">동시 구동</a></li><li class="toc-h4"><a href="#4%EB%B2%88-%EB%AA%A8%ED%84%B0-%EB%B0%9C%EC%97%B4">4번 모터 발열</a></li><li class="toc-h4"><a href="#dream-1-%EC%97%B0%EA%B2%B0">Dream-1 연결</a></li><li class="toc-h4"><a href="#%EA%B4%80%EC%A0%88-%EB%B0%A9%ED%96%A5">관절 방향</a></li><li class="toc-h4"><a href="#%EB%8C%80%EC%8B%9C%EB%B3%B4%EB%93%9C">대시보드</a></li><li class="toc-h4"><a href="#%EC%B5%9C%EC%A2%85-%EC%8B%9C%EC%97%B0">최종 시연</a></li><li class="toc-h4"><a href="#%EB%8B%A4%EC%9D%8C-%EB%8B%A8%EA%B3%84">다음 단계</a></li><li class="toc-h4"><a href="#%EC%B6%9C%EC%B2%98">출처</a></li></ul></nav>

<details class="work-toc-inline"><summary>목차</summary><ul><li class="toc-h3"><a href="#so-101">SO-101</a></li><li class="toc-h4"><a href="#%EA%B0%9C%EC%9A%94">개요</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4">하드웨어</a></li><li class="toc-h4"><a href="#%EB%AA%A8%EB%8B%88%ED%84%B0%EB%A7%81">모니터링</a></li><li class="toc-h4"><a href="#%EC%BA%98%EB%A6%AC%EB%B8%8C%EB%A0%88%EC%9D%B4%EC%85%98">캘리브레이션</a></li><li class="toc-h4"><a href="#%EC%A0%9C%EC%96%B4-%EB%AA%A8%EB%8D%B8">제어 모델</a></li><li class="toc-h4"><a href="#wsl2-%ED%99%98%EA%B2%BD">WSL2 환경</a></li><li class="toc-h4"><a href="#%EC%B9%B4%EB%A9%94%EB%9D%BC-%EB%B0%B0%EC%B9%98">카메라 배치</a></li><li class="toc-h4"><a href="#%EC%82%AC%EC%A0%84-%EB%AF%B8%ED%8C%85-%EC%99%84%EB%A3%8C-%EC%83%81%ED%83%9C">사전 미팅 완료 상태</a></li><li class="toc-h3"><a href="#rebot-b601-rs">reBot B601-RS</a></li><li class="toc-h4"><a href="#%EA%B0%9C%EC%9A%94-1">개요</a></li><li class="toc-h4"><a href="#%ED%95%98%EB%93%9C%EC%9B%A8%EC%96%B4-1">하드웨어</a></li><li class="toc-h4"><a href="#%EC%B9%B4%EB%A9%94%EB%9D%BC">카메라</a></li><li class="toc-h4"><a href="#can-%EC%97%B0%EA%B2%B0">CAN 연결</a></li><li class="toc-h4"><a href="#%EA%B7%B8%EB%A6%AC%ED%8D%BC">그리퍼</a></li><li class="toc-h4"><a href="#%EC%86%90%EB%AA%A9-%EC%B6%A9%EB%8F%8C">손목 충돌</a></li><li class="toc-h4"><a href="#%EB%8F%99%EC%8B%9C-%EA%B5%AC%EB%8F%99">동시 구동</a></li><li class="toc-h4"><a href="#4%EB%B2%88-%EB%AA%A8%ED%84%B0-%EB%B0%9C%EC%97%B4">4번 모터 발열</a></li><li class="toc-h4"><a href="#dream-1-%EC%97%B0%EA%B2%B0">Dream-1 연결</a></li><li class="toc-h4"><a href="#%EA%B4%80%EC%A0%88-%EB%B0%A9%ED%96%A5">관절 방향</a></li><li class="toc-h4"><a href="#%EB%8C%80%EC%8B%9C%EB%B3%B4%EB%93%9C">대시보드</a></li><li class="toc-h4"><a href="#%EC%B5%9C%EC%A2%85-%EC%8B%9C%EC%97%B0">최종 시연</a></li><li class="toc-h4"><a href="#%EB%8B%A4%EC%9D%8C-%EB%8B%A8%EA%B3%84">다음 단계</a></li><li class="toc-h4"><a href="#%EC%B6%9C%EC%B2%98">출처</a></li></ul></details>

<div class="work-post">

### SO-101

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

#### 사전 미팅 완료 상태

하드웨어 연결, 캘리브레이션, 텔레오퍼레이션, WSL2 패스스루, 카메라 배치를 완료했다. Dream-1 설정, 무동작 시험 실행, 첫 자율 동작은 12월 15일 대회 당일에 진행한다.

### reBot B601-RS

#### 개요

12월 15일 대회 당일 기록. 사용 로봇 팔은 사전 미팅의 SO-101이 아닌 Seeed reBot B601-RS다. CAN 통신 연결, 관절 시험, 4번 모터 과열, Dream-1 API 연결, 제어 대시보드, 최종 시연 결과를 기록한다.

#### 하드웨어

| 항목 | 값 |
| --- | --- |
| 로봇 팔 | reBot B601-RS |
| 모터 | RobStride 7개, ID 1~7, ID 7은 그리퍼 |
| 통신 | CAN 1 Mbps, 호스트 ID `0xFD` |
| 전원 | Mean Well LRS-600-48, 48 V, 12.5 A |
| USB-CAN 어댑터 | UTC-T01, CANH와 CANL 연결, 종단 저항 120R |
| 제어 PC | Windows 11 노트북 |

![[ralph-rebot-wiring.jpg|배선 중인 reBot B601-RS 로봇 팔과 제어 노트북 USB 허브 3D 출력 카메라 마운트]]

배선 중인 reBot B601-RS. 왼쪽 USB 허브, 오른쪽 아래 제어 노트북. 테이블 위 보라색 부품은 3D 프린터로 출력한 카메라 마운트다.

#### 카메라

reBot 표준 구성은 RealSense 카메라다. 대회에서는 SO-101용 USB 카메라 2대로 대체했다.

| 항목 | 내용 |
| --- | --- |
| 카메라 | SO-101용 USB 카메라 2대, 동일 모델, VID `0C45` |
| 마운트 | 현장 3D 프린터 출력 |
| 배치 | 손목 1대, 작업대 위쪽 1대 |
| Dream-1 입력 | 320×176, 16:9 중앙 자르기 |

카메라 추가 후 Windows 장치 번호가 변경되어 손목과 위쪽 카메라 번호를 재지정했다.

#### CAN 연결

공식 가이드 기준은 Mac, MotorBridge 0.6.1, PCBUSB 0.13이다. 사전 미팅의 WSL2 환경은 SO-101 시리얼 장치 기준이므로 CAN 어댑터는 Windows에 직접 연결했다.

1. **어댑터 인식**: UTC-T01이 `XCAN-USB`, VID `0C72`, PID `000C`로 인식됐다. 드라이버 미설치로 장치 상태는 오류였다.
2. **드라이버**: Windows용 MotorBridge는 `PCANBasic.dll`로 `can0`을 연다. PEAK 드라이버 설치 후 장치명이 `PCAN-USB`로 바뀌고 상태가 정상이 됐다.
3. **전원 차단 스캔**: ID 1~7 무응답, 버스 오류 없음. PC와 어댑터 구간 정상.
4. **48 V 인가 스캔**: `7 motor(s) found`, ID 1~7 각 1회 응답.

카메라 연결 후 어댑터가 장치 목록에서 사라졌다. 어댑터 재연결 후 정상 인식됐다.

#### 그리퍼

ID 7을 0 rad에서 0.2 rad 단위로 14단계 이동했다.

| 항목 | 결과 |
| --- | --- |
| 개방 방향 | + 방향 |
| 이동 범위 | 0 → 3.0 rad |
| 위치 오차 | 0.001 rad 이하 |
| 최대 토크 | 0.40 |

3.0 rad는 시험 상한이다. 기구 끝 도달 신호는 없었다.

![[ralph-rebot-grip.jpg|손목 카메라 시점의 그리퍼 개방 범위, 왼쪽 0 rad 닫힘 오른쪽 3.0 rad 개방]]

손목 카메라 시점. 왼쪽 0 rad 닫힘, 오른쪽 3.0 rad 개방.

#### 손목 충돌

ID 6에 360° 회전을 90° 단위로 명령했다.

| 목표 | 도달 | 최대 토크 |
| --- | --- | --- |
| 1.616 rad | 1.616 rad | 0.26 |
| 3.187 rad | 3.187 rad | 0.54 |
| 4.758 rad | 4.757 rad | 0.66 |
| 6.328 rad | 6.184 rad | 14.00, 중단 |

- **증상**: 6.184 rad에서 토크가 측정 상한에 도달했다.
- **원인**: ID 6의 가동 범위 미확인 상태에서 360° 회전 명령.
- **부작용**: 충돌 직후 위치 값 6.18 rad → 3.50 rad. 이 값 기준으로 복귀해 실제 자세와 기준이 어긋났을 가능성이 있다.
- **조치**: 관절별 역할과 가동 범위를 확인한 뒤 구동하도록 절차를 변경했다.

#### 동시 구동

ID 1~5에 같은 변위를 동시에 주고 원위치로 복귀시켰다. 3초 이동, 1초 유지, 3초 복귀. 정지 조건은 토크 8 또는 위치 오차 0.08 rad 초과.

| ID | +0.1 rad 최대 토크 | +0.3 rad 최대 토크 |
| --- | --- | --- |
| 1 | 0.38 | 0.52 |
| 2 | 0.76 | 0.82 |
| 3 | 3.17 | 3.26 |
| 4 | 2.56 | 2.88 |
| 5 | 0.55 | 0.64 |

두 시험 모두 정지 조건 미발동, 위치 오차 0.01 rad 이내. 복귀 후 정지 상태 토크는 ID 3이 2.0, ID 4가 1.6이다. 두 관절이 팔 무게를 받친다.

#### 4번 모터 발열

- **증상**: 관절 가동 범위 측정 중 ID 4 모터 온도 92 °C. 토크 인가, 자세 유지 상태.
- **관련 수치**: ID 4는 정지 상태에서도 토크 1.6을 유지한다. 토크 인가 중에는 정지 상태에서도 팔 무게를 계속 받친다.
- **조치**: 가동 범위 측정 중단. 토크 차단 시 팔 낙하 위험이 있어 자세 유지 해제와 재가동을 금지했다.
- **원인 분석**: 당시 대시보드의 자동 정지 조건은 토크와 위치 오차뿐이었다. 온도는 감시 항목이 아니었다.

![[ralph-rebot-j4-heat.jpg|J4 모터 92도 과열 경고 화면과 토크 인가 상태]]

과열 경고 화면. J4 모터 92 °C, 토크 인가 상태.

과열 이후 대시보드에 관절별 온도 표시를 추가했다. 기준은 60 °C 주의, 70 °C 고온 경고. 추가 후 모터 온도는 31 ~ 33 °C였다.

#### Dream-1 연결

Dream Labs 라이브러리에 reBot B601-DM 설정 `seeed_faas`가 포함되어 있다. 이 설정으로 손끝 자세를 관절 각도로 바꾸는 역기구학을 클라이언트에서 계산한다.

| 문제 | 조치 |
| --- | --- |
| 기본 모델이 YAM 양팔 기준 | 팔 1대를 오른팔로 입력, 왼팔은 휴식 자세와 검은 화면으로 채움 |
| `embodiment` 누락 오류 | 라이브러리의 reBot 설정을 함께 전달 |
| 그리퍼 키 거부 | `state.right_gripper` 대신 `state.right_grip`, 0 닫힘 1 개방 |
| 간헐적 SSL 연결 끊김 | 최대 3회 자동 재시도 |

SSL 끊김은 2회 발생했다. 서버는 약 10초간 요청이 없으면 세션을 닫는다. 클라이언트가 닫힌 연결을 재사용해 첫 요청이 실패했다.

| 항목 | 값 |
| --- | --- |
| 응답 형식 | 48행 × 7, 관절 6개와 그리퍼 |
| 1회 응답 분량 | 1.6초 |
| 정책 준비 | 40.6 ~ 75초, 역기구학 컴파일 |
| 요청 1회 | 7.0 ~ 8.5초 |

첫 미리보기 소요 시간은 83초다. 정책 준비 75초, 요청 8.5초. 미리보기 첫 행이 측정 자세와 일치해 상태 변환을 검증했다.

#### 관절 방향

`seeed_faas`는 DM 모델 기준이다. RS 모델과 관절 방향이 다를 수 있다.

| 관절 | DM 가동 범위 | RS 시험 결과 | 부호 |
| --- | --- | --- | --- |
| 2 | -2.97 ~ 0 rad | +0.3 rad 정상 이동 | -1 |
| 3 | -3.14 ~ 0 rad | +0.3 rad 정상 이동 | -1 |
| 1, 4, 5, 6 | | 미확인 | 미정 |

DM 기준으로는 ID 2와 3의 + 방향이 막혀 있어야 한다. RS에서는 + 방향으로 정상 이동했으므로 부호를 반전했다.

#### 대시보드

수동 조작과 Dream-1 실행을 위한 브라우저 대시보드 `station.py`를 작성했다. 단일 프로세스가 CAN 버스, 카메라, Dream-1 클라이언트를 관리한다.

| 기능 | 내용 |
| --- | --- |
| 제어 주기 | 50 Hz |
| 속도 제한 | 관절 0.5 rad/s, 그리퍼 1.0 rad/s |
| 자동 정지 | 토크 기준 초과 또는 위치 오차 0.25 rad 초과 시 현재 자세 유지 |
| Dream-1 이동 제한 | 실행 시작 자세 기준 ±0.6 rad |
| 실행 잠금 | 관절 방향 확인, 토크 인가, 위쪽 카메라 연결 전 실행 불가 |
| 자세 표시 | URDF 정기구학으로 옆면과 윗면 자세 표시 |
| 비상 정지 | Space 키 |

![[ralph-rebot-desk.jpg|reBot B601-RS 제어 노트북과 작업 환경]]

제어 노트북과 reBot 작업 환경.

Dream-1 실행 중 역기구학 계산에서 `SVD did not converge` 오류가 발생했다. 대시보드는 자세 유지로 전환됐다.

#### 최종 시연

![[ralph-rebot-final.gif|최종 시연 4배속 영상, 파란 블록 파지 실패]]

최종 시연, 4배속.

- **결과**: 실패. 팔이 접힌 자세에서 위쪽으로 펴지며 작업대 위 파란 블록에서 멀어졌다. 파지 실패.
- **원인**: 미확인. 관절 1, 4, 5, 6 방향 미검증 상태.

#### 다음 단계

1. 온도 경고와 자동 정지 연동 검증.
2. 관절 1, 4, 5, 6 방향 확인, ID 6 점검.
3. `dreamcli`가 Linux 전용이므로 WSL2 Ubuntu 22.04로 환경 이전 후 `dreamcli setup`부터 재진행.

#### 출처

- Dream Labs, "Dream-1 Documentation," docs.dreamlabs.ai, 2026.
- Seeed Studio, "reBot B601-RS Getting Started," wiki.seeedstudio.com, 2026.

</div>

<p class="back-link"><a href="/Work/">Work</a></p>
