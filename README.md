# 农田径流总氮控制措施推荐助手

《人工智能基础与应用》课程作品。输入农田降雨径流的现场描述，网页会识别近期施肥、坡面漫流、沟渠集中排水与缓冲带绕流，显示候选控制措施、触发描述、现场核查项和依据链接。

[打开在线作品](https://pengtianyi.github.io/farmland-nitrogen-advisor/)

## 快速体验

选择“缓冲带被绕过”，再点击“分析场景”。结果会先提示核查车辙、缺口等绕流路径，再列出生态沟渠评估，并提供对应的技术资料。

## 本地运行

保留文件的目录结构，用最新版 Edge、Chrome 或 Firefox 打开 `index.html`。网页的分析在本机完成，无需安装依赖、启动后端或填写 API 密钥。查看外部技术资料时需要联网。

选择一个模拟案例或自行输入现场描述，点击“分析场景”。修改描述后可重新分析。范例使用模拟情景。

## 文件与方法

- `index.html` 页面结构
- `style.css` 桌面端、移动端样式
- `engine.js` 标注例句、文本相似度、证据约束、措施排序和技术资料索引
- `app.js` 案例载入、输入校验和结果渲染
- `test.cjs` 本地功能回归测试，运行命令为 `node test.cjs`

系统按标点拆分短句，提取长度为 2 和 3 的字符片段，将其与标注例句进行 Dice 相似度比较。现场信息提示、常见否定筛查和清楚的绕流表达使用明确规则。每项候选措施展示其触发原句和资料来源。模拟案例验证的是软件在这些输入上的行为。

按识别结果进行现场初筛。总氮负荷评价需要配套的浓度与流量或水量数据，地下排水、现场设施尺寸和削减率需要进一步调查。

## GitHub Pages

将这些文件放在 GitHub 仓库的 `main` 分支根目录。在 Settings → Pages → Build and deployment 中选择 Deploy from a branch，再选 `main` 和 `/(root)`。部署完成后从同一页面获取站点地址。[GitHub 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
