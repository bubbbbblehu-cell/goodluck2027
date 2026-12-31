# Good Luck 2027

独立的新用户版。只向本站的 goodluck-2027 存储空间保存愿望和照片。首次访问不导入其他版本的文字、照片、主题或计时设置。

正式域名启用前，GitHub Pages 地址仅用于部署验证。不同来源的浏览器数据不自动同步。跨年请保持页面在前台亮屏，提前试播确认音量。

在项目根目录运行 `python3 -m http.server 8147 --bind 127.0.0.1`。测试依赖 Node.js、Playwright、Google Chrome、Playwright WebKit 与 Firefox。可将站点网址作为脚本参数。

- `node tests/edition.cjs` 检查数据隔离、愿望和照片保存、海报、重载、跨年、时区与幸运签。
- `node tests/audio.cjs` 检查声音切换及音频恢复。
- `node tests/realtime.cjs` 在模拟的跨年时刻原速测试十二响。
