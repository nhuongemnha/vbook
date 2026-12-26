var BASE = (typeof DOMAIN !== "undefined" && DOMAIN)
    ? String(DOMAIN).replace(/\/+$/, "")
    : "https://viet69.be";

function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
}

function absUrl(value) {
    value = cleanText(value);
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return value;
    if (value.indexOf("//") === 0) return "https:" + value;
    if (value.charAt(0) === "/") return BASE + value;
    return BASE + "/" + value;
}

function fetchDoc(url, headers) {
    var response = fetch(url, {
        headers: headers || { "Referer": BASE + "/" }
    });
    if (!response || !response.ok) {
        throw new Error("Không tải được trang: " + url + (response ? " (HTTP " + response.status + ")" : ""));
    }
    return response.html();
}

function textOf(doc, selectors) {
    for (var i = 0; i < selectors.length; i++) {
        var nodes = doc.select(selectors[i]);
        if (nodes && nodes.size() > 0) {
            var value = cleanText(nodes.first().text());
            if (value) return value;
        }
    }
    return "";
}

function attrOf(doc, selectors, attrs) {
    for (var i = 0; i < selectors.length; i++) {
        var nodes = doc.select(selectors[i]);
        if (!nodes || nodes.size() === 0) continue;
        var node = nodes.first();
        for (var j = 0; j < attrs.length; j++) {
            var value = cleanText(node.attr(attrs[j]));
            if (value) return value;
        }
    }
    return "";
}

/*
 * Chỉ giữ cảnh báo với dấu hiệu trực tiếp, rõ ràng về người chưa thành niên.
 * Không dùng các từ chung/chưa đủ căn cứ như "sinh viên", "teen" hoặc "genz"
 * để tự động loại video khỏi danh sách.
 */
var AGE_UNCLEAR_RE = /(underage|schoolgirl|schoolboy|loli|shota|học\s*sinh|nữ\s*sinh|trẻ\s*em)/i;

function hasUnclearAge(doc) {
    if (!doc) return false;

    var title = textOf(doc, ["h1.entry-title", "h1", ".entry-title"]);
    if (AGE_UNCLEAR_RE.test(title)) return true;

    var tagLinks = doc.select("a[href*='/tag/'], .tags a, .post-tags a");
    for (var i = 0; i < tagLinks.size(); i++) {
        var label = cleanText(tagLinks.get(i).text());
        if (AGE_UNCLEAR_RE.test(label)) return true;
    }

    var categoryLinks = doc.select("a[href*='/category/'], a[href*='/the-loai/']");
    for (var j = 0; j < categoryLinks.size(); j++) {
        if (AGE_UNCLEAR_RE.test(cleanText(categoryLinks.get(j).text()))) return true;
    }
    return false;
}

function nextPage(doc) {
    var selectors = ["a[rel=next]", ".pagination a.next", ".nav-links a.next", "a.next"];
    for (var i = 0; i < selectors.length; i++) {
        var nodes = doc.select(selectors[i]);
        if (nodes && nodes.size() > 0) {
            var href = nodes.first().attr("href");
            if (href) return absUrl(href);
        }
    }
    return "";
}

function parseVideoItems(doc) {
    var result = [];
    var seen = {};
    var anchors = doc.select("a.clip-link[href], .entry-title a[href], h2 a[href], h3 a[href], article a[href]");

    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);
        var href = absUrl(a.attr("href"));
        if (!href || href.indexOf(BASE) !== 0 || /#|\/(tag|category|author|page)\//i.test(href)) continue;
        if (seen[href]) continue;

        var name = cleanText(a.attr("title") || a.text());
        var img = a.select("img");
        var cover = "";
        if (img && img.size() > 0) {
            var im = img.first();
            if (!name) name = cleanText(im.attr("alt") || im.attr("title"));
            cover = im.attr("data-src") || im.attr("data-lazy-src") ||
                    im.attr("data-original") || im.attr("src");
        }

        // Với anchor thumbnail .clip-link, tên thường nằm ở .entry-title cùng card.
        if (!name || name.length < 3) {
            var parent = a.parent();
            for (var p = 0; p < 4 && parent; p++) {
                var titleNode = parent.select(".entry-title, .post-title, h2, h3");
                if (titleNode && titleNode.size() > 0) {
                    name = cleanText(titleNode.first().text());
                    if (name) break;
                }
                parent = parent.parent();
            }
        }

        if (!name || name.length < 3 || AGE_UNCLEAR_RE.test(name)) continue;
        if (!cover) {
            var metaImage = doc.select("meta[property='og:image']");
            if (metaImage && metaImage.size() > 0) cover = metaImage.first().attr("content");
        }

        seen[href] = true;
        result.push({
            name: name,
            link: href,
            host: BASE,
            cover: cover ? absUrl(cover) : "",
            description: ""
        });
    }
    return result;
}

function pageUrlFromInput(value) {
    value = cleanText(value);
    if (!value) return BASE + "/";
    return absUrl(value);
}
