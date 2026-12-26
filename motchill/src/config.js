const BASE_URL = "https://motchill.win";

function absUrl(url) {
    if (!url) return BASE_URL;
    url = decodeHtml(String(url).trim());
    if (/^https?:\/\//i.test(url)) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    return BASE_URL + (url.charAt(0) === "/" ? "" : "/") + url;
}

function decodeHtml(value) {
    return String(value || "")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&#x27;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&nbsp;/gi, " ");
}

function stripHtml(value) {
    return decodeHtml(String(value || "")
        .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
        .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/<!--([\s\S]*?)-->/g, " ")
        .replace(/\s+/g, " ")).trim();
}

function attr(tag, name) {
    var re = new RegExp("\\b" + name + "\\s*=\\s*([\\\"'])([\\s\\S]*?)\\1", "i");
    var m = String(tag || "").match(re);
    return m ? decodeHtml(m[2]) : "";
}

function getMeta(html, key) {
    var tags = String(html || "").match(/<meta\b[^>]*>/gi) || [];
    for (var i = 0; i < tags.length; i++) {
        var tag = tags[i];
        if (attr(tag, "property") === key || attr(tag, "name") === key) {
            return attr(tag, "content");
        }
    }
    return "";
}

function imageFromTag(tag) {
    var image = attr(tag, "src");
    if (image) return image;
    var srcset = attr(tag, "srcset");
    if (srcset) return srcset.split(",")[0].trim().split(/\s+/)[0];
    return attr(tag, "data-src") || attr(tag, "data-original");
}

function getImageByAlt(html, expected) {
    var tags = String(html || "").match(/<img\b[^>]*>/gi) || [];
    var wanted = String(expected || "").toLowerCase().replace(/\s*\(\d{4}\)\s*$/, "").trim();
    var fallback = "";
    for (var i = 0; i < tags.length; i++) {
        var tag = tags[i];
        var altText = attr(tag, "alt").toLowerCase();
        var image = imageFromTag(tag);
        if (!image || /logo|icon|medal|banner|avatar/i.test(altText)) continue;
        if (!fallback) fallback = image;
        if (wanted && altText && (altText === wanted || altText.indexOf(wanted) >= 0 || wanted.indexOf(altText) >= 0)) return absUrl(image);
    }
    return fallback ? absUrl(fallback) : "";
}

function getSlug(url) {
    var m = String(url || "").match(/\/(?:phim|xem-phim)\/([^/?#]+)/i);
    return m ? m[1] : "";
}

function parseMovieCards(html) {
    var out = [], seen = {};
    var re = /<a\b([^>]*\bhref\s*=\s*["'](?:https?:\/\/[^/"']+)?(\/phim\/[^"'?#]+)["'][^>]*)>([\s\S]*?)<\/a>/gi;
    var m;
    while ((m = re.exec(String(html || ""))) !== null) {
        var href = m[2];
        if (!href || seen[href]) continue;
        var body = m[3] || "";
        var imgTag = (body.match(/<img\b[^>]*>/i) || [""])[0];
        if (!imgTag) continue;
        var image = imageFromTag(imgTag);
        var title = attr(imgTag, "alt") || attr(m[1], "title") || stripHtml(body);
        title = stripHtml(title);
        if (!title || title.length > 180) continue;
        var tag = body.match(/(?:Tập\s*\d+(?:\s*\/\s*\d+)?[^<]*|Full\s*\([^<]*|Hoàn tất[^<]*|Vietsub|Thuyết minh)/i);
        out.push({
            name: title,
            link: absUrl(href),
            cover: image ? absUrl(image) : "",
            description: tag ? stripHtml(tag[0]) : "",
            host: BASE_URL
        });
        seen[href] = true;
    }
    return out;
}

function getDetailField(html, label) {
    var re = /<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi;
    var m;
    while ((m = re.exec(String(html || ""))) !== null) {
        if (stripHtml(m[1]).toLowerCase() === String(label).toLowerCase()) return stripHtml(m[2]);
    }
    return "";
}

function getTotalEpisodes(html) {
    var field = getDetailField(html, "Số tập");
    var m = field.match(/\d+/);
    if (m) return parseInt(m[0], 10);
    var status = String(html || "").match(/Tập\s*(\d+)\s*\/\s*(\d+)/i);
    return status ? parseInt(status[2], 10) : 0;
}

function parseEpisodes(html) {
    var source = String(html || "");
    var out = [], seen = {};
    var slug = getSlug(source);
    // First: ordinary links, when the site renders episode anchors in HTML.
    var re = /<a\b([^>]*\bhref\s*=\s*["']([^"']*\/xem-phim\/[^"']+)["'][^>]*)>([\s\S]*?)<\/a>/gi;
    var m;
    while ((m = re.exec(source)) !== null) {
        var href = decodeHtml(m[2]);
        var ep = href.match(/[?&]tap=(\d+)/i);
        if (!ep) continue;
        var number = parseInt(ep[1], 10);
        if (!number || seen[number]) continue;
        out.push({
            name: stripHtml(m[3]) || ("Tập " + (number < 10 ? "0" : "") + number),
            url: absUrl(href),
            host: BASE_URL,
            _number: number
        });
        seen[number] = true;
    }

    // Next.js Flight serializes episodes as objects such as:
    // {"slug":"tap-1","link":"https://a.motchill.win/embed/...","label":"Tập 01"}
    // Decode escaped JSON text before scanning it.
    var flight = decodeHtml(source)
        .replace(/\\\//g, "/")
        .replace(/\\u0026/gi, "&")
        .replace(/\\u003a/gi, ":")
        .replace(/\\u002f/gi, "/")
        .replace(/\\"/g, '"');
    var episodeRe = /["']slug["']\s*:\s*["']tap-(\d+)["']([\s\S]{0,1800})/gi;
    while ((m = episodeRe.exec(flight)) !== null) {
        var number = parseInt(m[1], 10);
        if (!number || seen[number]) continue;
        // Use the site's watch-page URL as the VBook episode URL.
        // chap.js then resolves the signed embed URL for the selected episode.
        var labelMatch = m[2].match(/["']label["']\s*:\s*["']([^"']+)["']/i);
        var label = labelMatch ? stripHtml(labelMatch[1]) : ("Tập " + (number < 10 ? "0" : "") + number);
        if (slug) {
            out.push({
                name: label,
                url: BASE_URL + "/xem-phim/" + slug + "?tap=" + number,
                host: BASE_URL,
                _number: number
            });
            seen[number] = true;
        }
    }

    out.sort(function(a, b) { return a._number - b._number; });
    for (var i = 0; i < out.length; i++) delete out[i]._number;
    return out;
}
