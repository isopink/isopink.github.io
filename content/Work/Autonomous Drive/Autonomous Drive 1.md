---
title: "Autonomous Drive 1 : 개요"
---
<div class="lang-toggle"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-1">EN</a></div>

<div class="home-notice"><div class="notice-text">

공사 중입니다.

</div></div>

#### 목표

실습실을 순찰하며 본 물체를 기억하고, 음성 질문을 받으면 기억한 위치로 이동해 다시 확인하는 로봇이다. 2026년 2학기 지능형로봇 기말 프로젝트로, 2인 팀이 개발했다.

- **대상 물체**: 컵, 노트북. 12월 2일 시험에서 바나나 추가.
- **입력**: "Where is the cup?" 형태의 영어 음성 질문.
- **출력**: 후보 위치 방문, 재관측, 발견 여부 보고.

![[ad-drive.gif]]

12월 2일 시험, 2배속. 왼쪽은 실습실, 오른쪽은 기억 지도와 이동 경로다.

#### 결과 요약

| 항목 | 결과 |
| --- | --- |
| 11월 28일 첫 전체 주행 | 질문 3회, 3회 모두 발견 |
| 12월 2일 순찰 중 질문 | 순찰 중단 후 바나나 발견, 존재 확률 1.00 |
| SLAM 출발점 오차 | 8.8 m → 0.14 m |
| AMCL 위치 오차 | 1.8 m → 3 cm |

#### 제약

| 제약 | 내용 | 대응 |
| --- | --- | --- |
| 좁은 통로 | Nav2가 책상 사이 통로에서 경로 생성 실패 | 직진과 90° 회전만 쓰는 통로 이동기 구현, 3편 |
| 센서 높이 | 2D LiDAR는 무릎 높이 단면만 관측 | LiDAR는 책상 하판 높이, 카메라는 기둥으로 상향, 2편 |
| 연산 자원 | 인식 모델과 주행 스택을 Jetson 8 GB 한 대에서 실행 | 모델 로딩 시 파일 캐시 해제, 3편 |

#### 존재 확률

물체는 사람이 옮기고, 인식 모델은 오검출한다. 마지막 관측 위치만으로는 탐색 순서를 정할 수 없다.

각 기억에 존재 확률 p를 함께 저장한다. 다시 관측되면 p가 오르고, 시야 안인데 관측되지 않으면 p가 내려간다. 탐색 순서는 의미 유사도와 p의 곱으로 정한다.

<div class="back-link back-link-row"><a href="/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/Work/Autonomous-Drive/Autonomous-Drive-2">다음 편</a></div>
