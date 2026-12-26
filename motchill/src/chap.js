load('config.js');

function normalizePlayerText(value) {
    return decodeHtml(String(value || ""))
        .replace(/\\\//g, "/")
        .replace(/\\u0026/gi, "&")
        .replace(/\\u003a/gi, ":")
        .replace(/\\u002f/gi, "/")
        .replace(/\\x3a/gi, ":")
        .replace(/\\x2f/gi, "/")
        .replace(/\\n/g, " ")
        .replace(/\\\"/g, '"');
}

function findMedia(html) {
    var text = normalizePlayerText(html);
    var patterns = [
        /https?:\/\/[^\s"'<>\\]+?\.m3u8(?:\?[^\s"'<>\\]*)?/i,
        /https?:\/\/[^\s"'<>\\]+?\.mp4(?:\?[^\s"'<>\\]*)?/i,
        /(?:file|src|source|hls|hlsUrl|url)\s*[:=]\s*["'](https?:\/\/[^"']+\.(?:m3u8|mp4)(?:\?[^"']*)?)["']/i
    ];
    for (var i = 0; i < patterns.length; i++) {
        var match = text.match(patterns[i]);
        if (match) return decodeHtml(match[1] || match[0]);
    }
    var tags = text.match(/<(?:source|video)\b[^>]*>/gi) || [];
    for (var j = 0; j < tags.length; j++) {
        var src = attr(tags[j], "src");
        if (/\.(?:m3u8|mp4)(?:\?|$)/i.test(src)) return absUrl(src);
    }
    return "";
}

function findFrame(html) {
    var tags = String(html || "").match(/<iframe\b[^>]*>/gi) || [];
    for (var i = 0; i < tags.length; i++) {
        var src = attr(tags[i], "src");
        if (src && /^https?:\/\//i.test(src)) return src;
        if (src && src.indexOf("//") === 0) return "https:" + src;
    }
    var text = normalizePlayerText(html);
    var m = text.match(/(?:iframe|embed|player)[^\n]{0,180}?https?:\/\/[^"'\s<>]+/i);
    return m ? m[0].match(/https?:\/\/[^"'\s<>]+/i)[0] : "";
}

function execute(url) {
    if (!url) return Response.error("Không có đường dẫn tập phim");
    try {
        var watch = fetch(url, { headers: { "Referer": BASE_URL + "/", "Accept": "text/html" }, timeout: 20000 });
        if (!watch || !watch.ok) return Response.error("Không tải được trang xem phim MotChill");
        var watchHtml = watch.text();
        var current = findFrame(watchHtml);
        if (!current) return Response.error("Trang xem phim không có iframe máy chủ phát");
        var referer = url;
        var lastStatus = "";
        // Một số máy chủ MotChill bọc thêm iframe; lần theo tối đa 3 lớp để tìm HLS/MP4.
        for (var depth = 0; depth < 3; depth++) {
            var player = fetch(current, {
                headers: { "Referer": referer, "Origin": BASE_URL, "Accept": "text/html,application/xhtml+xml,*/*" },
                timeout: 20000
            });
            if (!player || !player.ok) {
                lastStatus = "HTTP " + (player ? player.status : "không có phản hồi");
                break;
            }
            var playerHtml = player.text();
            var media = findMedia(playerHtml);
            if (media) return Response.success([{ title: "Server " + (depth + 1), data: media }]);
            var next = findFrame(playerHtml);
            if (!next || next === current) break;
            referer = current;
            current = absUrl(next);
        }
        return Response.error("Đã mở máy chủ MotChill nhưng không lấy được link .m3u8/.mp4" + (lastStatus ? " (" + lastStatus + ")" : "") + ". Máy chủ có thể đã đổi cách mã hóa link phát.");
    } catch (e) {
        return Response.error("Lỗi lấy nguồn phát MotChill: " + e.message);
    }
}
