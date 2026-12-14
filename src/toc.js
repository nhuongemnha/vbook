load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);
        var links = doc.select("a[href]");
        var chapters = [];
        var seen = {};

        for (var i = 0; i < links.size(); i++) {
            var a = links.get(i);
            var href = absUrl(a.attr("href"));
            var label = cleanText(a.text());
            if (!href || !label || seen[href]) continue;
            // SayHentai chapter URLs observed in the form /story-slug/chuong-N.
            if (!/^https?:\/\/(www\.)?sayhentai\.cx\/[^/]+\/chuong-[^/?#]+/i.test(href)) continue;
            seen[href] = true;
            chapters.push({ name: label, url: href });
        }

        if (chapters.length === 0) {
            Console.log("SayHentai TOC: không tìm thấy link /chuong- tại " + target);
            return Response.error("Không tìm thấy chương. Kiểm tra lại selector hoặc cấu trúc URL.");
        }
        // Site displays newest first; VBook can use the order returned by the source.
        return Response.success(chapters);
    } catch (e) {
        return Response.error("SayHentai TOC: " + e.message);
    }
}
