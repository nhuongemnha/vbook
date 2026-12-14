// ============================================
// SAYHENTAI - COMMON.JS
// VBook Extension
// ============================================

var BASE = (typeof DOMAIN !== "undefined" && DOMAIN)
    ? String(DOMAIN).replace(/\/+$/, "")
    : "https://sayhentai.cx";

// ============================================
// URL
// ============================================
function absUrl(value) {
    if (!value) return "";
    value = String(value).trim();
    if (!value) return "";
    if (value.indexOf("//") === 0) return "https:" + value;
    if (/^https?:\/\//i.test(value)) return value;
    if (value.charAt(0) !== "/") value = "/" + value;
    return BASE + value;
}

// ============================================
// TEXT
// ============================================
function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
}

function cleanStoryName(value) {
    value = cleanText(value);
    if (!value) return "";
    value = value.replace(/\s*[—–]\s*xem truyện\s*$/i, "");
    value = value.replace(/\s*-\s*xem truyện\s*$/i, "");
    if (/^(mới|new|hot|full|completed|chapter|đọc truyện|truyện mới)$/i.test(value)) return "";
    return cleanText(value);
}

// ============================================
// SELECTOR HELPERS
// ============================================
function attrFirst(el, selectors, attrs) {
    if (!el) return "";
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);
        if (!nodes || nodes.size() === 0) continue;
        var node = nodes.first();
        for (var j = 0; j < attrs.length; j++) {
            var value = node.attr(attrs[j]);
            if (value) return value;
        }
    }
    return "";
}

function textFirst(el, selectors) {
    if (!el) return "";
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);
        if (!nodes || nodes.size() === 0) continue;
        var value = cleanText(nodes.first().text());
        if (value) return value;
    }
    return "";
}

// ============================================
// STORY URL
// ============================================
function isStoryUrl(url) {
    if (!url) return false;
    var u = absUrl(url);
    return /^https?:\/\/(www\.)?sayhentai\.cx\/[^/?#]+\.html(?:[?#].*)?$/i.test(u);
}

// ============================================
// STORY ITEMS
// ============================================
function storyItems(doc) {
    var result = [];
    var seen = {};
    if (!doc) return result;

    var cards = doc.select(".manga-content .page-item-detail, .page-item-detail");

    // Fallback for layouts that do not use page-item-detail.
    if (!cards || cards.size() === 0) {
        var fallback = doc.select(".post-title a[href], .widget-title a[href], .manga-title a[href]");
        for (var f = 0; f < fallback.size(); f++) {
            var fa = fallback.get(f);
            var fh = absUrl(fa.attr("href"));
            var fn = cleanStoryName(fa.attr("title") || fa.text());
            if (!isStoryUrl(fh) || !fn || seen[fh]) continue;
            seen[fh] = true;
            result.push({ name: fn, link: fh, cover: "", description: "", host: BASE });
        }
        return result;
    }

    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var titleLinks = card.select(".item-summary .post-title a[href], .post-title a[href], h3 a[href], h5 a[href]");
        var imageLinks = card.select(".item-thumb a[href], a[href]");
        var titleLink = titleLinks && titleLinks.size() > 0 ? titleLinks.first() : null;
        var imageLink = imageLinks && imageLinks.size() > 0 ? imageLinks.first() : null;

        var link = titleLink ? titleLink.attr("href") : (imageLink ? imageLink.attr("href") : "");
        link = absUrl(link);
        if (!isStoryUrl(link) || seen[link]) continue;

        // On SayHentai, the image anchor may contain a "Mới" badge.
        // The actual title is in the separate .post-title anchor.
        var name = "";
        if (titleLink) name = cleanStoryName(titleLink.attr("title") || titleLink.text());
        if (!name && imageLink) name = cleanStoryName(imageLink.attr("title"));

        var images = card.select(".item-thumb img, img");
        var cover = "";
        if (images && images.size() > 0) {
            var img = images.first();
            if (!name) name = cleanStoryName(img.attr("alt"));
            if (!name) name = cleanStoryName(img.attr("title"));
            cover = img.attr("data-src") || img.attr("data-original") || img.attr("data-lazy-src") || img.attr("data-lazy") || img.attr("src");
        }

        if (!name || name.length < 2) continue;

        var description = textFirst(card, [".list-chapter .chapter-item a", ".list-chapter a"]);
        seen[link] = true;
        result.push({
            name: name,
            link: link,
            cover: cover ? absUrl(cover) : "",
            description: description || "",
            host: BASE
        });
    }
    return result;
}

// ============================================
// PAGINATION
// ============================================
function nextPageUrl(doc) {
    if (!doc) return "";
    var selectors = [
        "a[rel=next]",
        ".pagination a.next",
        ".pagination .next a",
        ".nav-links a.next",
        "a.next",
        "a[aria-label*=Next]",
        "a[aria-label*=Sau]"
    ];
    for (var i = 0; i < selectors.length; i++) {
        var nodes = doc.select(selectors[i]);
        if (!nodes || nodes.size() === 0) continue;
        var href = nodes.first().attr("href");
        if (href) return absUrl(href);
    }
    return "";
}

// ============================================
// HTTP REQUEST
// ============================================
function getDoc(url) {
    var response = fetch(url, {
        headers: {
            "Referer": BASE + "/",
            "User-Agent": "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
        }
    });
    if (!response || !response.ok) {
        throw new Error("HTTP request thất bại: " + url + (response ? " (" + response.status + ")" : ""));
    }
    return response.html();
}

// ============================================
// END COMMON.JS
// ============================================
