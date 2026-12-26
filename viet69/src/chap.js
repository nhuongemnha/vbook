load("common.js");

function execute(url) {
    try {
        var target = pageUrlFromInput(url);
        var doc = fetchDoc(target);
        if (hasUnclearAge(doc)) {
            return Response.error("Không phát nội dung có dấu hiệu trực tiếp liên quan người chưa thành niên.");
        }

        var buttons = doc.select(".movieLoader-server .video2-btn[data-video], .video2-btn[data-video]");
        var tracks = [];
        var seen = {};

        for (var i = 0; i < buttons.size(); i++) {
            var button = buttons.get(i);
            var movieId = cleanText(button.attr("data-video"));
            var type = cleanText(button.attr("data-type")) || "25";
            if (!movieId) continue;

            var title = cleanText(button.text()) || ("Server " + (i + 1));
            if (seen[title]) title += " " + (i + 1);
            seen[title] = true;

            tracks.push({
                title: title,
                data: JSON.stringify({
                    page: target,
                    movie_id: movieId,
                    type: type,
                    index: "1",
                    endpoint: type === "10" ? BASE + "/get.xvideo.php" : BASE + "/get.video.php"
                })
            });
        }

        // Dự phòng nếu website đổi nút server nhưng vẫn giữ data-movie ở player.
        if (tracks.length === 0) {
            var player = doc.select(".movieLoader[data-movie]");
            if (player && player.size() > 0) {
                var el = player.first();
                var id = cleanText(el.attr("data-movie"));
                var type2 = cleanText(el.attr("data-type")) || "25";
                if (id) {
                    tracks.push({
                        title: "Server mặc định",
                        data: JSON.stringify({
                            page: target,
                            movie_id: id,
                            type: type2,
                            index: "1",
                            endpoint: type2 === "10" ? BASE + "/get.xvideo.php" : BASE + "/get.video.php"
                        })
                    });
                }
            }
        }

        // Fallback: một số bài viết nhúng iframe/player trực tiếp thay vì dùng data-video.
        if (tracks.length === 0) {
            var frames = doc.select(
                "iframe[src], iframe[data-src], .player iframe[src], .player iframe[data-src], " +
                ".entry-content iframe[src], .entry-content iframe[data-src]"
            );
            for (var f = 0; f < frames.size(); f++) {
                var frame = frames.get(f);
                var frameUrl = cleanText(frame.attr("src") || frame.attr("data-src"));
                if (!frameUrl || frameUrl === "about:blank") continue;
                if (frameUrl.indexOf("//") === 0) frameUrl = "https:" + frameUrl;
                else if (!/^https?:\/\//i.test(frameUrl)) {
                    frameUrl = absUrl(frameUrl);
                }
                tracks.push({
                    title: "Phát video",
                    data: JSON.stringify({
                        direct_url: frameUrl,
                        page: target
                    })
                });
            }
        }

        // Fallback cuối: video/source trực tiếp.
        if (tracks.length === 0) {
            var videos = doc.select("video[src], video source[src]");
            for (var v = 0; v < videos.size(); v++) {
                var mediaUrl = cleanText(videos.get(v).attr("src"));
                if (!mediaUrl) continue;
                if (mediaUrl.indexOf("//") === 0) mediaUrl = "https:" + mediaUrl;
                else if (!/^https?:\/\//i.test(mediaUrl)) {
                    mediaUrl = absUrl(mediaUrl);
                }
                tracks.push({
                    title: "Video trực tiếp",
                    data: JSON.stringify({
                        direct_url: mediaUrl,
                        page: target,
                        native: true
                    })
                });
            }
        }

        if (tracks.length === 0) {
            return Response.error("Không tìm thấy server hoặc iframe video trên trang.");
        }
        return Response.success(tracks);
    } catch (e) {
        return Response.error("VIET69 chap: " + e.message);
    }
}
