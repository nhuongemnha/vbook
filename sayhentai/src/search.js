
load("common.js");

function execute(query, page) {
    try {
        query = cleanText(query);

        if (!query) {
            return Response.success([]);
        }

        // Khi chuyển trang, dùng URL phân trang được cung cấp.
        var url = page
            ? absUrl(page)
            : BASE + "/search?s=" +
            encodeURIComponent(query) +
            "&post_type=wp-manga";

        Console.log("SayHentai search: " + url);

        var doc = getDoc(url);
        var items = storyItems(doc);

        Console.log("SayHentai results: " + items.length);

        if (items.length === 0) {
            return Response.error(
                "Không tìm thấy truyện. URL: " + url
            );
        }

        return Response.success(items, nextPageUrl(doc));

    } catch (e) {
        Console.log("SayHentai search error: " + e.message);

        return Response.error(
            "SayHentai search lỗi: " + e.message
        );
    }
}
