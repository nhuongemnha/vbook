load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);
        var list = doc.select("ul.list-item.box-list-chapter").first();
        var chapters = [];
        var seen = {};

        if (list) {
            var items = list.select("li.wp-manga-chapter");
            for (var i = 0; i < items.size(); i++) {
                var item = items.get(i);
                var a = item.select("a[href]").first();
                if (!a) continue;

                var href = absUrl(a.attr("href"));
                var label = cleanText(a.text());
                if (!href || !label || seen[href]) continue;
                if (!/^https?:\/\/(www\.)?sayhentai\.cx\/[^/]+\/chuong-[^/?#]+/i.test(href)) continue;

                seen[href] = true;
                chapters.push({ name: label, url: href });
            }
        }

        // Fallback: some pages may omit the expected UL class but retain chapter URL format.
        if (chapters.length === 0) {
            var links = doc.select("a[href*='/chuong-']");
            for (var j = 0; j < links.size(); j++) {
                var link = links.get(j);
                var linkUrl = absUrl(link.attr("href"));
                var linkName = cleanText(link.text());
                if (!linkUrl || !linkName || seen[linkUrl]) continue;
                if (!/^https?:\/\/(www\.)?sayhentai\.cx\/[^/]+\/chuong-[^/?#]+/i.test(linkUrl)) continue;
                seen[linkUrl] = true;
                chapters.push({ name: linkName, url: linkUrl });
            }
        }

        if (chapters.length === 0) {
            Console.log("SayHentai TOC: không tìm thấy chương trong ul.list-item.box-list-chapter tại " + target);
            return Response.error("Không tìm thấy chương. Website có thể đã đổi cấu trúc mục lục hoặc không tải được danh sách.");
        }

        return Response.success(chapters);
    } catch (e) {
        return Response.error("SayHentai TOC: " + e.message);
    }
}
