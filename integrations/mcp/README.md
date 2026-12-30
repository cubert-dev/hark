# yogurt-mcp

One command that starts the MCP server of [Hark](https://yogurt.so), the free meeting notes app that runs on your own computer. With it, an AI app such as Claude, Cursor or Hermes can search and read your meetings, notes and transcripts.

```json
{
  "mcpServers": {
    "yogurt": {
      "command": "npx",
      "args": ["-y", "yogurt-mcp"]
    }
  }
}
```

## What you need

- Hark installed and opened once, on Mac, Windows or Linux. [Download it here](https://yogurt.so).
- In Hark, **Settings → AI apps → Let AI apps read your meetings** turned on. It is off until you turn it on. Changing meetings is a second switch, also off.
- Node.js 18 or newer.

## What it does

The MCP server is inside Hark. The app ships a small helper, `yogurt-mcp`, that passes messages between an AI app and Hark, and opens Hark in the background when it's closed. This package finds that helper and starts it, with input and output handed straight through. It is the same as pasting the helper's path from Hark's Settings into your AI app, without the path.

It looks here:

| Computer | Place |
| --- | --- |
| Mac | `/Applications/Hark.app`, then `~/Applications/Hark.app` |
| Windows | where Hark was installed (it notes this in `%APPDATA%\Hark`), then `%LOCALAPPDATA%\Programs\Hark` |
| Linux | `~/.config/Hark/bin/yogurt-mcp`, a copy the AppImage leaves there when it opens |

Set `YOGURT_MCP_HELPER` to the helper's full path to use another copy.

## Links to meetings

Every meeting the tools return has a `link`, `yogurt://meeting/<id>`. Opening it brings Hark forward on that meeting (or on the meeting list if the meeting is gone), so an AI app can hand you a clickable way back to what it read. A link only opens a meeting; it can't change anything.

## Without Hark

The server still starts and lists Hark's tools, so an AI app or a directory can see what it offers. Every tool call answers that Hark needs to be installed, with the download link. Install Hark, then restart your AI app.

## Privacy

This package makes no network calls, sends no telemetry and writes nothing to disk. Your meetings stay in Hark. An AI app you connect may send what it reads to its own online model.

## Development

```sh
npm test         # no dependencies to install
npm run tools    # writes tools.json again from the app's tool definitions (needs the repo's pnpm install)
```

`tools.json` is the tool list given when Hark isn't installed. A test in the app (`app/test/mcpLauncherTools.test.ts`) fails when it no longer matches the app.

MIT license.
