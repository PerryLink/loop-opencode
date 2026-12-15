/**
 * 初始化模板内嵌测试
 *
 * 递归：编译后的单二进制没有 templates/ 目录时，--init 仍必须能写出
 * state.json / CLAUDE.md / opencode.json（通过 Bun text import 内嵌）。
 */

import { describe, test, expect, afterEach } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { initProject } from "../src/init";
import { EMBEDDED_TEMPLATES } from "../src/templates";

const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
});

describe("embedded templates / --init", () => {
  test("内嵌模板包含 state.json / AGENTS.md / opencode.json", () => {
    for (const name of ["state.json", "AGENTS.md", "opencode.json"]) {
      expect(typeof EMBEDDED_TEMPLATES[name]).toBe("string");
      expect(EMBEDDED_TEMPLATES[name]!.length).toBeGreaterThan(0);
    }
    expect(() => JSON.parse(EMBEDDED_TEMPLATES["state.json"]!)).not.toThrow();
    expect(() => JSON.parse(EMBEDDED_TEMPLATES["opencode.json"]!)).not.toThrow();
  });

  test("不含 templates/ 目录的项目根也能完成初始化", () => {
    const dir = mkdtempSync(join(tmpdir(), "loop-open-init-"));
    dirs.push(dir);

    initProject(dir, false);

    const statePath = join(dir, ".loop-opencode", "state.json");
    expect(existsSync(statePath)).toBe(true);
    expect(existsSync(join(dir, ".loop-opencode", "gate_state.json"))).toBe(true);
    expect(existsSync(join(dir, "CLAUDE.md"))).toBe(true);
    expect(existsSync(join(dir, "opencode.json"))).toBe(true);
    expect(existsSync(join(dir, "templates"))).toBe(false);

    const state = JSON.parse(readFileSync(statePath, "utf-8"));
    expect(state.progress.phase).toBe("init");
  });
});
