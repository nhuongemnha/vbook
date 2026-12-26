load('config.js');
function execute(key, page) {
    page = parseInt(page || "1", 10);
    if (!page || page < 1) page = 1;
    var target = BASE_URL + "/tim-kiem?q=" + encodeURIComponent(String(key || ""));
    if (page > 1) target += "&page=" + page;
    try {
        var response = fetch(target, { headers: { "Referer": BASE_URL + "/" }, timeout: 20000 });
        if (!response || !response.ok) return Response.error("Không tải được kết quả tìm kiếm MotChill");
        var list = parseMovieCards(response.text());
        return Response.success(list, list.length >= 12 ? String(page + 1) : null);
    } catch (e) {
        return Response.error("Lỗi tìm kiếm MotChill: " + e.message);
    }
}
