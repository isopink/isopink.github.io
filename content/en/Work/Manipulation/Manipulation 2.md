---
title: "Manipulation 2 : Connection"
---
<div class="lang-toggle"><a href="/Work/Manipulation/Manipulation-2">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Manipulation/Manipulation-1">Previous</a></p>

<div class="en-body" lang="en">

#### Overview

Log from the event day, December 15. The arm provided on site was a Seeed reBot B601-RS, not the SO-101 used at the pre-event meeting. This log covers CAN bring-up, joint tests, motor 4 overheating, Dream-1 API integration, a control dashboard, and the final demo.

#### Hardware

| Parameter | Value |
| --- | --- |
| Robot arm | reBot B601-RS |
| Motors | 7 RobStride motors, IDs 1 to 7, ID 7 is the gripper |
| Bus | CAN 1 Mbps, host ID `0xFD` |
| Power | Mean Well LRS-600-48, 48 V, 12.5 A |
| USB-CAN adapter | UTC-T01, CANH and CANL wired, 120R termination |
| Control PC | Windows 11 laptop |

![[ralph-rebot-wiring.jpg]]

reBot B601-RS during wiring. USB hub on the left, control laptop at bottom right. The purple parts on the table are 3D-printed camera mounts.

#### Cameras

The standard reBot setup uses RealSense cameras. The RealSense was not brought on the event day, so the two USB cameras used with the LeRobot SO-101 were substituted.

| Parameter | Detail |
| --- | --- |
| Cameras | Two SO-101 USB cameras, same model, VID `0C45` |
| Mounts | 3D-printed on site |
| Placement | One on the wrist, one above the workspace |
| Dream-1 input | 320×176, 16:9 center crop |

After the cameras were connected, Windows device indices changed, so the wrist and overhead camera indices were reassigned.

#### CAN Bring-up

The official guide targets Mac with MotorBridge 0.6.1 and PCBUSB 0.13. The WSL2 environment from the pre-event meeting was built around the SO-101's serial devices, so the CAN adapter was connected directly to Windows.

1. **Adapter detection**: UTC-T01 enumerated as `XCAN-USB`, VID `0C72`, PID `000C`, with no driver bound and the device in an error state.
2. **Driver**: Confirmed that the Windows build of MotorBridge opens `can0` through `PCANBasic.dll`, then installed the PEAK driver. The device name changed to `PCAN-USB` and its state became normal.
3. **Scan with power off**: No response from IDs 1 to 7 and no bus error. This isolated the PC and adapter segment from the wiring and confirmed it was working.
4. **Scan with 48 V applied**: `7 motor(s) found`, each of IDs 1 to 7 responding once.

After the cameras were connected, the adapter disappeared from the device list. Reconnecting the adapter to the laptop restored detection.

#### Gripper

Moved ID 7 from 0 rad in 14 steps of 0.2 rad, checking the wrist camera at each step.

| Parameter | Result |
| --- | --- |
| Opening direction | Positive |
| Travel | 0 → 3.0 rad |
| Position error | ≤ 0.001 rad |
| Peak torque | 0.40 |

3.0 rad is a test cap. No end-stop contact was detected.

![[ralph-rebot-grip.jpg]]

Wrist camera view. Left: 0 rad, closed. Right: 3.0 rad, open.

#### Wrist Collision

Commanded one full turn on ID 6, split into 90° segments.

| Target | Reached | Peak torque |
| --- | --- | --- |
| 1.616 rad | 1.616 rad | 0.26 |
| 3.187 rad | 3.187 rad | 0.54 |
| 4.758 rad | 4.757 rad | 0.66 |
| 6.328 rad | 6.184 rad | 14.00, aborted |

- **Symptom**: Torque reached its measurement ceiling at 6.184 rad. At the 270° point the wrist camera faced the ceiling.
- **Cause**: A 360° command was sent before each ID's joint role and travel range were confirmed.
- **Side effect**: Right after the collision the position reading jumped from 6.18 rad to 3.50 rad. The return move used that reading, so the reference may no longer match the physical pose.
- **Action**: All further motion runs only after joint roles and ranges are documented.

#### Simultaneous Motion

Applied the same offset to IDs 1 to 5 at once and returned them to the start pose: 3 s out, 1 s hold, 3 s back. Motion stopped automatically above torque 8 or position error 0.08 rad.

| ID | Peak torque at +0.1 rad | Peak torque at +0.3 rad |
| --- | --- | --- |
| 1 | 0.38 | 0.52 |
| 2 | 0.76 | 0.82 |
| 3 | 3.17 | 3.26 |
| 4 | 2.56 | 2.88 |
| 5 | 0.55 | 0.64 |

Neither test hit a stop condition, and position error stayed within 0.01 rad. After returning, ID 3 held 2.0 torque and ID 4 held 1.6. These joints carry the arm's weight.

