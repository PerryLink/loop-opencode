/**
 * 工具名归一化与分类
 *
 * OpenCode / 不同客户端对同一工具可能使用不同大小写和命名风格：
 *   Bash / bash / execute_command / run_shell_command
 *   Write / write / write_to_file
 *   Edit / edit / edit_file / replace_in_file
 *   session.stop / stop_session / complete / finish
 *
 * 闸门不应因大小写或下划线风格差异而静默放行，因此统一经本模块判断。
 *
 * @module tool-names
 */

/** 归一化：小写并去掉下划线、连字符和空白 */
export function normalizeToolName(name: string): string {
  return name.trim().toLowerCase().replace(/[_\-\s]/g, "");
}

const SHELL_TOOLS = new Set([
  "bash",
  "sh",
  "shell",
  "terminal",
  "exec",
  "executecommand",
  "runshellcommand",
]);

const WRITE_TOOLS = new Set([
  "write",
  "writetofile",
  "edit",
  "editfile",
  "multiedit",
  "replaceinfile",
  "applypatch",
  "patch",
]);

const COMPLETE_TOOLS = new Set([
  "session.stop",
  "sessionstop",
  "stopsession",
  "complete",
  "finish",
]);

/** 是否为 shell/命令执行类工具 */
export function isShellTool(name: string): boolean {
  return SHELL_TOOLS.has(normalizeToolName(name));
}

/** 是否为写入/编辑文件类工具 */
export function isWriteTool(name: string): boolean {
  return WRITE_TOOLS.has(normalizeToolName(name));
}

/** 是否为完成声明类工具/事件 */
export function isCompleteTool(name: string): boolean {
  return COMPLETE_TOOLS.has(normalizeToolName(name)) ||
    COMPLETE_TOOLS.has(name.trim().toLowerCase());
}
