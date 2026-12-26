load("common.js");

function execute(url, page) {
    try {
        var target = page ? pageUrlFromInput(page) : pageUrlFromInput(url);
        var doc = fetchDoc(target);
        var items = parseVideoItems(doc);
        if (items.length === 0) {
            return Response.success([], nextPage(doc));
        }
        return Response.success(items, nextPage(doc));
    } catch (e) {
        return Response.error("VIET69 home: " + e.message);
    }
}