#### Motor 4 Overheating

The largest problem during the event.

- **Symptom**: During joint range measurement, ID 4 reported a motor temperature of 92 °C. Torque was on and the arm was holding its pose.
- **Related measurement**: ID 4 held 1.6 torque even while stationary. With torque on, it carries the arm's weight continuously, even at rest.
- **Action**: Stopped range measurement and prioritized the overheating response. Because cutting torque could drop the arm, people were cleared from the area and the stop procedure was followed. Releasing the hold and restarting were prohibited.
- **Root cause**: At the time of overheating, the dashboard's automatic hold conditions were torque and position error only. Temperature was not monitored.

![[ralph-rebot-j4-heat.jpg]]

Agent screen at the time of overheating, reporting J4 at 92 °C with torque on.

After the overheating, a per-joint temperature display was added to the dashboard, with a 60 °C caution and a 70 °C high-temperature warning. Motor temperatures measured afterward were 31 to 33 °C.

#### Dream-1 Integration

The Dream Labs library ships a reBot B601-DM configuration, `seeed_faas`. With it, the client runs inverse kinematics to convert tool poses into joint angles.

| Issue | Action |
| --- | --- |
| Base model assumes a bimanual YAM | Sent the single arm as the right arm; filled the left with its rest pose and a black frame |
| Missing `embodiment` error | Passed the library's reBot configuration |
| Gripper key rejected | Used `state.right_grip` instead of `state.right_gripper`, 0 closed to 1 open |
| Intermittent SSL disconnects | Automatic retry, up to 3 times |

SSL disconnects occurred twice. The server closes a session after about 10 s without requests, and the client reused the closed connection, so the first request afterward failed.

| Parameter | Value |
| --- | --- |
| Response shape | 48 rows × 7, six joints plus gripper |
| Motion per response | 1.6 s |
| Policy startup | 40.6 to 75 s, IK compilation |
| Single request | 7.0 to 8.5 s |

The first preview took 83 s from click to result: 75 s of policy startup and 8.5 s for the request. The first row of the preview matched the measured pose at the time, confirming the state conversion.

#### Joint Directions

`seeed_faas` is defined for the DM model, and joint directions may differ on the RS model.

| Joint | DM range | RS test result | Sign |
| --- | --- | --- | --- |
| 2 | -2.97 to 0 rad | Moved +0.3 rad normally | -1 |
| 3 | -3.14 to 0 rad | Moved +0.3 rad normally | -1 |
| 1, 4, 5, 6 | | Unverified | Undetermined |

On the DM model, the positive direction of IDs 2 and 3 should be blocked. On the RS model both moved positive normally, so their signs are inverted.

#### Dashboard

Wrote `station.py` for manual control and Dream-1 execution from a browser. A single process owns the CAN bus, the cameras, and the Dream-1 client.

| Feature | Detail |
| --- | --- |
| Control rate | 50 Hz |
| Speed limit | 0.5 rad/s per joint, 1.0 rad/s gripper |
| Automatic hold | Holds the current pose on torque over threshold or position error over 0.25 rad |
| Dream-1 motion bound | ±0.6 rad from the pose at run start |
| Run lock | Disabled until joint directions are verified, torque is on, and the overhead camera is connected |
| Pose view | Side and top views from URDF forward kinematics |

The Space key is an emergency stop.

![[ralph-rebot-desk.jpg]]

Workstation during the event. The screen shows the agent's working terminal.

![[ralph-rebot-ubuntu.jpg]]

Ubuntu laptop in the afternoon. Claude Code on the left, Codex in the middle, the reBot control dashboard on the right. The per-joint temperature panel sits at the top of the dashboard.

During a Dream-1 run, the inverse kinematics step raised `SVD did not converge`, and the dashboard switched to holding its pose.

#### Final Demo

![[ralph-rebot-final.gif]]

Final demo, 4× speed.

- **Result**: Failed. The arm unfolded upward from its folded pose, moving away from the blue block on the table, and did not grasp it.
- **Cause**: Unconfirmed. The directions of joints 1, 4, 5, and 6 had not been verified.

#### Next Steps

1. Verify that temperature warnings trigger the automatic hold.
2. Verify the directions of joints 1, 4, 5, and 6, and inspect ID 6.
3. Because the official `dreamcli` tool is Linux-only, move the environment to WSL2 Ubuntu 22.04 and start again from `dreamcli setup`.

#### References

- Dream Labs, "Dream-1 Documentation," docs.dreamlabs.ai, 2026.
- Seeed Studio, "reBot B601-RS Getting Started," wiki.seeedstudio.com, 2026.

</div>

<p class="back-link"><a href="/en/Work/Manipulation/">Manipulation</a></p>
