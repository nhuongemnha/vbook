load("common.js");

function execute(data) {
    try {
        var payload = JSON.parse(data);

        // Iframe/video đã được lấy trực tiếp từ trang bài viết.
        if (payload.direct_url) {
            var directUrl = cleanText(payload.direct_url);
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

        if (!endpoint || !movieId) {
            return Response.error("Thiếu thông tin server video.");
        }

        var response = fetch(endpoint, {
            method: "POST",
            headers: {
                "Referer": page || BASE + "/",
                "Origin": BASE,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: {
                movie_id: movieId,
                type: type,
                index: index
            },
            timeout: 30000
        });

        if (!response || !response.ok) {
            return Response.error("Không lấy được trình phát từ server (HTTP " +
                (response ? response.status : "unknown") + ").");
        }

        var html = response.text();
        var doc = Html.parse(html);

        var media = "";
        var source = doc.select("video source[src], video[src]");
        if (source && source.size() > 0) {
            media = cleanText(source.first().attr("src"));
        }

        if (!media) {
            var scripts = doc.select("script");
            for (var i = 0; i < scripts.size() && !media; i++) {
                var scriptText = scripts.get(i).html();
                var pattern = new RegExp(
                    '(?:file|src)\\s*:\\s*["\'](https?://[^"\']+\\.(?:m3u8|mp4|mpd|webm)(?:\\?[^"\']*)?)["\']',
                    'i'
                );

                var match = String(scriptText || "").match(pattern);
                if (match) media = match[1];
            }
        }

        if (media) {
            if (media.indexOf("http://") !== 0 && media.indexOf("https://") !== 0) {
                media = absUrl(media);
            } var mime = /\\.m3u8(\\?|$)/i.test(media) ? "application/x-mpegURL" : "";
            return Response.success({
                type: "native",
                data: media,
                mimeType: mime,
                headers: { "Referer": page || BASE + "/" },
                host: BASE,
                timeSkip: []
            });
        }

        var frame = doc.select("iframe[src], iframe[data-src]");
        var embed = frame && frame.size() > 0
            ? cleanText(frame.first().attr("src") || frame.first().attr("data-src"))
            : "";

        if (embed) {
            if (embed.indexOf("//") === 0) embed = "https:" + embed;
            else if (embed.indexOf("http://") !== 0 && embed.indexOf("https://") !== 0) {
                embed = absUrl(embed);
            } return Response.success({
                type: "webview",
                data: embed,
                host: BASE,
                headers: { "Referer": page || BASE + "/" }
            });
        }

        if (/<(?:iframe|html|body|video)\\b/i.test(html)) {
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
