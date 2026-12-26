load("common.js");

function execute(url) {
    try {
        var target = pageUrlFromInput(url);
        var doc = fetchDoc(target);

        if (hasUnclearAge(doc)) {
            return Response.error("Đã ẩn nội dung có dấu hiệu trực tiếp liên quan người chưa thành niên.");
        }

        var name = textOf(doc, ["h1.entry-title", "h1", ".entry-title"]);
        if (!name) name = cleanText(doc.select("title").text());

        var cover = attrOf(doc, ["meta[property='og:image']", "meta[name='twitter:image']"], ["content"]);
        var description = textOf(doc, [".entry-content p", ".description", ".excerpt"]);
        var tags = [];
        var links = doc.select("a[href*='/tag/']");
        var seen = {};
        for (var i = 0; i < links.size(); i++) {
            var label = cleanText(links.get(i).text());
            var href = absUrl(links.get(i).attr("href"));
            if (!label || seen[href]) continue;
            seen[href] = true;
            tags.push({ title: label, input: href, script: "homecontent.js" });
        }

        return Response.success({
            name: name,
            cover: cover ? absUrl(cover) : "",
            host: BASE,
            author: textOf(doc, [".author a", ".post-author", ".author"]),
            description: description,
            detail: "Nguồn: VIET69",
            ongoing: false,
            type: "video",
            format: "stream",
            nsfw: true,
            genres: tags,
            url: target
        });
    } catch (e) {
        return Response.error("VIET69 detail: " + e.message);
    }
}
