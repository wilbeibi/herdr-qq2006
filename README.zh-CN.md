# herdr-qq2000

[English](README.md) | **简体中文**

给 Herdr 桌面版换上 QQ 2006 风格。左边看哪些 Agent 在等你，右边在聊天窗口里用终端。

![Herdr 桌面版左边是 QQ 好友列表，右边是聊天窗口里的终端](preview.png)

## 安装方式

[发布版 v0.1.0](https://github.com/wilbeibi/herdr-qq2000/releases/tag/v0.1.0) 已在 macOS 上用 Herdr 桌面版 0.1.18 验证。

把下面这句话发给你的编程 Agent。

> 从 `https://github.com/wilbeibi/herdr-qq2000` 安装 `v0.1.0`，然后把 Herdr 桌面版切换到 `qq2000` 布局。

<details>
<summary>手动安装</summary>

先打开一次 Herdr 桌面版，让它创建配置目录。然后运行以下命令。

```sh
qq_checkout=$(mktemp -d "${TMPDIR:-/tmp}/herdr-qq2000.XXXXXX")
git clone --depth 1 --branch v0.1.0 https://github.com/wilbeibi/herdr-qq2000.git "$qq_checkout"
cp "$qq_checkout/layouts/qq2000.json" "$qq_checkout/layouts/qq2000.svg" ~/.config/herdr-app/layouts/
cp "$qq_checkout/themes/qq2000.json" ~/.config/herdr-app/themes/
cp -R "$qq_checkout/mods/qq2000" ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/qq2000
herdr-app do layout.switch '{"name":"qq2000"}'
```

</details>

## 常用操作

- **建群。** 点「QQ群 / 空间」标题右侧的「+」，或展开后在列表下方的空白处右键，点「创建一个群」。
- **看群成员。** 点一个群会切过去并列出群里的 Agent，再点一下收起。点左边的小三角只展开或收起，不切换。
- **试听 QQ 音效。** 点「菜单」试听或选择提示音方案。点底栏的喇叭图标可以静音。
- **切换布局。** 打开「菜单 → 切换皮肤 / 布局」，按名称选择。

<details>
<summary>在其他 Herdr 布局中也使用 QQ 提示音</summary>

在 `~/.config/herdr-app/settings.json` 的 `sounds` 中设置以下选项。

```json
{
  "sounds": {
    "enabled": true,
    "done": "mods/qq2000/sounds/msg.mp3",
    "blocked": "mods/qq2000/sounds/cough.mp3"
  }
}
```

</details>

完整的布局与音效说明见 [RECIPE.md](RECIPE.md)。

## 致谢与声明

- 布局和 mod 代码采用 [MIT 协议](LICENSE)。
- 内置的 [Fusion Pixel 12px 字体](https://github.com/TakWolf/fusion-pixel-font)采用 [SIL Open Font License](mods/qq2000/fonts/OFL.txt)。
- QQ 2006 头像、界面切图和音效来自 [mengkunsoft/QQ2006](https://github.com/mengkunsoft/QQ2006) 和 [LaplaceYoung/dsh-qq2006](https://github.com/LaplaceYoung/dsh-qq2006)。素材仅用于非商业怀旧展示，原素材版权归腾讯所有。
