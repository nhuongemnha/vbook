load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);

        var name = textFirst(doc, ["h1", ".entry-title", ".post-title", ".book-title", ".title"]);
        if (!name) name = cleanText(doc.title()).replace(/\s*[|–-]\s*SayHentai.*$/i, "");

        var cover = attrFirst(doc, [
            ".book-cover img", ".thumb img", ".thumbnail img", ".summary_image img",
            ".entry-content img", "article img", "img"
        ], ["data-src", "data-original", "data-lazy-src", "src"]);

        var author = "";
        var group = "";
        var metaNodes = doc.select("li, .info, .meta, .book-info, .post-meta");
        for (var i = 0; i < metaNodes.size(); i++) {
            var t = cleanText(metaNodes.get(i).text());
            if (!author && /tác giả|author/i.test(t)) author = t.replace(/^.*?(tác giả|author)\s*:?\s*/i, "");
            if (!group && /nhóm dịch|dịch giả|translator/i.test(t)) group = t.replace(/^.*?(nhóm dịch|dịch giả|translator)\s*:?\s*/i, "");
        }

        var description = textFirst(doc, [
            ".description", ".summary", ".entry-content", ".story-description",
            ".book-description", ".content"
        ]);
        var status = "";
        var infoText = cleanText(doc.text());
        if (/đang cập nhật/i.test(infoText)) status = "Đang cập nhật";
        else if (/hoàn thành|đã hoàn thành/i.test(infoText)) status = "Hoàn thành";

        var genres = [];
        var genreLinks = doc.select("a[href]");
        var seen = {};
        for (var g = 0; g < genreLinks.size(); g++) {
            var a = genreLinks.get(g);
            var href = absUrl(a.attr("href"));
            var label = cleanText(a.text());
            if (!label || !href || href.indexOf(BASE) !== 0) continue;
            if (/\/(the-loai|genre|tag)\//i.test(href) && !seen[href]) {
                seen[href] = true;
                genres.push({ title: label, input: href, script: "homecontent.js" });
            }
        }

        if (!name) return Response.error("Không đọc được tên truyện: " + target);
        return Response.success({
            name: name,
            cover: cover ? absUrl(cover) : "",
            host: BASE,
            author: author || group || "Đang cập nhật",
            description: description,
            detail: status,
            ongoing: status !== "Hoàn thành",
            type: "comic",
            format: "comic",
            genres: genres
        });
    } catch (e) {
        return Response.error("SayHentai detail: " + e.message);
    }
}
