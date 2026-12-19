# 阿里云大模型高级工程师 ACP 闯关学习平台（噜妹伴学版）🥕

专为微信手机端竖屏（居中最大宽度 480px）打造的 30 天备考闯关学习平台，全数据驱动、零代码可扩展。

## 1. 本地运行与构建

```bash
npm install
npm run dev     # 本地预览
npm run build   # 生成可部署的 dist/ 静态文件夹
```

## 2. 零代码扩充题库 / 知识点 / 噜妹语录

所有学习内容均独立存放在 `src/data/` 目录下的 JSON 文件中，直接打开按格式复制粘贴即可追加：

- **`src/data/stages.json`**：6 个学习阶段的核心大白话卡片（`cards`）与随堂测验题库（`quizzes`，支持 `"type": "single"` 单选与 `"type": "multiple"` 多选）。
- **`src/data/lumei.json`**：首页「噜妹督学小窝」随机语录与答题/打卡反馈语录。
- **`src/data/gamification.json`**：等级称号、胡萝卜奖励分值与成就徽章墙配置。

### 追加一道新题示例（放在任意阶段的 `quizzes` 数组里）：
```json
{
  "id": "s1-q6",
  "type": "single",
  "question": "你的新题目内容？",
  "options": [
    { "key": "A", "text": "选项 A" },
    { "key": "B", "text": "选项 B" },
    { "key": "C", "text": "选项 C" },
    { "key": "D", "text": "选项 D" }
  ],
  "answer": ["B"],
  "explanation": "通俗易懂的解析内容"
}
```

## 3. 一键部署生成微信可打开链接

- **Vercel / Netlify**：把本文件夹推送到 GitHub，在 Vercel 或 Netlify 导入仓库，选择 Framework 为 `Vite`，点击 Deploy 即可获得 HTTPS 链接，直接发到微信点击学习。
- **阿里云 OSS 静态网站托管**：运行 `npm run build` 后，将生成的 `dist/` 目录内全部文件上传至开启了静态网站托管的 OSS Bucket，绑定域名后即可在微信内访问。
