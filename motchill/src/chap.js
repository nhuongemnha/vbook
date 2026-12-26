load('config.js');

// MotChill watch page embeds its player at a.motchill.win/embed/...
// The embed page creates a blob: URL inside <video>; that blob is local to
// the browser and must NOT be returned as a downloadable media URL.
function normalizePlayerUrl(value) {
    var s = decodePlayerText(value || '').trim();
    if (!s) return '';
    s = s.replace(/[\\]+\//g, '/').replace(/&amp;/gi, '&');
    if (s.indexOf('//') === 0) s = 'https:' + s;
    else if (!/^https?:\/\//i.test(s)) s = absUrl(s);
    return /^https?:\/\//i.test(s) ? s : '';
}

function findWatchIframe(html) {
    var source = String(html || '');
    var tags = source.match(/<iframe\b[^>]*>/gi) || [];
    var fallback = '';
    for (var i = 0; i < tags.length; i++) {
        var tag = tags[i];
        var id = attr(tag, 'id');
        var src = normalizePlayerUrl(attr(tag, 'src') || attr(tag, 'data-src') || attr(tag, 'data-lazy-src'));
        if (!src) continue;
        if (/^embed-player-/i.test(id) || /watch-player-embed/i.test(attr(tag, 'class')) || /\/embed\//i.test(src)) return src;
        if (!fallback) fallback = src;
    }
    if (fallback) return fallback;

    // Next.js may serialize the iframe markup into its Flight payload.
    var decoded = decodePlayerText(source);
    var patterns = [
        /https?:\/\/a\.motchill\.(?:win|[a-z.]+)\/embed\/[^\s"'<>\\]+/i,
        /(?:src|data-src)\\?[:=]\\?["'](https?:\\?\/\\?\/a\.motchill\.[^"']+\/embed\/[^"']+)/i,
        /(?:src|data-src)\s*[:=]\s*["'](https?:\/\/[^"']+\/embed\/[^"']+)/i
    ];
    for (var p = 0; p < patterns.length; p++) {
        var m = decoded.match(patterns[p]);
        if (m) {
            var found = normalizePlayerUrl(m[1] || m[0]);
            if (found) return found;
        }
    }
    return '';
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
        if (m) {
            var media = decodeHtml(m[1] || m[0]);
            if (/^https?:\/\//i.test(media) && !/^blob:/i.test(media)) return media;
        }
    }
    return '';
}

function execute(url) {
    if (!url) return Response.error('Không có đường dẫn tập phim');
    try {
        var watch = fetch(url, {
            headers: { 'Referer': BASE_URL + '/', 'Accept': 'text/html,application/xhtml+xml,*/*' },
            timeout: 20000
        });
        if (!watch || !watch.ok) return Response.error('Không tải được trang xem phim MotChill');

        var iframeUrl = findWatchIframe(watch.text());
        if (!iframeUrl) return Response.error('Không tìm thấy link embed MotChill. Hãy cập nhật lại dữ liệu tập phim.');

        // Do not fetch/return video#video src=blob:... . The blob only exists
        // inside the site's player frame. Let VBook load the signed embed URL.
        return Response.success([{ title: 'Server 1 (MotChill)', data: iframeUrl }]);
    } catch (e) {
        return Response.error('Lỗi lấy máy chủ phát MotChill: ' + (e && e.message ? e.message : e));
    }
}
