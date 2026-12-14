load("common.js");

function buildSearchUrl(query, parameter) {
    return BASE + "/search?" + parameter + "=" + encodeURIComponent(query) + "&post_type=wp-manga";
}

function parseSearchResults(doc) {
    var items = storyItems(doc);
    if (items && items.length > 0) return items;

    // A few SayHentai layouts place result cards outside .manga-content.
    var cards = doc.select(".page-item-detail");
    var result = [];
    var seen = {};
    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var title = card.select(".item-summary .post-title a[href]");
        if (!title || title.size() === 0) continue;
        var a = title.first();
        var name = cleanStoryName(a.attr("title") || a.text());
        var link = absUrl(a.attr("href"));
        if (!name || !isStoryUrl(link) || seen[link]) continue;

        var cover = attrFirst(card, [".item-thumb img"], ["data-src", "data-original", "data-lazy-src", "src"]);
        var description = textFirst(card, [".list-chapter .chapter-item a", ".list-chapter a"]);
        seen[link] = true;
        result.push({ name: name, link: link, cover: cover ? absUrl(cover) : "", description: description || "", host: BASE });
    }
    return result;
}

function execute(query, page) {
    try {
        query = cleanText(query);
        if (!query && !page) return Response.success([]);

        var doc;
        var result = [];
        var url = "";

        if (page) {
            url = absUrl(page);
            Console.log("SayHentai search page URL: " + url);
            doc = getDoc(url);
            result = parseSearchResults(doc);
        } else {
            // The site's search form submits `s`; its result page canonical URL
            // may use `q`. Try the form parameter first, then the canonical one.
            url = buildSearchUrl(query, "s");
            Console.log("SayHentai search URL: " + url);
            doc = getDoc(url);
            result = parseSearchResults(doc);

            if (!result || result.length === 0) {
                url = buildSearchUrl(query, "q");
                Console.log("SayHentai search fallback URL: " + url);
                doc = getDoc(url);
                result = parseSearchResults(doc);
            }
        }

        Console.log("SayHentai search found: " + (result ? result.length : 0));
        if (!result || result.length === 0) {
            return Response.success([], nextPageUrl(doc));
        }
        return Response.success(result, nextPageUrl(doc));
    } catch (e) {
        Console.log("SayHentai search error: " + e.message);
        return Response.error("SayHentai search: " + e.message);
    }
}
