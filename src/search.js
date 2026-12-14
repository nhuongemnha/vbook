load("common.js");

function execute(query, page) {
    try {
        query = cleanText(query);
        if (!query) return Response.success([]);
        var target = page ? absUrl(page) : "";
        var candidates = target ? [target] : [
            BASE + "/?s=" + encodeURIComponent(query),
            BASE + "/search?keyword=" + encodeURIComponent(query),
            BASE + "/tim-kiem?keyword=" + encodeURIComponent(query)
        ];

        for (var i = 0; i < candidates.length; i++) {
            try {
                var doc = getDoc(candidates[i]);
                var items = storyItems(doc);
                Console.log("SayHentai search candidate=" + candidates[i] + " results=" + items.length);
                if (items.length > 0) {
                    return Response.success(items, nextPageUrl(doc));
                }
            } catch (inner) {
                Console.log("Search URL lỗi: " + candidates[i] + " | " + inner.message);
            }
        }
        return Response.error("Không tìm thấy kết quả. Cần xác nhận URL tìm kiếm thực tế của SayHentai.");
    } catch (e) {
        return Response.error("SayHentai search: " + e.message);
    }
}
