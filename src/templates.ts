/**
 * 内嵌模板
 *
 * 用 Bun 的 text import 把 templates/ 下的文件编译进二进制，
 * 避免编译后的单文件在无 templates/ 目录的环境中 `--init` 时找不到模板。
 *
 * @module templates
 */

import stateTemplateJson from "../templates/state.json" with { type: "text" };
import agentsTemplate from "../templates/AGENTS.md" with { type: "text" };
import opencodeTemplateJson from "../templates/opencode.json" with { type: "text" };

// resolveJsonModule 会把 .json 的类型推断成对象，但 `with { type: "text" }`
// 在运行时返回字符串；这里按运行时实际类型收敛。
const stateTemplate = stateTemplateJson as unknown as string;
const opencodeTemplate = opencodeTemplateJson as unknown as string;

/** 模板文件名 → 内容 */
export const EMBEDDED_TEMPLATES: Readonly<Record<string, string>> = {
  "state.json": stateTemplate,
  "AGENTS.md": agentsTemplate,
  "opencode.json": opencodeTemplate,
};
