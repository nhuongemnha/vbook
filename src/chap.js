load("common.js");

function execute(url) {
    try {
        var target = absUrl(url);
        var doc = getDoc(target);
        var nodes = doc.select("img[src], img[data-src], img[data-original], img[data-lazy-src]");
        var images = [];
        var seen = {};

        for (var i = 0; i < nodes.size(); i++) {
            var img = nodes.get(i);
            var src = img.attr("data-src") || img.attr("data-original") ||
                      img.attr("data-lazy-src") || img.attr("src");
            if (!src) continue;
            src = absUrl(src);
            if (!/^https?:\/\//i.test(src)) continue;

            // Chapter images observed on SayHentai are served from a dedicated CDN.
            // Filter obvious UI assets, avatars, logos and banners.
            var lower = src.toLowerCase();
            if (/logo|avatar|banner|icon|emoji|adsystem|googlesyndication/.test(lower)) continue;
            if (!(/\.(jpe?g|png|webp|gif)(\?|$)/i.test(lower) ||
                  /cdn\.pubtranxzyzz\.store|sayhentai\.cx/i.test(lower))) continue;
            if (seen[src]) continue;
            seen[src] = true;
            images.push(src);
        }

        if (images.length === 0) {
            Console.log("SayHentai chap: không tìm thấy ảnh tại " + target);
            return Response.error("Không tìm thấy ảnh chương. Có thể ảnh được tải động hoặc selector đã thay đổi.");
        }
        return Response.success(images);
    } catch (e) {
        return Response.error("SayHentai chap: " + e.message);
    }
}
