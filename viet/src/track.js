load("common.js");

function execute(data) {
    try {
        var payload = JSON.parse(data);
        var page = cleanText(payload.page);
        var endpoint = cleanText(payload.endpoint);
        var movieId = cleanText(payload.movie_id);
        var type = cleanText(payload.type) || "25";
        var index = cleanText(payload.index) || "1";

        if (!endpoint || !movieId) return Response.error("Thiếu thông tin server video.");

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

        // Nếu endpoint trả URL media trực tiếp.
        var media = "";
        var source = doc.select("video source[src], video[src]");
        if (source && source.size() > 0) {
            media = source.first().attr("src");
        }

        if (!media) {
            var scripts = doc.select("script");
            for (var i = 0; i < scripts.size() && !media; i++) {
                var scriptText = scripts.get(i).html();
                var match = String(scriptText || "").match(/(?:file|src)\s*:\s*["'](https?:\/\/[^"']+\.(?:m3u8|mp4|mpd|webm)(?:\?[^"']*)?)["']/i);
                if (match) media = match[1];
            }
        }

        if (media) {
            if (!/^https?:\/\//i.test(media)) media = absUrl(media);
            var mime = /\.m3u8(\?|$)/i.test(media) ? "application/x-mpegURL" : "";
            return Response.success({
                type: "native",
                data: media,
                mimeType: mime,
                headers: { "Referer": page || BASE + "/" }
            });
        }

        var frame = doc.select("iframe[src]");
        var embed = frame && frame.size() > 0 ? cleanText(frame.first().attr("src")) : "";

        if (embed) {
            if (embed.indexOf("//") === 0) embed = "https:" + embed;
            else if (!/^https?:\/\//i.test(embed)) {
                if (embed.charAt(0) === "/") embed = BASE + embed;
                else embed = BASE + "/" + embed;
            }
            return Response.success({
                type: "webview",
                data: embed,
                host: BASE,
                headers: { "Referer": page || BASE + "/" }
            });
        }

        // Một số server trả thẳng HTML player thay vì iframe.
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
