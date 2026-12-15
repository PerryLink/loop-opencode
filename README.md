# loop-opencode
[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/loop-opencode)

*A [**Loop Engineering**](https://github.com/PerryLink/loop-everything) workflow prototype — 11-phase state machine + guard plugins for OpenCode (agent integration pending).*

> **Status: v0.1.0 prototype.** An 11-phase workflow state machine with guard plugins, routing helpers and state persistence. The main loop is **not yet wired to an OpenCode session** (see [Current status](#current-status)).

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-%E2%89%A51.0-000000?logo=bun)](https://bun.sh/)
[![Version](https://img.shields.io/badge/version-0.1.0-blue)]()
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[**English**](#loop-opencode) | [**中文**](#中文)

<a id="current-status"></a>

## Current status

**Prototype — not yet an autonomous OpenCode driver.** The state machine, guard plugins and helper modules are present and unit-tested. What is missing is the central integration:

- `runLoop()` does not spawn an OpenCode session, does not wait for an agent, and does not parse agent output (the SAP parser exists but is not called by the loop).
- It no longer self-advances phases/convergence or auto-declares completion. It prints the instruction for the current phase once and exits; a human/agent must update `.loop-opencode/state.json` before the next run.
- Convergence requires verification evidence (phase contract + `10-verification.md` artifact + `verification_pass_count >= 1`); a bare `convergence_counter` is no longer enough.

### Implemented

- 11-phase state machine, phase transitions, atomic state persistence and `.bak` recovery.
- 8 gate plugins: **G1** context usage, **G2** token budget, **G3** dependency install, **G4** dangerous operations, **G5** file changes, **G6** completion declaration, **Gate State Guard**, **Permission Block**.
- Routing/classification helpers (`P0/P1/P2`), convergence counters, termination checks and watchdog.
- `--goal` / positional requirement parsing, `--init` with embedded templates (works from a standalone binary), standalone Bun binary build.

### Not implemented yet

- Driving the OpenCode CLI (`spawn` / session / wait) and updating the state machine from agent output.
- Automatic phase transitions — until this is wired up, the CLI is a state inspector / phase-instruction emitter.
- The "content safety" and "plan confirmation" gates described in older docs are not part of the current guard set; G1/G2 are context-usage and token-budget gates.

## Quick Start

```bash
# Clone and install
git clone https://github.com/PerryLink/loop-opencode.git
cd loop-opencode
bun install

# Run directly
bun run src/index.ts --init
bun run src/index.ts --goal "Build a CLI weather app in Python"

# Or build a standalone binary
bun run build
./dist/loop-opencode --init
./dist/loop-opencode --goal "Create a REST API with Express and TypeScript"
```

Requirements: **Bun >= 1.0**. OpenCode CLI will be required once the main-loop integration is implemented.

## FAQ

### Q: How is loop-opencode different from running OpenCode CLI directly?
A: It is intended to wrap OpenCode with an 11-phase state machine, guard plugins and a convergence/termination policy. **In the current prototype the wrapper does not call OpenCode yet**: it stores the workflow state and prints the current phase instruction, so the design-implement-test-verify cycle is not automated end-to-end.

### Q: What do the 8 safety gates protect against?
A: **G1** checks context usage (`context_usage_pct`). **G2** checks the per-phase token budget. **G3** intercepts risky dependency-install commands/registries. **G4** blocks dangerous shell operations (`rm -rf /`, `dd`, fork bombs, path escapes, etc.). **G5** audits file mutation scope and protects system files. **G6** validates completion declarations (P0 cleared, key phase contracts completed). **Gate State Guard** prevents the agent from tampering with `gate_state.json`. **Permission Block** blocks agent edits to `opencode.json` permission settings.

### Q: Can I pause and resume a loop?
A: State is written to `.loop-opencode/state.json` (with atomic rename and `.bak` recovery), so a restart in the same project reuses the existing state. There is no `--state-file` flag; the state path is fixed.

### Q: What happens when the agent gets stuck in a loop?
A: The routing, convergence-counter and termination helpers exist, but automatic re-routing inside a running agent loop is not wired up yet (see above). Running the prototype merely reports the current phase and termination status.

### Q: Is this production-ready?
A: No. This is a v0.1.0 prototype. The central OpenCode integration is not implemented, and the system-level E2E coverage of a real agent run is absent. See [Current status](#current-status).

## Related Projects

| Project | Description | Repo |
|---------|------------|------|
| loop-everything | Meta-index and aggregation hub for all loop-* projects | [PerryLink/loop-everything](https://github.com/PerryLink/loop-everything) |
| loop-superpowers | Pure Skill mini-loops for Claude Code | [PerryLink/loop-superpowers](https://github.com/PerryLink/loop-superpowers) |
| loop-codex | Dual-channel (JSON-RPC + CDP) driver for Codex Desktop | [PerryLink/loop-codex](https://github.com/PerryLink/loop-codex) |
| loop-copilot | Closed-loop driver for GitHub Copilot SDK | [PerryLink/loop-copilot](https://github.com/PerryLink/loop-copilot) |
| loop-cursor | Closed-loop driver for Cursor IDE SDK | [PerryLink/loop-cursor](https://github.com/PerryLink/loop-cursor) |
| loop-deepseek | Self-built ReAct agent loop for DeepSeek API | [PerryLink/loop-deepseek](https://github.com/PerryLink/loop-deepseek) |
| loop-ollama | Self-built ReAct agent loop for local Ollama models | [PerryLink/loop-ollama](https://github.com/PerryLink/loop-ollama) |
| loop-antigravity | Closed-loop driver for Google Antigravity / Gemini | [PerryLink/loop-antigravity](https://github.com/PerryLink/loop-antigravity) |
| loop-openclaw | Multi-agent loop config generator for OpenClaw Gateway | [PerryLink/loop-openclaw](https://github.com/PerryLink/loop-openclaw) |
| loop-windsurf | Autonomous coding loop driver for Windsurf IDE | [PerryLink/loop-windsurf](https://github.com/PerryLink/loop-windsurf) |
| loop-aider | Multi-phase ReAct loop wrapping Aider CLI | [PerryLink/loop-aider](https://github.com/PerryLink/loop-aider) |

## License

Apache License 2.0 © 2026 Perry Link. See [LICENSE](./LICENSE) for full text.

---

<a id="中文"></a>

## 中文说明

**loop-opencode** 是一个面向 OpenCode CLI 的工作流原型——包含 11 阶段状态机、闸门插件、路由辅助函数与状态持久化。**当前 v0.1.0 的主循环尚未真正接入 OpenCode 会话**（见下方“当前状态”）。

### 当前状态

**原型——还不是自主 OpenCode 驱动。** 状态机、闸门插件与辅助模块已实现并有单元测试，但核心接线尚未完成：

- `runLoop()` 不启动 OpenCode 会话、不等待 agent，也不解析 agent 输出（SAP 解析器存在但主循环没有调用）。
- 它不再自转推进 phase/收敛计数或在无证据时自动宣告完成；当前只输出一次当前 phase 指令后退出，需要人工/外部 agent 更新 `.loop-opencode/state.json` 后再运行。
- 收敛必须同时具备验证证据（phase 合约 + `10-verification.md` 产物 + `verification_pass_count >= 1`），单靠 `convergence_counter` 不再视为完成。

### 已实现

- 11 阶段状态机、阶段转换、原子状态写入与 `.bak` 恢复。
- 8 道闸门插件：**G1** 上下文使用率、**G2** token 预算、**G3** 依赖安装、**G4** 危险操作、**G5** 文件变更、**G6** 完成声明、**Gate State Guard**、**Permission Block**。
- P0/P1/P2 路由/分类辅助函数、收敛计数器、终止检查与 watchdog。
- `--goal`/位置参数解析、`--init`（模板已内嵌，独立二进制也可用）、Bun 单二进制构建。

### 尚未实现

- 调用 OpenCode CLI（`spawn`/会话/等待）以及把 agent 输出写回状态机。
- 自动 phase 推进——在接线完成前，CLI 只是状态查看器/phase 指令输出器。
- 旧文档里的“内容安全”和“计划确认”闸门并不在当前闸门集合中；G1/G2 分别是上下文使用率与 token 预算闸门。

### 快速开始

```bash
git clone https://github.com/PerryLink/loop-opencode.git
cd loop-opencode
bun install
bun run src/index.ts --init
bun run src/index.ts --goal "用 Python 写一个命令行天气应用"

# 或构建独立二进制
bun run build
./dist/loop-opencode --init
./dist/loop-opencode --goal "用 Python 写一个命令行天气应用"
```

环境要求：**Bun >= 1.0**。OpenCode CLI 将在主循环接线完成后才成为必需依赖。
