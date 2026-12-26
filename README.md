---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 86485237ec2b137506b3cf57f77ae49b_4849b85c013a11f292fc5254008d8a86
    ReservedCode1: BWcqoubTBoCAZVAgROWQj8Zk1WCtjieFRBlo4O8CYtB15ZrFoju2uyCPD74jUkB3pwqZ3vsrQqonWusByTDp5ZjZ3WpQ1BcspZf8GgezpmBrCuAxY0gSghw68jEjq1LJHMfn4E033rW93JQlpKqRO0zbaCt0MEPLGXVTODHnHvWs7v2/XbwhUs8RLdA=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 86485237ec2b137506b3cf57f77ae49b_4849b85c013a11f292fc5254008d8a86
    ReservedCode2: BWcqoubTBoCAZVAgROWQj8Zk1WCtjieFRBlo4O8CYtB15ZrFoju2uyCPD74jUkB3pwqZ3vsrQqonWusByTDp5ZjZ3WpQ1BcspZf8GgezpmBrCuAxY0gSghw68jEjq1LJHMfn4E033rW93JQlpKqRO0zbaCt0MEPLGXVTODHnHvWs7v2/XbwhUs8RLdA=
---

# tlrd · UE5EA 七模型直读浏览站

7 个带贴图 GLB（6 人物 + 1 车辆）的静态浏览站，纯前端 three.js，无后端依赖。

## 模型清单

| 文件 | 类型 | 大小(字节) | SHA-256（前 16 位） |
| --- | --- | --- | --- |
| HARUNA.glb | 人物 | 9705452 | 见 `tlrd.json` / `SHA256SUMS.txt` |
| MOMO.glb | 人物 | 10571740 | 同上 |
| YUI.glb | 人物 | 8581936 | 同上 |
| MIKAN.glb | 人物 | 22327788 | 同上 |
| YAMI.glb | 人物 | 6120816 | 同上 |
| TIA.glb | 人物 | 11990676 | 同上 |
| LAPIN.glb | 车辆 | 9220532 | 同上 |

资产版本：`ue5ea-models-all7-textured-v6-20261222`（Haruna 绿袜/皮肤、MOMO 腿手皮肤与粉发、YUI 白袜与唇色、MIKAN 金发与脸眼、YAMI 炭黑战斗服、TIA 官方 TEXCOORD_0 与 2048 kao、LAPIN 车辆材质修正）。

## 文件结构

- `index.html` — 单页浏览站，含三角色/车辆切换、正面/背面切换、SHA-256 校验与加载计时
- `tlrd.json` — 模型索引（name / kind / file / size / sha256 / preview / previewBack）
- `lib/` — 自包含 three.js r160 模块、GLTFLoader、OrbitControls
- `utils/BufferGeometryUtils.js` — three.js 依赖
- `previews/` — 14 张预览图（`previews/*_front.png` / `*_back.png`）与对比图
- `manifest.txt`、`slot-mapping.csv` — 打包清单与材质槽映射（槽序仍为几何推断版）
- `tlrd.user.js` — 油猴桥（见下）
- `SHA256SUMS.txt` — 全部站点文件校验清单

> 旧版残留 `preview/`（单数）目录、`README.md` 旧内容、`tlrd-bridge.user.js` 为历史文件，以本文与 `previews/`、`tlrd.user.js` 为准。

## 直读源

AtomGit 定位为**首选加速 CDN**（平台 Pages 已关闭：`aztcd.atomgit.net` 的 HTTP 返回阿里云未备案拦截页、HTTPS 443 握手被 reset、`/api/v5/repos/{owner}/{repo}/pages` 系列接口 404，故只作源仓库与 Release 直读源，不提供网页入口）。

源顺序（逐个串行尝试，失败即降级）：

**装了油猴桥时**
1. AtomGit Release `tlrd`（`fetchRange` 走 `GM_xmlhttpRequest`，实测 6.8MB/s 起）
2. AtomGit Release `ue5ea-models-all7-textured-v6-20261222`
3. 镜像 `github.fxxk.dedyn.io`（实测约 1.19s）
4. 镜像 `gh.jsdelivr.fyi`（约 2.01s）
5. 镜像 `gh-proxy.com`（约 3.04s）
6. GitHub Release 直连 → 本站同源兜底

**未装油猴桥时**
AtomGit 直链无 `Access-Control-Allow-Origin`，必然被 CORS 拦截，因此改为镜像先行（fxxk → jsdelivr → gh-proxy）→ GitHub 直连 → AtomGit 作快速失败兜底，页面角标提示安装脚本。

AtomGit Release `tlrd` 直链（302 → `file-cdn.gitcode.com`，支持 206）：

```
https://atomgit.com/aztcd/motion/releases/download/tlrd/<文件名>.glb
```

已上传并全量 Range 抽测：7 个 GLB 均返回 206；YAMI（6120816，sha 前缀 `e08edec522491320`）、TIA（11990676，sha 前缀 `45758f0cf8b6d86c`）与 `SHA256SUMS.txt` 一致。

## 油猴桥（AtomGit 跨域）

AtomGit 下载直链无 `Access-Control-Allow-Origin`，浏览器直接 `fetch`/`XMLHttpRequest` 会被 CORS 拦截。安装 `tlrd.user.js`（Tampermonkey / Violentmonkey / Userscripts）后：

- 脚本暴露 `window.__tlrdBridge.fetchRange(url, start, end)`，走 `GM_xmlhttpRequest` 绕过 CORS，校验 206/200 与字节长度
- `@connect` 已覆盖 atomgit.com、file-cdn.gitcode.com、raw.atomgit.com、github.com、release-assets.githubusercontent.com、objects.githubusercontent.com 及三个代理域名
- 未安装脚本时页面保持代理链路，仅在角标提示安装；桥失败自动回退代理源

## 校验

```bash
sha256sum -c SHA256SUMS.txt
```

## 访问入口说明

- AtomGit 仓库页面目录：`https://atomgit.com/aztcd/motion/tree/main/pages/tlrd`
- AtomGit Release：`https://atomgit.com/aztcd/motion/releases/tlrd`
- AtomGit 平台 Pages 已关闭（存量有权限的仓库仍可访问），因此本站不依赖 AtomGit Pages 作为入口，`aztcd.atomgit.net` 亦处于未备案拦截状态（HTTP 403 ICP 页、HTTPS 443 reset、Pages API 404）。
- 网页入口走 GitHub Pages（`ytpdre/empr`、`ytpdre/emilia-static` 同款模式：仓库根 `index.html` + `.nojekyll`），待 GitHub 凭据就绪后推送即生效。
*（内容由AI生成，仅供参考）*
