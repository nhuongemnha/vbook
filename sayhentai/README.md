# SayHentai VBook extension
- Type: comic
- Source: https://sayhentai.cx
- NSFW: yes (adult-only)
- Scripts: home, homecontent, search, detail, toc, chap

## Build
ZIP the contents of this folder (plugin.json, icon.png, src/) so plugin.json is at ZIP root.

## Important
The site may return a Cloudflare challenge to non-browser requests. This package uses standard HTTP requests only and does not bypass access controls. If the site returns a challenge, test in VBook's browser and adjust the extension only for pages accessible through the normal session.

Selectors are best-effort and have not been verified against a live page because automated access to the site is restricted. In particular, verify chapter image parsing and downloads in VBook before publishing.
