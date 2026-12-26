load("common.js");

function execute(url) {
    try {
        var target = pageUrlFromInput(url);
        var doc = fetchDoc(target);
        if (hasUnclearAge(doc)) {
            return Response.error("Đã chặn phát video vì tag có dấu hiệu độ tuổi không rõ ràng.");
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

        if (tracks.length === 0) {
            return Response.error("Không tìm thấy server video trên trang.");
        }
        return Response.success(tracks);
    } catch (e) {
        return Response.error("VIET69 chap: " + e.message);
    }
}
