
// ============================================
// SayHentai - Common Helpers
// Optimized for VBook
// ============================================

var BASE = (typeof DOMAIN !== "undefined" && DOMAIN)
    ? String(DOMAIN).replace(/\/+$/, "")
    : "https://sayhentai.cx";


// ============================================
// URL HELPERS
// ============================================

function absUrl(value) {
    if (!value) return "";

    value = String(value).trim();

    if (value.indexOf("//") === 0) {
        return "https:" + value;
    }

    if (/^https?:\/\//i.test(value)) {
        return value;
    }

    if (value.charAt(0) !== "/") {
        value = "/" + value;
    }

    return BASE + value;
}


// ============================================
// TEXT HELPERS
// ============================================

function cleanText(value) {
    return String(value || "")
        .replace(/\s+/g, " ")
        .trim();
}


// ============================================
// ELEMENT HELPERS
// ============================================

function attrFirst(el, selectors, attrs) {
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);

        if (!nodes || nodes.size() === 0) {
            continue;
        }

        var node = nodes.first();

        for (var j = 0; j < attrs.length; j++) {
            var value = node.attr(attrs[j]);

            if (value) return value;
        }
    }

    return "";
}


function textFirst(el, selectors) {
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);

        if (!nodes || nodes.size() === 0) {
            continue;
        }

        var value = cleanText(nodes.first().text());

        if (value) return value;
    }

    return "";
}


// ============================================
// STORY URL VALIDATION
// ============================================

function isStoryUrl(url) {
    if (!url) return false;

    var u = absUrl(url);

    return /^https?:\/\/(www\.)?sayhentai\.cx\/[^/?#]+\.html(?:[?#].*)?$/i.test(u);
}


// ============================================
// STORY LIST
// Optimized selector and duplicate filtering
// ============================================

function storyItems(doc) {
    var result = [];
    var seen = {};

    if (!doc) return result;

    // Ưu tiên khu vực danh sách truyện.
    var containers = [
        ".c-tabs-item__content",
        ".row",
        ".manga-item",
        ".item",
        ".search-wrap",
        ".page-content-listing",
        ".c-page",
        "main"
    ];

    var anchors = null;

    for (var i = 0; i < containers.length; i++) {
        var elements = doc.select(containers[i]);

        if (elements && elements.size() > 0) {
            anchors = elements.select("a[href*='.html']");

            if (anchors && anchors.size() > 0) {
                break;
            }
        }
    }

    // Fallback nếu cấu trúc website thay đổi.
    if (!anchors || anchors.size() === 0) {
        anchors = doc.select("a[href*='.html']");
    }

    if (!anchors || anchors.size() === 0) {
        return result;
    }

    for (var j = 0; j < anchors.size(); j++) {
        var a = anchors.get(j);

        var rawHref = a.attr("href");

        if (!rawHref) continue;

        var href = absUrl(rawHref);

        if (!isStoryUrl(href)) continue;

        var key = "$" + href;

        if (seen[key]) continue;

        var name = cleanText(a.text());
        var cover = "";

        // Lấy ảnh bìa.
        var imgs = a.select("img");

        if (imgs && imgs.size() > 0) {
            var im = imgs.first();

            cover =
                im.attr("data-src") ||
                im.attr("data-original") ||
                im.attr("data-lazy-src") ||
                im.attr("data-lazy") ||
                im.attr("src");

            if (!name) {
                name = cleanText(
                    im.attr("alt") || im.attr("title")
                );
            }
        }

        if (!name) {
            name = cleanText(
                a.attr("title") ||
                a.attr("aria-label")
            );
        }

        if (!name || name.length < 2) continue;

        seen[key] = true;

        result.push({
            name: name,
            link: href,
            cover: cover ? absUrl(cover) : "",
            description: "",
            host: BASE
        });
    }

    return result;
}


// ============================================
// PAGINATION
// ============================================

function nextPageUrl(doc) {
    var selectors = [
        "a[rel=next]",
        ".pagination a.next",
        ".pagination .next a",
        "a.next",
        "a[aria-label*=Next]",
        "a[aria-label*=Sau]"
    ];

    for (var i = 0; i < selectors.length; i++) {
        var nodes = doc.select(selectors[i]);

        if (!nodes || nodes.size() === 0) {
            continue;
        }

        var href = nodes.first().attr("href");

        if (href) {
            return absUrl(href);
        }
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
        throw new Error(
            "HTTP request thất bại: " +
            url +
            (response ? " (" + response.status + ")" : "")
        );
    }

    return response.html();
}


// ============================================
// END
// ============================================
