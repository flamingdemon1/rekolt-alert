# Rékolt Alert handoff · 2 December 2026

Build a responsive Kreol Morisien crop assistant and demonstrate simulated soil pH readings stored in Oracle for the hackathon.

## Verified state

| GitHub branch | Verified tip | Implementation |
| --- | --- | --- |
| experiment/kreol-voice | b912ad4 | my.t ASR, DeepSeek Flash chat and my.t speech output; local launcher, interruptible playback and reduced duplicate prompt context. |
| experiment/soil-ph-demo | 2adbd2c | Wokwi ESP32 sketch, circuit, Oracle table and protected ORDS ingestion script under demo/soil-ph/. |
| main | fb5b2fe | Includes the merged hosted conversation fallback fix (PR 5). |

This handoff records the voice branch at b912ad4. Other local worktrees contain edits or staged files. Their presence does not establish that the Windows clone is synced. Check status before continuing there. For commands and source entry points see [AGENTS.md](AGENTS.md).

## Test evidence and limits

- Live Oracle test observed in the conversation: anonymous POST returned HTTP 401. An authenticated PowerShell request produced an APEX row for plot-1, source simulated, raw 2048, pH 7. This validates PC-to-Oracle ingestion.
- The workspace schema is WKSP_REKOLT, alias rekolt. The client uses the rekolt_demo_sensor_writer role. Keep the client secret on the sending computer.
- Prior session reported 82 backend and 10 frontend tests passing. Exact tested revision is unconfirmed. No suite rerun in this documentation pass.
- Native-speaker accuracy, off-topic handling, end-to-end 1–2 second response time and shared deployment remain unverified. Earlier voice trials included wrong-script transcripts and an off-topic utterance interpreted as a tomato symptom.

## Next steps

1. Kavish: follow the sensor branch README, run sketch.ino with diagram.json, leave ENDPOINT empty and capture three original JSON events at different knob positions. Wokwi output is still pending.
2. Shihad: submit those events via the tested OAuth route, verify IDs and values in REKOLT_DEMO_PH, then chart PH against RECEIVED_AT in APEX. Label the readings simulated. Verify duplicate and invalid readings using the README checks.
3. Inshiraah: evaluate recorded farmer turns against known transcripts. Shihad: use those cases to test interruptions, off-topic replies and speech-end to first audible response before selecting fine-tuning work.
