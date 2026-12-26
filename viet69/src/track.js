load("common.js");

// Chuẩn hóa URL lấy từ HTML/JavaScript nhúng.
function decodePlayerValue(value) {
    return String(value || "")
        .replace(/\\\//g, "/")
        .replace(/\\u0026/gi, "&")
        .replace(/&amp;/gi, "&")
        .replace(/&#038;/gi, "&")
        .replace(/\\u003d/gi, "=")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .trim();
}

function absolutePlayerUrl(value) {
    value = decodePlayerValue(value).replace(/["'<>\\]+$/g, "");
    if (!value) return "";
    if (value.indexOf("//") === 0) return "https:" + value;
    if (/^https?:\/\//i.test(value)) return value;
    return absUrl(value);
}

// Quét HTML thô trước; chỉ dùng Html.parse khi regex không tìm được kết quả.
function findPlayerMedia(html) {
    var patterns = [
        /<video\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i,
        /<source\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i,
        /(?:file|src|hls|video_url)\s*[:=]\s*["']([^"']+)["']/i,
        /["'](?:file|src|hls|video_url)["']\s*:\s*["']([^"']+)["']/i
    ];
    for (var i = 0; i < patterns.length; i++) {
        var match = html.match(patterns[i]);
        if (match && match[1]) {
            var candidate = absolutePlayerUrl(match[1]);
            if (/^(https?:)?\/\//i.test(candidate) && !/^https?:\/\/(?:www\.)?viet69\.be\//i.test(candidate)) {
                return candidate;
            }
            if (/\.(?:m3u8|mp4|mpd|webm)(?:[?#]|$)/i.test(candidate)) return candidate;
        }
    }
    return "";
}

function findPlayerFrame(html) {
    var match = html.match(/<iframe\b[^>]*(?:src|data-src)\s*=\s*["']([^"']+)["']/i);
    return match && match[1] ? absolutePlayerUrl(match[1]) : "";
}

function execute(data) {
    try {
        var payload = JSON.parse(data);

        // Iframe/video đã được lấy trực tiếp từ trang bài viết.
        if (payload.direct_url) {
            var directUrl = absolutePlayerUrl(payload.direct_url);
            if (payload.native) {
                return Response.success({
                    type: "native",
                    data: directUrl,
                    headers: { "Referer": payload.page || BASE + "/" },
                    host: BASE,
                    timeSkip: []
                });
            }
            return Response.success({
                type: "webview",
                data: directUrl,
                host: BASE,
                headers: { "Referer": payload.page || BASE + "/" }
            });
        }

        var page = cleanText(payload.page);
        var endpoint = cleanText(payload.endpoint);
        var movieId = cleanText(payload.movie_id);
        var type = cleanText(payload.type) || "25";
        var index = cleanText(payload.index) || "1";

        if (!endpoint || !movieId) return Response.error("Thiếu thông tin server video.");

        // Giảm timeout chờ vô hạn khi server phát không phản hồi.
        var response = fetch(endpoint, {
            method: "POST",
            headers: {
                "Referer": page || BASE + "/",
                "Origin": BASE,
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "text/html,application/json,*/*"
            },
            body: { movie_id: movieId, type: type, index: index },
            timeout: 18000
        });

        if (!response || !response.ok) {
            return Response.error("Không lấy được trình phát từ server (HTTP " +
                (response ? response.status : "unknown") + ").");
        }

        var html = response.text() || "";
        if (!html) return Response.error("Server trả về dữ liệu rỗng.");

        // Đường dẫn video: quét chuỗi thô nhanh hơn parse toàn bộ DOM.
        var media = findPlayerMedia(html);

        // Chỉ parse DOM nếu HTML dùng cấu trúc khác thường.
        if (!media) {
            try {
                var doc = Html.parse(html);
                var source = doc.select("video source[src], video[src]");
                if (source && source.size() > 0) {
                    media = absolutePlayerUrl(source.first().attr("src"));
                }
                if (!media) {
                    var frames = doc.select("iframe[src], iframe[data-src]");
                    if (frames && frames.size() > 0) {
                        var frameNode = frames.first();
                        var frameValue = frameNode.attr("src") || frameNode.attr("data-src");
                        if (frameValue) {
                            return Response.success({
                                type: "webview",
                                data: absolutePlayerUrl(frameValue),
                                host: BASE,
                                headers: { "Referer": page || BASE + "/" }
                            });
                        }
                    }
                }
            } catch (parseError) {
                // Tiếp tục thử iframe bằng regex bên dưới.
            }
        }

        if (media) {
            var mime = /\.m3u8(?:[?#]|$)/i.test(media) ? "application/x-mpegURL" : "";
            return Response.success({
                type: "native",
                data: media,
                mimeType: mime,
                headers: { "Referer": page || BASE + "/" },
                host: BASE,
                timeSkip: []
            });
        }

        var embed = findPlayerFrame(html);
        if (embed) {
            return Response.success({
                type: "webview",
                data: embed,
                host: BASE,
                headers: { "Referer": page || BASE + "/" }
            });
        }

        // Một số server trả hẳn trang player HTML.
        if (/<(?:iframe|html|body|video)\b/i.test(html)) {
            return Response.success({
                type: "webview",
                data: html,
                host: BASE,
                headers: { "Referer": page || BASE + "/" }
            });
        }

        return Response.error("Server không trả về iframe hoặc đường dẫn video hợp lệ.");
    } catch (e) {
        return Response.error("VIET69 track: " + e.message);
    }
}
