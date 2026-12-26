load('config.js');
function execute(url) {
    var slug = getSlug(url);
    if (!slug) return Response.error("Không xác định được mã phim MotChill");
    // MotChill đặt danh sách tập ở trang xem phim, không nằm trong HTML trang /phim/.
    var watchUrl = BASE_URL + "/xem-phim/" + slug + "?tap=1";
    try {
        var response = fetch(watchUrl, { headers: { "Referer": BASE_URL + "/" }, timeout: 20000 });
        if (response && response.ok) {
            var html = response.text();
            var episodes = parseEpisodes(html);
            if (episodes.length) return Response.success(episodes);
        }
        // Fallback nếu máy chủ trả về trang xem tập đơn mà không kèm danh sách tập.
        var detailResponse = fetch(BASE_URL + "/phim/" + slug, { headers: { "Referer": BASE_URL + "/" }, timeout: 20000 });
        var total = detailResponse && detailResponse.ok ? getTotalEpisodes(detailResponse.text()) : 0;
        if (total > 0) {
            var list = [];
            for (var n = 1; n <= total; n++) {
                list.push({ name: "Tập " + (n < 10 ? "0" : "") + n, url: BASE_URL + "/xem-phim/" + slug + "?tap=" + n, host: BASE_URL });
            }
            return Response.success(list);
        }
        return Response.error("MotChill không trả về danh sách tập phim");
    } catch (e) {
        return Response.error("Lỗi tải danh sách tập MotChill: " + e.message);
    }
}
