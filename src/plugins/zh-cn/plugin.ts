import type { Plugin } from "../api";
import { messages } from "./messages";

export default {
  id: "zh-cn",
  name: "简体中文 / Chinese",
  version: "1.0.0",
  apiVersion: 1,
  defaultEnabled: true,
  description: "Use Simplified Chinese. Turn off for English.",
  language: { code: "zh-CN", messages },
} satisfies Plugin;
