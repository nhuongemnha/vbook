load('config.js');
function execute(url, page) {
    page = parseInt(page || "1", 10);
    if (!page || page < 1) page = 1;
    var target = url || BASE_URL + "/";
    if (page > 1) target += (target.indexOf("?") >= 0 ? "&" : "?") + "page=" + page;
    try {
        var response = fetch(target, { headers: { "Referer": BASE_URL + "/" }, timeout: 20000 });
        if (!response || !response.ok) return Response.error("MotChill không tải được danh sách phim (HTTP " + (response ? response.status : "?") + ")");
        var list = parseMovieCards(response.text());
        if (!list.length) return Response.error("Không tìm thấy phim trong trang MotChill. Có thể trang đã đổi cấu trúc.");
        return Response.success(list, list.length >= 12 ? String(page + 1) : null);
    } catch (e) {
        return Response.error("Lỗi tải danh sách MotChill: " + e.message);
    }
}
