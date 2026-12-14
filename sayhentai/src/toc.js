load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);
        var chapters = [];
        var seen = {};

        // SayHentai story detail page:
        // .list-chapter.phihi > ul.list-item.box-list-chapter.limit-height
        //   > li.wp-manga-chapter > a
        // Do not depend on the optional limit-height class: it is a display state.
        var selectors = [
            ".list-chapter.phihi ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
            ".list-chapter ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
            "ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
            "li.wp-manga-chapter a[href]",
            "a[href*='/chuong-']"
        ];

        for (var s = 0; s < selectors.length && chapters.length === 0; s++) {
            var links = doc.select(selectors[s]);
            for (var i = 0; i < links.size(); i++) {
                var a = links.get(i);
                var href = absUrl(a.attr("href"));
                var label = cleanText(a.text()) || cleanText(a.attr("title"));
                if (!href || !label || seen[href]) continue;
                if (!/^https?:\/\/(www\.)?sayhentai\.cx\/[^?#]*\/chuong-[^/?#]+(?:[?#].*)?$/i.test(href)) continue;
                seen[href] = true;
                chapters.push({ name: label, url: href });
            }
        }

        if (chapters.length === 0) {
            Console.log("SayHentai TOC: không tìm thấy chapter link tại " + target);
            return Response.error("Không tìm thấy chương trong danh sách .list-chapter.phihi. Hãy kiểm tra trang truyện hoặc đăng nhập/chặn truy cập.");
        }

        return Response.success(chapters);
    } catch (e) {
        return Response.error("SayHentai TOC: " + e.message);
    }
}
