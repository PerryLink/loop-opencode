// Bun 的 text import（`import x from "./file" with { type: "text" }`）类型声明
declare module "*.md" {
  const content: string;
  export default content;
}

declare module "*.json" {
  const content: string;
  export default content;
}
