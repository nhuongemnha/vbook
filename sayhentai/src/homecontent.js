function execute(url, page) {
    var target = url;
    if (page) target = page;
    var response = fetch(target, {
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Safari/537.36" }
    });
    if (!response || !response.ok) {
        return Response.error("Không tải được trang SayHentai. HTTP " + (response ? response.status : "unknown"));
    }

    var doc = response.html();
    var anchors = doc.select("a[href]");
    var results = [];
    var seen = {};

    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);
        var link = a.attr("abs:href");
        var title = a.attr("title");
        if (!title) title = a.text();
        if (!title) continue;
        if (!link || link.indexOf("sayhentai.cx") < 0) continue;
        if (link === "https://sayhentai.cx/" || link === "https://sayhentai.cx") continue;
        if (seen[link]) continue;

        var image = a.select("img").first();
        var cover = "";
        if (image) {
            cover = image.attr("data-src");
            if (!cover) cover = image.attr("data-lazy-src");
            if (!cover) cover = image.attr("src");
        }

        // Filter likely story detail URLs; ignore navigation and category links.
        if (link.indexOf("/category/") >= 0 || link.indexOf("/tag/") >= 0 || link.indexOf("/page/") >= 0) continue;
        seen[link] = true;
        results.push({
            name: title.trim(),
            link: link,
            cover: cover,
            description: ""
        });
    }

    var next = doc.select("a[rel=next]").first();
    return Response.success(results, next ? next.attr("abs:href") : null);
}
