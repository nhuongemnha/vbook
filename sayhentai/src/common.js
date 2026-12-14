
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
// TEXT
// ============================================

function cleanText(value) {
    return String(value || "")
        .replace(/\s+/g, " ")
        .trim();
}


// ============================================
// SELECTOR HELPERS
// ============================================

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


// ============================================
// STORY URL
// ============================================

function isStoryUrl(url) {
    if (!url) return false;

    var u = absUrl(url);

    return /^https?:\/\/(www\.)?sayhentai\.cx\/[^/?#]+\.html(?:[?#].*)?$/i.test(u);
}


// ============================================
// CLEAN STORY NAME
// ============================================

function cleanStoryName(value) {
    value = cleanText(value);

    if (!value) return "";

    // Xóa phần mô tả phụ.
    value = value.replace(/\s*[—–]\s*xem truyện\s*$/i, "");
    value = value.replace(/\s*-\s*xem truyện\s*$/i, "");

    // Không nhận nhãn trạng thái làm tên truyện.
    if (/^(mới|new|hot|full|completed|chapter|đọc truyện|truyện mới)$/i.test(value)) {
        return "";
    }

    return value;
}


// ============================================
// STORY ITEMS
// ============================================

function storyItems(doc) {
    var result = [];
    var seen = {};

    if (!doc) return result;

    // Ưu tiên selector tiêu đề truyện.
    var anchors = doc.select(
        ".widget-title a[href], " +
        ".manga-title a[href], " +
        ".post-title a[href], " +
        "h3 a[href*='.html'], " +
        "h5 a[href*='.html']"
    );

    // Dự phòng nếu giao diện khác.
    if (!anchors || anchors.size() === 0) {
        anchors = doc.select("a[href]");
    }

    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);

        var rawHref = a.attr("href");

        if (!rawHref) continue;

        var href = absUrl(rawHref);

        if (!isStoryUrl(href)) continue;

        var key = "$" + href;

        if (seen[key]) continue;

        var name = "";

        // 1. Lấy tên từ title của thẻ a.
        name = cleanStoryName(a.attr("title"));

        // 2. Lấy tên từ nội dung thẻ a.
        if (!name) {
            name = cleanStoryName(a.text());
        }

        var cover = "";

        // 3. Lấy ảnh bìa.
        var imgs = a.select("img");

        if (imgs && imgs.size() > 0) {
            var im = imgs.first();

            cover =
                im.attr("data-src") ||
                im.attr("data-original") ||
                im.attr("data-lazy-src") ||
                im.attr("data-lazy") ||
                im.attr("src");

            // 4. Lấy tên từ alt ảnh.
            if (!name) {
                name = cleanStoryName(im.attr("alt"));
            }

            // 5. Dự phòng title ảnh.
            if (!name) {
                name = cleanStoryName(im.attr("title"));
            }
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
    if (!doc) return "";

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
// END COMMON.JS
// ============================================
