<p align="center">
  <img
    src="docs/assets/meccha-camouflage-readme-banner-v151-1600w.jpg"
    alt="Meccha Camouflage Revived"
    width="900"
  />
</p>

<h1 align="center">
  <img
    src="resources/app-icons/icon.png"
    alt="Meccha Camouflage Revived icon"
    width="38"
  />
  <br />
  Meccha Camouflage · Revived
</h1>

<p align="center">
  <strong>针对 MECCHA CHAMELEON 4.5.0（UE 5.8）全面复活与重构适配的社区延续版</strong>
</p>

<p align="center">
  <a href="https://github.com/MonsterNLite/MecchaCamouflage-Revived/releases/latest">
    <img
      src="https://img.shields.io/github/v/release/MonsterNLite/MecchaCamouflage-Revived?style=for-the-badge&color=2ea043&label=Release"
      alt="Latest release"
    />
  </a>
  <a href="https://github.com/MonsterNLite/MecchaCamouflage-Revived/actions/workflows/release.yml">
    <img
      src="https://img.shields.io/github/actions/workflow/status/MonsterNLite/MecchaCamouflage-Revived/release.yml?style=for-the-badge&label=Release%20Build"
      alt="Release workflow status"
    />
  </a>
  <a href="https://github.com/MonsterNLite/MecchaCamouflage-Revived/releases">
    <img
      src="https://img.shields.io/github/downloads/MonsterNLite/MecchaCamouflage-Revived/total?style=for-the-badge&color=0969da&label=Downloads"
      alt="Total downloads"
    />
  </a>
  <a href="LICENSE.txt">
    <img
      src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg?style=for-the-badge"
      alt="License: GPL-3.0-or-later"
    />
  </a>
</p>

<p align="center">
  <img
    src="https://img.shields.io/badge/Game%20Version-4.5.0%20(UE%205.8)-8957e5?style=flat-square"
    alt="Game Version 4.5.0"
  />
  <img
    src="https://img.shields.io/badge/Body%20Profiles-6%20%2F%206%20Full%20Support-238636?style=flat-square"
    alt="6/6 Body Profiles"
  />
  <img
    src="https://img.shields.io/badge/Platform-Windows%20x64-0078d4?style=flat-square"
    alt="Windows x64"
  />
  <img
    src="https://img.shields.io/badge/Maintainer-MonsterNLite-f78166?style=flat-square"
    alt="Maintainer MonsterNLite"
  />
</p>

---

