/**
 * 闸门装配测试
 *
 * 回归：模板中每个闸门的 path / matches / description 必须与实现模块一致，
 * 避免 G4/G5 指到反向模块，或只匹配大小写单一的工具名。
 */

import { describe, test, expect } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const template = JSON.parse(
  readFileSync(join(root, "templates", "opencode.json"), "utf-8"),
);

type PluginEntry = {
  id: string;
  name: string;
  path: string;
  description: string;
  matches: string[];
};

const beforePlugins: PluginEntry[] = template.plugins["tool.execute.before"];
const sessionStopPlugins: PluginEntry[] = template.plugins["session.stop"];

function byId(list: PluginEntry[], id: string): PluginEntry {
  const found = list.find((p) => p.id === id);
  if (!found) throw new Error(`模板缺少闸门 ${id}`);
  return found;
}

describe("模板闸门装配", () => {
  test("G1/G2 指向上下文与预算闸门", () => {
    const g1 = byId(beforePlugins, "G1");
    const g2 = byId(beforePlugins, "G2");
    expect(g1.path).toBe("plugin/guard-g1.ts");
    expect(g1.description).toContain("context_usage_pct");
    expect(g2.path).toBe("plugin/guard-g2.ts");
    expect(g2.description).toContain("phase_budget");
  });

  test("G4=危险操作(guard-g4) 且匹配大小写 Bash；G5=文件变更(guard-g5) 且匹配 Write/Edit", () => {
    const g4 = byId(beforePlugins, "G4");
    const g5 = byId(beforePlugins, "G5");
    expect(g4.path).toBe("plugin/guard-g4.ts");
    expect(g4.name).toContain("危险操作");
    expect(g4.matches).toContain("Bash");
    expect(g4.matches).toContain("bash");

    expect(g5.path).toBe("plugin/guard-g5.ts");
    expect(g5.name).toContain("文件变更");
    expect(g5.matches).toContain("Write");
    expect(g5.matches).toContain("write");
    expect(g5.matches).toContain("Edit");
    expect(g5.matches).toContain("edit");
  });

  test("G4 模块确实是危险操作，G5 模块确实是文件变更", () => {
    const g4 = readFileSync(join(root, "plugin", "guard-g4.ts"), "utf-8");
    const g5 = readFileSync(join(root, "plugin", "guard-g5.ts"), "utf-8");
    expect(g4).toContain("危险操作闸门");
    expect(g4).toContain("rm -rf /");
    expect(g5).toContain("文件变更范围闸门");
    expect(g5).toContain("PROTECTED_PATHS");
  });

  test("G6 只挂在 session.stop，且完成声明工具名与实现一致", () => {
    expect(beforePlugins.some((p) => p.id === "G6")).toBe(false);
    const g6 = byId(sessionStopPlugins, "G6");
    expect(g6.path).toBe("plugin/guard-g6.ts");
    expect(g6.matches).toContain("session.stop");
  });

  test("模板引用的所有插件文件都存在", () => {
    const all = [...beforePlugins, ...sessionStopPlugins, ...template.hooks.post_tool_use];
    for (const entry of all) {
      expect(existsSync(join(root, entry.path))).toBe(true);
    }
  });
});
