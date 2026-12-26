load('config.js');

// Resolve MotChill iframe to a direct media URL before handing it to VBook.
function execute(url) {
    var page = fetch(url);
    if (!page || !page.ok) return Response.error("Không tải được trang tập phim MotChill");

    var html = page.text();
    var iframe = html.match(/<iframe\b[^>]*src=["']([^"']+)["']/i);
    if (!iframe) iframe = html.match(/(?:src|url)\s*[:=]\s*["'](https?:\/\/[^"']+\/embed\/[^"']+)["']/i);
    if (!iframe) return Response.error("Không tìm thấy máy chủ phát trong trang tập phim");

    var embedUrl = absUrl(iframe[1]);
    var embed = fetch(embedUrl, { headers: { "Referer": BASE_URL + "/" } });
    if (!embed || !embed.ok) return Response.error("Máy chủ nhúng MotChill không phản hồi. Hãy tải lại tập phim để lấy link mới.");

    var body = String(embed.text() || "")
        .replace(/\\\//g, "/")
        .replace(/\\u0026/gi, "&")
        .replace(/&amp;/g, "&")
        .replace(/\\x3a/gi, ":").replace(/\\x2f/gi, "/");

    var patterns = [
        /https?:\/\/[^"'\s<>\\]+?\.m3u8(?:\?[^"'\s<>\\]*)?/i,
        /https?:\/\/[^"'\s<>\\]+?\.mp4(?:\?[^"'\s<>\\]*)?/i,
        /(?:file|src|source|hls|hlsUrl|url)\s*[:=]\s*["'](https?:[^"']+)["']/i
    ];
    var media = "";
    for (var i = 0; i < patterns.length; i++) {
        var match = body.match(patterns[i]);
        if (match) { media = match[1] || match[0]; break; }
    }
    if (!media) return Response.error("Đã mở được máy chủ nhưng không tìm thấy link video trực tiếp. MotChill có thể đã đổi trình phát; cần lấy mẫu mã nguồn máy chủ mới.");

    media = decodeHtml(media).replace(/\\\//g, "/").replace(/\\u0026/gi, "&");
    if (!/^https?:\/\//i.test(media)) return Response.error("Link video MotChill không hợp lệ");
    return Response.success([{ title: "MotChill - Video", data: media }]);
}
