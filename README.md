# Fabric Survival

[中文安装指南和模组查询](https://kihara-ri.github.io/Fabric-Survival/) · [下载最新整合包](https://github.com/Kihara-Ri/Fabric-Survival/releases/latest/download/Fabric-Survival.mrpack) · [本次更新](https://github.com/Kihara-Ri/Fabric-Survival/releases/latest)

把 .mrpack 原文件拖入新版 PCL2，或使用 Prism Launcher 导入。第一次安装需要联网。已有实例不会自动更新，请先备份存档。

## 维护

- pack.json 是锁定版本的 Modrinth 清单。只提交公开下载链接和校验信息，默认资源包选择由构建脚本生成，不上传 JAR、账号、配置或存档。
- 更新时从新包提取 modrinth.index.json 替换 pack.json，检查依赖、文件校验和实际运行。新模组在 catalog.txt 登记 Modrinth 项目 ID、名称和中文用途。AutoFish 已预留条目，不在首版包中。
- 提升 versionId，例如 26.3-3，并更新 notes.md。跨游戏版本时检查页面上的 Java 要求和说明。
- 本地用 python3 build.py 后接输出目录构建。推送 main 会自动构建、发布新版本并部署 Pages。验证新下载后撤下旧版 Release。修改网页时无需升版。
- 分享二维码指向固定网页。迁移仓库时同步调整网页地址、下载地址和二维码。

## 页面回归

检查 1280、820、390、320 像素及反向调整，画布和正文随窗口变化。搜索全部、部分、无结果及清空时清单等高。复制按钮反馈和复原保持原尺寸。普通和减少动态效果模式均需检查。下载链接应指向最新发布附件，二维码与复制链接应指向同一页面。

新增模组时在 groups.txt 登记类别。新增资源包时在 icons.svg 中用项目 ID 登记图标。网页按游戏内优先级显示资源包，顺序与清单相反。发版时同步核实使用提示。

分类回归覆盖全部、资源包、单类模组、类内检索无结果、清空与返回全部，并确认列表和状态行高度不变。核对默认启用顺序、作者链接和下载总量。

材质对照图是 gallery.js 绘制的示意，新增资源包时同步补上图例和 build.py 的图注。分享封面使用站内原创像素山林。

动效回归覆盖清单滚动到底再返回、搜索中切换分类、手机系统分享与复制反馈。检查操作前、下一帧、100ms 后、反馈结束及反向操作，列表、计数行和按钮尺寸应固定。视口连续调整时检查 700 和 1000 像素断点两侧，减少动态效果模式保持同步。核实桌面二维码、移动端分享与复制均指向固定页面。
