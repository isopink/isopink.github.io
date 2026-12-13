---
title: "Ralphthon 1 : Connecting Two Arms"
---
<div class="lang-toggle"><a href="/Work/Ralphthon/Ralphthon-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### People Decide, Agents Build

On December 15, we are competing in Ralphthon Physical. It is a hackathon where people only decide what to build, and coding agents do the building.

Our team is in Track 1. Dream Labs and Seeed Studio set this track, and the task is to move a real robot arm with Dream Labs' robot model, Dream-1. The track is called Zero Shot Robots: the robot is put to work without being taught first.

Two days before the event, the team met for a pre-meeting.

![[ralph-setup.jpg]]

The purple arm does the work. The black arm in front is the one a person holds and steers.

#### Which One Is the Leader

We plugged two SO-101 arms into a laptop. At first only one showed up. The second cable we plugged in turned out to belong to a webcam, not the arm. Only after we used the cable coming out of the board did a second port appear.

Each arm has six servos, and all twelve answered.

Robot arms come in pairs: a leader that a person moves by hand, and a follower that copies it. They were hard to tell apart by looks, so we read the servo voltages. One side ran at 5 V, the other at 12 V. The follower, which has to do the heavy lifting, is the 12 V one. That settled it.

We wanted to see the joint values, so we opened a monitor window. All twelve joints across both arms update more than a hundred times a second.

![[ralph-monitor.png]]

#### Calibration Cannot Be Skipped

Calibration tells the robot where the middle and both ends of each joint are. It felt tedious, so we tried to skip it.

The follower's servos still held values from an earlier calibration. The leader had only the middle, not the ends. So we lent the follower's ranges to the leader. The program said calibration was done.

When we moved it, it was not. In the end we redid both arms from scratch, turning each joint slowly from one end to the other. Trying to save a one-minute job cost us more time.

#### It Follows

Once we redid it, it worked right away. Grab the black arm and move it, and the purple arm follows exactly.

![[ralph-teleop.gif]]

![[ralph-teleop-2.gif]]

#### Dream-1 Instead of Recording

The usual order goes like this. Record a person steering the arm dozens of times, train a model on those recordings, and only then does the robot move on its own.

This laptop has no GPU. Training alone would take days.

Dream-1 skips that process. Send it camera images, the joint state, and a sentence like "pick up the red block," and it returns the next motion. It is said to work even on tasks and scenes it has never seen. That is why the event asks us to use it.

#### Ubuntu Inside Windows

Reading the docs, we hit a snag. The tool that runs the robot works only on Ubuntu. This laptop runs Windows.

Luckily, Ubuntu was already installed in WSL. We installed a tool that hands USB devices over to WSL and moved the arm and cameras from Windows to the Ubuntu side. The arm showed up, and both cameras streamed 27 frames a second. Right after the handover, the gripper servo skipped one reply, but when we asked again, all six answered.

#### Two Cameras

With a single arm, Dream-1 wants two cameras. One sits on the gripper and watches the fingertips; the other looks down on the whole table from above.

We remounted the wrist camera several times. At first the jaws sat in a corner of the frame; next they were not in view at all. The jaw tips need to be at the bottom center of the frame for the model to grasp objects properly.

![[ralph-wrist.jpg]]

What the wrist camera sees: blocks beyond the open jaws.

![[ralph-table.jpg]]

#### What Is Left

The arms are connected, the follower copies the leader, and two cameras watch the same scene.

What remains is handing the arm to Dream-1 for the first time. That is a story for event day.

</div>

<p class="back-link"><a href="/en/Work/Ralphthon/">Ralphthon</a></p>
