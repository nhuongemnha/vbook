
var BASE = (typeof DOMAIN !== "undefined" && DOMAIN)
    ? String(DOMAIN).replace(/\/+$/, "")
    : "https://sayhentai.cx";

function absUrl(value) {
    if (!value) return "";

    value = String(value).trim();

    if (value.indexOf("//") === 0) return "https:" + value;
    if (/^https?:\/\//i.test(value)) return value;

    if (value.charAt(0) !== "/") value = "/" + value;

    return BASE + value;
}

function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
}

function attrFirst(el, selectors, attrs) {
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
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);

        if (!nodes || nodes.size() === 0) continue;

        var value = cleanText(nodes.first().text());
        if (value) return value;
    }

    return "";
}

function isStoryUrl(url) {
    if (!url) return false;

    var u = absUrl(url);

    return /^https?:\/\/(www\.)?sayhentai\.cx\/[^/?#]+\.html(?:[?#].*)?$/i.test(u);
}

function storyItems(doc) {
    var result = [];
    var seen = {};

    if (!doc) return result;

    // Giữ cách quét toàn trang để không bỏ sót truyện.
    var anchors = doc.select("a[href]");

    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);
        var rawHref = a.attr("href");

        if (!rawHref) continue;

        var href = absUrl(rawHref);

        if (!isStoryUrl(href)) continue;

        var key = "$" + href;

        if (seen[key]) continue;

        var name = cleanText(a.text());
        var cover = "";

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
                a.attr("title") || a.attr("aria-label")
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

        if (!nodes || nodes.size() === 0) continue;

        var href = nodes.first().attr("href");

        if (href) return absUrl(href);
    }

    return "";
}

function getDoc(url) {
    var response = fetch(url, {
        headers: {
            "Referer": BASE + "/",
            "User-Agent": "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
        }
    });

    if (!response || !response.ok) {
        throw new Error(
            "HTTP request thất bại: " + url +
            (response ? " (" + response.status + ")" : "")
        );
    }

    return response.html();
}
