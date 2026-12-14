load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);
        var images = [];
        var seen = {};

        // Confirmed reader markup on SayHentai:
        // #chapter_content .page-break img.chapter-img
        // The CDN URLs include signed token/expires query parameters. Keep the
        // complete src unchanged; the signature must not be stripped or rebuilt.
        var selectors = [
            "#chapter_content .page-break img.chapter-img",
            "#chapter_content img.chapter-img",
            ".reading-content img.chapter-img"
        ];
        var nodes = null;
        for (var s = 0; s < selectors.length; s++) {
            var found = doc.select(selectors[s]);
            if (found && found.size() > 0) {
                nodes = found;
                break;
            }
        }

        // Fallback for a future theme variation, still scoped to reader content
        // so covers, avatars and advertisements are not mistaken for pages.
        if (!nodes || nodes.size() === 0) {
            nodes = doc.select("#chapter_content img[src], #chapter_content img[data-src], .reading-content img[src], .reading-content img[data-src]");
        }

        if (nodes) {
            for (var i = 0; i < nodes.size(); i++) {
                var img = nodes.get(i);
                var src = img.attr("data-src") || img.attr("data-original") ||
                          img.attr("data-lazy-src") || img.attr("src");
                if (!src) continue;
                src = absUrl(src);
                if (!/^https?:\/\//i.test(src)) continue;
                var lower = src.toLowerCase();
                if (/logo|avatar|banner|icon|emoji|adsystem|googlesyndication/.test(lower)) continue;
                if (!/\.(jpe?g|png|webp|gif)(\?|$)/i.test(lower) && lower.indexOf("cdn.pubtranxzyzz.store/") < 0) continue;
                if (seen[src]) continue;
                seen[src] = true;
                images.push(src);
            }
        }

        if (images.length === 0) {
            Console.log("SayHentai chap: không tìm thấy #chapter_content .page-break img.chapter-img tại " + target);
            return Response.error("Không tìm thấy ảnh chương. Trang đọc có thể chưa tải ảnh hoặc website đã đổi cấu trúc.");
        }
        return Response.success(images);
    } catch (e) {
        return Response.error("SayHentai chap: " + e.message);
    }
}
