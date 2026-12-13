---
title: "Ralphthon 1 : Connecting Two Arms"
---
<div class="lang-toggle"><a href="/Work/Ralphthon/Ralphthon-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### The Event and the Track

On December 15, we are competing in Ralphthon Physical, a hackathon where people decide what to build and coding agents handle the implementation.

Our team is in Track 1, Zero Shot Robots. The track uses Dream Labs' robot model, Dream-1, to move a real robot arm. The key point is putting the robot to work without training it for each robot first.

Two days before the event, we held a pre-meeting to check the hardware. This part is a record of that session.

![[ralph-setup.jpg]]

The pre-meeting workbench. The purple arm is the follower that performs the task; the black arm in front is the leader a person steers.

#### Connecting the Hardware

We connected two SO-101 arms to a laptop. Each arm consists of one USB serial board and six servos, and all twelve servos responded at 1 Mbps. At first only one arm was detected; the second cable we had connected belonged to a webcam, not the arm.

We told the leader and follower apart by servo voltage. One side ran at 5 V and the other at 12 V; the follower, which carries the load, is the 12 V side.

To watch the arms' state in real time, we built a separate monitor window. It updates the position, load, temperature, and voltage of all twelve joints at about 110 Hz.

![[ralph-monitor.png]]

#### Calibration

Calibration records each joint's reference point and range of motion. We first tried skipping it. We reused the values left in the follower's servos, and copied the follower's ranges to the leader, which had none.

The software treated the arms as calibrated, but the actual motion did not match.

![[ralph-teleop-2.gif]]

With the leader's ranges wrong, the follower takes the wrong pose.

We recalibrated both arms from scratch. Moving each joint slowly to both ends to record its range took a little over a minute per arm. After that, teleoperation worked correctly right away.

![[ralph-teleop.gif]]

#### Dream-1 Instead of Training

The usual sequence is to record dozens of human-steered demonstrations, train a policy on them, and then run it autonomously. The laptop we use has no GPU, so training alone would take days.

Dream-1 skips that step. Given camera images, the joint state, and a natural-language task, it returns the next joint targets. The model is designed to work even on tasks and scenes it has not seen before.

#### Runtime Environment

Dream Labs' robot runtime requires Ubuntu and Python 3.12. Since the laptop runs Windows, we chose Ubuntu on WSL2 and used usbipd to pass the arm and cameras into WSL. The arm appeared as a serial device, and both cameras at 1280×720 and about 27 frames per second. Right after the connection, the gripper servo missed one reply, but on retry all six responded normally.

#### Camera Placement

When running a single arm, Dream-1 requires two cameras: a wrist camera on the gripper that watches the fingertips, and a table camera that looks down on the whole workspace.

The wrist camera must be aimed so that both jaw tips are in frame when the gripper is open, with the fixed jaw at the bottom center. If a jaw leaves the frame, the model grasps beside the object or pushes it away. After several adjustments, we got the view below.

![[ralph-wrist.jpg]]

The wrist camera view: target blocks beyond the open jaws.

![[ralph-table.jpg]]

#### Next Steps

Hardware connection, calibration, teleoperation, and camera placement are done. What remains is the Dream-1 setup, a dry run that does not move the arm, and the first autonomous motion. We will do this on event day.

#### Behind the Scenes

Event day overlaps with my physics final. I will head to the exam room right after the event.

</div>

<p class="back-link"><a href="/en/Work/Ralphthon/">Ralphthon</a></p>
