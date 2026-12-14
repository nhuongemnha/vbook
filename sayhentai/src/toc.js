load("common.js");

// Parse chapter options from the reader page.
// SayHentai exposes the complete chapter list in:
// select.single-chapter-select option[data-redirect]
function chaptersFromReader(doc) {
    var chapters = [];
    var seen = {};
    var options = doc.select("select.single-chapter-select option");

    for (var i = 0; i < options.size(); i++) {
        var option = options.get(i);
        var name = cleanText(option.text());
        var href = cleanText(option.attr("data-redirect"));
        var value = cleanText(option.attr("value"));

        // data-redirect is the real chapter URL. `value` is only an ID
        // (chapter-1, chapter-2...), not a URL.
        if (!href && value && /^chapter-[^/]+$/i.test(value)) {
            var current = doc.location ? String(doc.location()) : "";
            var match = current.match(/^(https?:\/\/[^/]+\/[^?#]+)\/chuong-[^/?#]+/i);
            if (match) href = match[1] + "/chuong-" + value.replace(/^chapter-/i, "");
        }

        if (!name || !href) continue;
        href = absUrl(href);
        if (!/^https?:\/\//i.test(href) || seen[href]) continue;
        if (!/\/chuong-[^/?#]+(?:[?#].*)?$/i.test(href)) continue;

        seen[href] = true;
        chapters.push({ name: name, url: href });
    }

    // Website dropdown is newest -> oldest; VBook expects oldest -> newest.
    chapters.reverse();
    return chapters;
}

function chapterLinksFromDetail(doc) {
    var selectors = [
        ".list-chapter.phihi ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
        ".list-chapter ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
        "ul.list-item.box-list-chapter li.wp-manga-chapter a[href]",
        "li.wp-manga-chapter a[href]",
        "a[href*='/chuong-']"
    ];
    var chapters = [];
    var seen = {};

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
    return chapters;
}

function execute(url) {
    try {
        var target = absUrl(url);
        var detailDoc = getDoc(target);

        // Prefer the dropdown because it contains the full chapter list even
        // when the story page's visible list is shortened/hidden by CSS.
        var chapters = chaptersFromReader(detailDoc);

        if (chapters.length === 0) {
            var detailLinks = chapterLinksFromDetail(detailDoc);
            if (detailLinks.length === 0) {
                Console.log("SayHentai TOC: no chapter links at " + target);
                return Response.error("Không tìm thấy liên kết chương trên trang truyện.");
            }

            // Open one real chapter page to read its single-chapter-select menu.
            // Use the oldest chapter link when the detail page lists chapters.
            var readerDoc = getDoc(detailLinks[detailLinks.length - 1].url);
            chapters = chaptersFromReader(readerDoc);

            // Fallback: retain the links from the story page if reader dropdown
            // is absent (older theme or temporary network failure).
            if (chapters.length === 0) {
                chapters = detailLinks;
                chapters.reverse();
            }
        }

        if (chapters.length === 0) {
            return Response.error("Không đọc được danh sách chương từ select.single-chapter-select.");
        }

        Console.log("SayHentai TOC: found " + chapters.length + " chapters");
        return Response.success(chapters);
    } catch (e) {
        Console.log("SayHentai TOC error: " + e.message);
        return Response.error("SayHentai TOC: " + e.message);
    }
}