> [!IMPORTANT]
> **项目复活声明 / Unofficial Community Revival**
>
> 本仓库 **Meccha Camouflage · Revived** 由 [MonsterNLite](https://github.com/MonsterNLite) 维护与复活，是基于上游开源项目 [acentrist/MecchaCamouflage](https://github.com/acentrist/MecchaCamouflage)（GPL-3.0-or-later）的**非官方社区修改与延续构建**，与上游原作者无隶属或背书关系。
>
> 在上游停更后，游戏 **MECCHA CHAMELEON** 升级至 **4.5.0（Unreal Engine 5.8）**，新增体型、骨骼缩放变体及多处底层内存偏移变更，导致旧版功能大面积失效。本版本针对 4.5.0 实机二进制与资源包完成了 **Image Paint、ESP 与底层 SDK 偏移的系统性修复与全面复活**。

---

## 本复活版核心更新（4.5.0 / UE 5.8）

### 1. Image Paint 全 6 体型完整复活
直接从 4.5.0 游戏资源包提取并校验全部 6 种体型的原始网格配置（`*.mesh-profile-v2.json`）与自然站姿参考配置（`*.image-profile-v2.json`），解除新体型仅限编辑器的限制，全面开放游戏内预览与绘制：

| 体型 | 游戏资产 Export | 顶点 / 索引 / 三角面 | 骨骼数 | 离线编辑器 | 游戏内 Image Paint / ESP 骨骼 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Round（圆形）** | `paintman` | 1668 / 8352 / 2784 | 28 | 完整轮廓 | 支持（SHA-256 校验一致） |
| **Cube（方形）** | `paintman_cube` | 452 / 1080 / 360 | 28 | 完整轮廓 | 支持（SHA-256 校验一致） |
| **Fukuyoka** | `paintman_hukuyoka` | 1508 / 7584 / 2528 | 28 | 完整轮廓 | 支持（SHA-256 校验一致） |
| **Macho（肌肉）** | `mecho` | 1660 / 8352 / 2784 | 28 | 完整轮廓 | **新增完整适配** |
| **Octopus（章鱼）** | `Octopus_fix` | 1302 / 6480 / 2160 | 28 | 完整轮廓 | **新增完整适配** |
| **Polygon（多边形）** | `porigon` | 1632 / 1638 / 546 | 28 | 完整轮廓 | **新增完整适配** |

### 2. ESP 透视与 UE 5.8 底层全面适配
- **UE 5.8 反射与结构校验**：实机核验 `GUObjectArray`、`FNamePool`（差值 `0xA1D40`）、`ProcessEvent` 虚表槽 `0x4A`、`ULevel::Actors = 0x00A0` 与 `CachedComponentSpaceTransforms = 0x0A58`。
- **反射优先解析链**：将 `UWorld.OwningGameInstance`、`UGameInstance.LocalPlayers`、`UPlayer.PlayerController`、`UWorld.PersistentLevel` 改为运行时优先反射解析、失败时回退至已核验的 UE 5.8 常量，显著增强后续小版本热更的兼容性。
- **缩放体型骨骼兼容**：重写骨骼拓扑误差检验为尺度不变模型（`0.25x–4.0x`），完整兼容 4.5.0 的 `0.5x / 1.0x / 1.4x / 1.7x` Survivor 缩放变体。
- **4.5.0 名单与诱饵过滤**：支持 `BP_GameState_cLeon` 的 `MiniSurvivors` 阵营名单，并显式排除 `BP_cLeonDecoy_*` 全 6 体型诱饵干扰。
- **原生 D3D12 HDR 支持**：新增 `DXGI_FORMAT_R16G16B16A16_FLOAT` 交换链渲染与浮点回读解码，并清理遗留的 R10 调试跳过开关。
- **SDK 偏移修复**：同步修正 7 处经 4.5.0 二进制反汇编确认偏移的 `sdk.hpp` 字段（`RuntimePaintable_CurrentBrushSettings` 及 `SceneCaptureComponent*` 系列偏移）以及原生 C++ 校验测试。

---

## 核心功能

- **Paint（环境拟态涂装）**：采集场景色彩与材质参数，使用游戏原生 `PaintAtUVWithBrush` 联机同步涂装角色。
- **Image Paint（自定义图像涂装）**：支持导入 PNG / JPEG / WebP 多图层裁剪、平铺、镜像、四面独立 Fill / Skip 与 PBR 材质控制，支持全 6 体型。
- **Native D3D12 ESP（原生内嵌透视）**：纯原生 D3D12 Present 渲染（无外部悬浮窗），支持全 6 体型 28 根骨骼、贴合姿态框、角色名称、距离与方向引导线。
- **Offline Image Editor（离线单文件编辑器）**：无需启动游戏或桌面宿主，浏览器打开单个 HTML 即可离线编辑并导出 `.mcpreset` / `1024×512 PNG`。

---

## 快速使用

### 下载安装

前往 [GitHub Releases](https://github.com/MonsterNLite/MecchaCamouflage-Revived/releases/latest) 下载最新的单文件可执行程序 `meccha-camouflage-*.exe`。

### 启动步骤

1. 先启动游戏 **MECCHA CHAMELEON**（4.5.0）。
2. 运行下载好的 `meccha-camouflage.exe`。
3. 如首次启动弹出 UAC 提示，确认授权以将以下本地缓存目录加入 Microsoft Defender 排除项：

```text
%LOCALAPPDATA%\MecchaCamouflage\
```

运行日志位于：

```text
%LOCALAPPDATA%\MecchaCamouflage\versions\<version>\logs\
```

### 离线图像编辑器

在仓库根目录执行以下命令生成单文件离线编辑器，并用新版 Edge 或 Chrome 打开 `.build/package/image-editor.html`：

```bash
node scripts/build-image-editor.mjs
```

- **Load / Save**：读取或保存可继续编辑的 `.mcpreset` 预设文件。
- **PNG**：导出纯净的 `1024 × 512` 贴图（不含轮廓线与选框）。

---

## 本地构建与开发

需要安装 **Visual Studio 2022（C++ Build Tools）** 与 **.NET 10 SDK**：

```bash
git clone --recurse-submodules https://github.com/MonsterNLite/MecchaCamouflage-Revived.git
cd MecchaCamouflage-Revived
make build
```

或直接在 Windows PowerShell 中打包单文件 Release：

```powershell
.\scripts\build.ps1 -Version v4.5.0-revived
.\scripts\release.ps1 -Version v4.5.0-revived
```

> [!TIP]
> 也可以直接推送 `v*` 标签或手动触发本仓库的 **GitHub Actions → Release** 工作流，在云端 `windows-2022` 环境中自动完成编译、单元测试、原生依赖校验并发布单文件 Release。

---

## 致谢与许可

- 本项目基于 [acentrist/MecchaCamouflage](https://github.com/acentrist/MecchaCamouflage) 修改与延续，保留上游完整版权声明与开源协议。
- 第三方依赖说明详见 [docs/research-tools.md](docs/research-tools.md)（含 MinHook 等组件）。
- 许可协议：[GPL-3.0-or-later](LICENSE.txt) © Acentrist；复活版适配与改动 © MonsterNLite。
