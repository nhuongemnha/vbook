load('config.js');

// MotChill watch pages use a signed iframe id="embed-player-*".
function findWatchIframe(html) {
    var source = String(html || '');
    var tags = source.match(/<iframe\b[^>]*>/gi) || [];
    var fallback = '';
    for (var i = 0; i < tags.length; i++) {
        var tag = tags[i];
        var id = attr(tag, 'id');
        var src = attr(tag, 'src') || attr(tag, 'data-src');
        if (!src) continue;
        src = decodeHtml(src).trim();
        if (src.indexOf('//') === 0) src = 'https:' + src;
        else if (!/^https?:\/\//i.test(src)) src = absUrl(src);
        if (!/^https?:\/\//i.test(src)) continue;
        if (/^embed-player-/i.test(id) || /watch-player-embed/i.test(attr(tag, 'class'))) return src;
        if (!fallback) fallback = src;
    }
    if (!fallback) {
        var m = source.match(/(?:src|url)\s*[:=]\s*["'](https?:\/\/[^"']*\/(?:embed|player)\/[^"']+)["']/i);
        if (m) fallback = decodeHtml(m[1]);
    }
    return fallback;
}

function decodePlayerText(value) {
    return decodeHtml(String(value || ''))
        .replace(/\\\//g, '/')
        .replace(/\\u0026/gi, '&').replace(/\\u003a/gi, ':').replace(/\\u002f/gi, '/')
        .replace(/\\x3a/gi, ':').replace(/\\x2f/gi, '/')
        .replace(/\\n/g, ' ').replace(/\\"/g, '"');
}

function findMedia(html) {
    var text = decodePlayerText(html);
    var patterns = [
        /https?:\/\/[^\s"'<>]+?\.m3u8(?:\?[^\s"'<>]*)?/i,
        /https?:\/\/[^\s"'<>]+?\.mp4(?:\?[^\s"'<>]*)?/i,
        /(?:file|src|source|hls|hlsUrl|url)\s*[:=]\s*["'](https?:\/\/[^"']+\.(?:m3u8|mp4)(?:\?[^"']*)?)["']/i
    ];
    for (var i = 0; i < patterns.length; i++) {
        var m = text.match(patterns[i]);
        if (m) return decodeHtml(m[1] || m[0]);
    }
    var tags = text.match(/<(?:source|video)\b[^>]*>/gi) || [];
    for (var j = 0; j < tags.length; j++) {
        var src = attr(tags[j], 'src');
        if (/\.(?:m3u8|mp4)(?:\?|$)/i.test(src)) return absUrl(src);
    }
    return '';
}

function execute(url) {
    if (!url) return Response.error('Không có đường dẫn tập phim');
    try {
        var watch = fetch(url, { headers: { 'Referer': BASE_URL + '/', 'Accept': 'text/html,application/xhtml+xml' }, timeout: 20000 });
        if (!watch || !watch.ok) return Response.error('Không tải được trang xem phim MotChill');
        var iframeUrl = findWatchIframe(watch.text());
        if (!iframeUrl) return Response.error('Không tìm thấy iframe máy chủ phát trong trang xem phim MotChill');

        // Resolve direct media if the embed HTML exposes it; otherwise keep the signed iframe URL.
        var player = fetch(iframeUrl, { headers: { 'Referer': url, 'Origin': BASE_URL, 'Accept': 'text/html,application/xhtml+xml,*/*' }, timeout: 20000 });
        if (player && player.ok) {
            var media = findMedia(player.text());
            if (media) return Response.success([{ title: 'Server 1 (Video)', data: media }]);
        }
        return Response.success([{ title: 'Server 1 (MotChill Embed)', data: iframeUrl }]);
    } catch (e) {
        return Response.error('Lỗi lấy máy chủ phát MotChill: ' + e.message);
    }
}
