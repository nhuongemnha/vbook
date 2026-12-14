// SayHentai helpers. Keep selectors broad because the website may update its theme.
var BASE = (typeof DOMAIN !== "undefined" && DOMAIN) ? String(DOMAIN).replace(/\/+$/, "") : "https://sayhentai.cx";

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
        if (nodes && nodes.size() > 0) {
            for (var j = 0; j < attrs.length; j++) {
                var v = nodes.first().attr(attrs[j]);
                if (v) return v;
            }
        }
    }
    return "";
}

function textFirst(el, selectors) {
    for (var i = 0; i < selectors.length; i++) {
        var nodes = el.select(selectors[i]);
        if (nodes && nodes.size() > 0) {
            var v = cleanText(nodes.first().text());
            if (v) return v;
        }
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
    var anchors = doc.select("a[href]");
    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);
        var href = absUrl(a.attr("href"));
        if (!isStoryUrl(href) || seen[href]) continue;

        var name = cleanText(a.text());
        var img = a.select("img");
        var cover = "";
        if (img && img.size() > 0) {
            var im = img.first();
            cover = im.attr("data-src") || im.attr("data-original") ||
                    im.attr("data-lazy-src") || im.attr("src");
            if (!name) name = cleanText(im.attr("alt") || im.attr("title"));
        }

        // Some themes put title and thumbnail in adjacent elements.
        if (!name) {
            var parent = a.parent();
            if (parent) name = textFirst(parent, ["h2", "h3", "h4", ".title", ".name"]);
        }
        if (!name || name.length < 2) continue;

        var description = "";
        var p = a.parent();
        if (p) description = textFirst(p, [".chapter", ".latest-chapter", ".excerpt", ".description", "small"]);

        seen[href] = true;
        result.push({
            name: name,
            link: href,
            cover: cover ? absUrl(cover) : "",
            description: description,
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
        if (nodes && nodes.size() > 0) {
            var href = nodes.first().attr("href");
            if (href) return absUrl(href);
        }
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
        throw new Error("HTTP request thất bại: " + url + (response ? " (" + response.status + ")" : ""));
    }
    return response.html();
}
