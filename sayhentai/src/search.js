
load("common.js");

function execute(query, page) {
    try {
        query = cleanText(query);

        if (!query && !page) {
            return Response.success([]);
        }

        // Trang tìm kiếm SayHentai dùng tham số s.
        var url = page
            ? absUrl(page)
            : BASE + "/search?s=" + encodeURIComponent(query);

        Console.log("SayHentai search URL: " + url);

        var doc = getDoc(url);
        var result = [];
        var seen = {};

        // Selector chính xác lấy từ trang tìm kiếm.
        var cards = doc.select(
            ".manga-content.page-search .page-item-detail"
        );

        for (var i = 0; i < cards.size(); i++) {
            var card = cards.get(i);

            // Lấy tên và link truyện.
            var titleNodes = card.select(
                ".item-summary .post-title a[href]"
            );

            if (!titleNodes || titleNodes.size() === 0) {
                continue;
            }

            var title = titleNodes.first();
            var name = cleanStoryName(
                title.attr("title") || title.text()
            );

            var link = title.attr("href");

            if (!link) {
                continue;
            }

            link = absUrl(link);

            if (!isStoryUrl(link)) {
                continue;
            }

            if (!name || name.length < 2 || seen[link]) {
                continue;
            }

            // Lấy ảnh bìa.
            var cover = "";
            var images = card.select(".item-thumb a img");

            if (images && images.size() > 0) {
                var img = images.first();

                cover =
                    img.attr("data-src") ||
                    img.attr("data-original") ||
                    img.attr("data-lazy-src") ||
                    img.attr("src");
            }

            // Lấy chương mới nhất làm mô tả.
            var description = "";
            var chapters = card.select(
                ".list-chapter .chapter-item a"
            );

            if (chapters && chapters.size() > 0) {
                description = cleanText(chapters.first().text());
            }

            seen[link] = true;

            result.push({
                name: name,
                link: link,
                cover: cover ? absUrl(cover) : "",
                description: description,
                host: BASE
            });
        }

        Console.log(
            "SayHentai search found: " + result.length
        );

        // Trang tiếp theo dùng a[rel=next].
        return Response.success(
            result,
            nextPageUrl(doc)
        );

    } catch (e) {
        Console.log("SayHentai search error: " + e.message);
        return Response.error(
            "SayHentai search: " + e.message
        );
    }
}
