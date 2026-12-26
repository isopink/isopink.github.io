---
title: "Manipulation 1 : SO-101"
---
<div class="lang-toggle"><a href="/Work/Manipulation/Manipulation-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Overview

Participating in Ralphthon Physical Track 1, Zero Shot Robots, on December 15. The track controls physical robot arms with Dream Labs' Dream-1 model without task-specific training. This log covers hardware bring-up, calibration, WSL2 environment setup, and camera placement completed two days before the event.

![[ralph-setup.jpg|SO-101 purple follower arm and black leader arm setup]]

Purple arm: follower executing tasks. Black arm in front: leader operated by hand.

#### Hardware

Connected two SO-101 robot arms to a laptop. Each arm has one USB serial board and six Feetech STS3215 servos. The six joints are `shoulder_pan`, `shoulder_lift`, `elbow_flex`, `wrist_flex`, `wrist_roll`, and `gripper`, assigned IDs 1 through 6.

| Parameter | Leader | Follower |
| --- | --- | --- |
| Port | `COM4` | `COM5` |
| Servo Voltage | 5 V | 12 V |
| Servo Count | 6 | 6 |
| Baud Rate | 1 Mbps | 1 Mbps |

Only one arm appeared on initial connection. Cause: the second USB cable belonged to a webcam rather than the arm. Action: swapped to the correct cable. Result: all 12 servos responded at 1 Mbps.

#### Monitoring

Wrote `monitor.py` for live telemetry. Using `scservo_sdk` `GroupSyncRead`, it reads 8 bytes from address 56 to poll position 0 to 4095, speed, load, voltage, and temperature across all 12 joints at roughly 110 Hz. Two 640×480 camera feeds and joint states render in a single window.

![[ralph-monitor.png|Live telemetry window showing 12 SO-101 joint states and two camera feeds]]

#### Calibration

Calibration records each joint's `homing_offset` along with its travel limits `range_min` and `range_max`.

1. **First attempt**: Used `quick_calib.py` to keep the follower's EEPROM calibration and copy its travel ranges onto the leader while keeping the leader's `homing_offset`. Software reported completion, but mismatched leader ranges drove the follower into invalid poses.
2. **Second attempt**: Ran `lerobot-calibrate` on both follower and leader, moving each joint through its full range manually. Calibration took about 1 minute per arm.
3. **Verification**: Ran `lerobot-teleoperate` with `max_relative_target=10` and confirmed accurate tracking.

![[ralph-teleop-2.gif|Follower arm moving into unintended poses after mismatched first calibration]]

First attempt: mismatched leader travel ranges drive the follower into unintended poses.

![[ralph-teleop.gif|Normal teleoperation tracking after full recalibration]]

Teleoperation operating normally after full recalibration.

#### Control Model

A standard imitation-learning pipeline follows demonstration recording → policy training → autonomous execution. On a laptop without a GPU, training alone takes several days.

Dream-1 skips training. Given camera images, joint states, and a natural-language task instruction, it outputs the next joint targets directly.

#### WSL2 Environment

Dream Labs' runtime requires Ubuntu and Python 3.12. Configured Ubuntu on WSL2 under Windows and forwarded the arm and cameras via `usbipd`.

| Device | WSL2 Path | Result |
| --- | --- | --- |
| Robot arm serial | `/dev/ttyACM0` | 1 Mbps, IDs 1 to 6 responding |
| Dual cameras | `/dev/video0`, `/dev/video2` | V4L2 MJPG, 1280×720, ~27 fps |

Immediately after passthrough, `wsl_scan.py` saw no response from gripper servo ID 6 on the first scan. On retry, all IDs 1 through 6 responded normally.

#### Camera Placement

Single-arm operation with Dream-1 requires two cameras: a wrist camera mounted on the gripper and a table camera overlooking the workspace.

The wrist camera must meet two alignment constraints.

1. Both gripper tips remain inside the frame when fully open.
2. The fixed jaw sits centered along the bottom edge.

When the jaws leave the frame, the model grasps beside the object or pushes it away. Adjusted the mount across several iterations until both constraints held.

![[ralph-wrist.jpg|Wrist camera view showing open gripper tips and target block]]

Wrist camera view. The target block is visible beyond the open gripper jaws.

![[ralph-table.jpg|Overhead table camera view of the workspace]]

Table camera view.

#### Next Steps

Hardware connection, calibration, teleoperation, WSL2 passthrough, and camera placement are complete. Dream-1 configuration, dry run without arm motion, and the first autonomous execution are scheduled for the event on December 15.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Manipulation/">Manipulation</a><a class="series-next" href="/en/Work/Manipulation/Manipulation-2">Next</a></div>
