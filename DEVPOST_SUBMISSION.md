# Chipper-8

## Elevator pitch

Chipper-8 turns a CHIP-8 emulator into a 1977 hardware logic bench: every instruction, register, pixel, timer and historical interpreter quirk is visible, rewindable and exportable. It is both a playable retro console and a computer-architecture studio that runs entirely offline.

## Links

- Live demo: https://aariv.xyz/chipper-8/
- Repository: https://github.com/draarivpatel-ui/chipper-8

## 30-second judge walkthrough

1. **0-6 seconds:** Open the live workbench and click **Run 30s Judge Demo** once. The button loads the XOR collision lab and drives the real CPU engine through a deterministic 30-second virtual scenario.
2. **6-14 seconds:** Point to the live proof card above the workbench. Its instruction count, sprite-draw count, erase-collision count, final state hash and PASS verdict are measured from the completed run rather than hardcoded.
3. **14-22 seconds:** Watch the same collision lab running on the canvas. Use **STEP -1 OP** once to show exact time travel rolling back registers, memory, pixels, coverage and the trace together.
4. **22-27 seconds:** Choose **COMPARE INTERPRETERS** and point out that the three profile results come from executions on independent CPU instances.
5. **27-30 seconds:** Choose **REPLAY + VERIFY** or **RUN SELF-TESTS** to close on deterministic audit verification.

## 60-second judge demo script

1. **0-8 seconds:** Open the live workbench and choose **SHOW XOR COLLISION**. Point out the verification strip and the `VF` collision latch as the sprite draw and erase behavior is demonstrated on the real machine.
2. **8-18 seconds:** Select **Pong** in **01 // CARTRIDGE ROM BANK**, press **RUN [SPACE]**, then **HALT**. Use **STEP +1 OP** twice and **STEP -1 OP** once. The instruction trace, register file, RAM window, coverage total and time-depth readout (initially `0 / 256 captured`) all move together.
3. **18-28 seconds:** Choose **COMPARE INTERPRETERS**. In the quirk matrix, compare `VIP '77`, `C48 '90`, `SCHIP` and `LIVE`; the readout is backed by executed micro-program probes rather than static lookup text.
4. **28-38 seconds:** Change **HARDWARE PROFILE** to `COSMAC VIP 1977`, then flip one of the DIP switches such as **SW1: STATIC I (FX55/65)** or **SW2: SHIFT USES VY (8XY6/E)**. The live column and subsequent execution reflect the historical behavior.
5. **38-46 seconds:** Open the active cartridge source in **05 // ASSEMBLER WORKSPACE**. Point to **ASSEMBLE + LOAD** and **EXPORT .ch8**: the four games are assembled from readable source in the browser.
6. **46-54 seconds:** Choose **AUDIT JSON**, then **REPLAY + VERIFY**. Explain that the deterministic trace is replayed step by step and sealed with an unkeyed SHA-256 tamper-detection digest.
7. **54-60 seconds:** Finish with **RUN SELF-TESTS**. The in-page list covers checksum vectors, opcode round trips, quirk divergence, exact step-back restoration, bookmark encoding, exports and tamper detection.

## Inspiration

Most emulators hide the machine behind a canvas. Chipper-8 was inspired by front-panel computers and bench equipment: if a learner asks what an instruction did, the answer should be visible in registers, memory, pixels, timers, a trace and an exact undo step. CHIP-8 is small enough to teach in one sitting, but its historical quirks are rich enough to make implementation details matter.

## What it does

- Executes all 35 classic CHIP-8 instructions with 4096 bytes of RAM, a 64x32 XOR framebuffer, sixteen registers, a 16-level stack and 60 Hz delay and sound timers.
- Assembles readable CHIP-8 source with a two-pass symbolic assembler and loads four original cartridges: Pong, Catch, Navigator and Blaster.
- Shows the live CPU register file, a 16-row instruction trace, a PC-centered RAM window, pixel readouts and bounded safety diagnostics.
- Provides hardware profiles for `SCHIP-1.1 / Modern`, `COSMAC VIP 1977` and `CHIP-48 1990`, plus DIP overrides for load/store indexing, shift source and offset jumps.
- Captures up to 256 complete machine states so **STEP -1 OP** restores registers, stack, PC, timers, keys, quirks, diagnostics, random-state cursor, RAM and VRAM exactly.
- Includes a quirk-profile matrix with live measured probes, an opcode-family coverage heatmap, multi-address breakpoints and one-click diagnostic showcases.
- Exports state JSON, deterministic trace JSON, audit JSON, CSV and Markdown reports. Audit artifacts carry canonical digests and replay verification.
- Encodes profile, DIP overrides, clock rate and cartridge selection in a `#c8=` URL-hash bookmark.
- Supports a full keyboard bench, a persisted shortcut disable switch, live status announcements, print-friendly output and three phosphor or paper display themes.

## How we built it

`engine.js` implements the CPU, memory, timers, display, quirks, diagnostics, deterministic tracing and snapshot restoration. `assembler.js` performs symbol collection in pass one and emission or validation in pass two. `roms.js` stores the four cartridge sources. `clock.js` separates opcode execution rate from 60 Hz timer ticks. `studio.js` builds the exact-undo ring, coverage tracker, quirk probes, audit exporter, replay verifier, bookmark codec and self-test runner. `sha256.js` is a dependency-free FIPS 180-4 implementation shared by browser and Node. `app.js` wires the hardware-bench interface without a build step or runtime package dependency.

## Challenges

- Preserving exact state across time travel, including RAM, VRAM, timers, input latches, diagnostics and the deterministic random cursor.
- Modeling historical quirks accurately when `VF` is both an operand and a collision or carry result.
- Making the assembler accept useful labels and data tables without confusing register names, special operands and single-letter labels.
- Keeping pointer, virtual-keypad and physical-keyboard input independent so releasing one source does not cancel another.
- Producing audit artifacts that are useful and honest: the digest detects edits after export, but it is not a signature.

## Accomplishments

- A complete architecture lesson fits in one offline page without hiding the machine state.
- Undo is exact by construction because it uses the same validated snapshot and restore machinery as the deterministic tracer.
- The quirk matrix reports measured divergence from executed probes on independent CPU instances.
- The repository carries 420 zero-dependency Node tests plus a 58-check headless browser audit and 16 in-page self-tests.
- The four playable cartridges are original assembly programs, inspectable and editable in the page.

## What we learned

Small vintage systems are excellent teaching artifacts because their entire state can be made legible. The project also reinforced that debugging features are most trustworthy when they reuse the same serialization and replay paths as the verification suite, rather than maintaining parallel approximations.

## What's next

- Add Super-CHIP 128x64 high-resolution mode with explicit compatibility warnings.
- Add configurable memory watchpoints for reads and writes around `FX55` and `FX65`.
- Add a visual trace scrubber that links time-machine depth, coverage cells and RAM changes.
- Expand the cartridge library while keeping every game inspectable as assembly source.

## Assistance disclosure

Machine-learning-based coding tools helped draft and refactor portions of the implementation and documentation. Aariv Patel directed the work, reviewed and edited the output, and takes responsibility for the final submission. Verification claims are anchored in the checked-in Node and browser audit suites.

## Local verification

```sh
npm test
```

The checked-in script is `node --test --test-reporter=spec`. The optional browser audit command is `node scripts/audit-headless.mjs`.
