load("common.js");

function execute(query, page) {
    try {
        query = cleanText(query);
        var target = page ? pageUrlFromInput(page)
                          : BASE + "/?s=" + encodeURIComponent(query);
        if (!query && !page) return Response.success([]);
        var doc = fetchDoc(target);
        return Response.success(parseVideoItems(doc), nextPage(doc));
    } catch (e) {
        return Response.error("VIET69 search: " + e.message);
    }
}
