load('config.js');
function execute(url) {
    try {
        var response = fetch(url, { headers: { "Referer": BASE_URL + "/" }, timeout: 20000 });
        if (!response || !response.ok) return Response.error("Không tải được thông tin phim MotChill");
        var html = response.text();
        var h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
        var name = h1 ? stripHtml(h1[1]) : getMeta(html, "og:title").replace(/^Phim\s+/i, "").replace(/\s*\|\s*MotChill$/i, "");
        name = name.replace(/\s+Vietsub.*$/i, "");
        var description = getMeta(html, "og:description") || getMeta(html, "description");
        if (!description) {
            var synopsis = html.match(/<h2[^>]*>Nội dung phim[\s\S]*?<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/i);
            if (synopsis) description = stripHtml(synopsis[1]);
        }
        var cover = getMeta(html, "og:image") || getImageByAlt(html, name);
        var fields = ["Trạng thái", "Đạo diễn", "Thời lượng", "Số tập", "Ngôn ngữ", "Năm", "Quốc gia", "Thể loại", "Diễn viên"];
        var detail = [];
        for (var i = 0; i < fields.length; i++) {
            var value = getDetailField(html, fields[i]);
            if (value) detail.push(fields[i] + ": " + value);
        }
        var total = getTotalEpisodes(html);
        var progress = html.match(/Tập\s*(\d+)\s*\/\s*(\d+)/i);
        var status = getDetailField(html, "Trạng thái").toLowerCase();
        var ongoing = status.indexOf("hoàn thành") < 0;
        if (progress) ongoing = parseInt(progress[1], 10) < parseInt(progress[2], 10);
        else if (total) ongoing = status !== "completed" && status !== "complete";
        return Response.success({
            name: name || "MotChill",
            cover: cover || "",
            author: "MotChill",
            description: description || "",
            detail: detail.join("<br>"),
            ongoing: ongoing,
            genres: [],
            format: "series",
            host: BASE_URL
        });
    } catch (e) {
        return Response.error("Lỗi đọc thông tin phim MotChill: " + e.message);
    }
}
