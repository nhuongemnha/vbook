// ============================================
// STORY ITEMS
// ============================================

function storyItems(doc) {
    var result = [];
    var seen = {};

    if (!doc) return result;

    // Ưu tiên lấy link chứa tên truyện.
    var anchors = doc.select(
        ".page-item-detail .item-thumb > a[href], " +
        ".page-item-detail .post-title a[href], " +
        ".widget-title a[href], " +
        ".manga-title a[href], " +
        ".post-title a[href], " +
        "h3 a[href*='.html'], " +
        "h5 a[href*='.html']"
    );

    // Dự phòng nếu giao diện thay đổi.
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

        // 1. Lấy tên từ tiêu đề hiển thị riêng của truyện.
        var titleNode = a.select(".post-title, h3, h5");

        if (titleNode && titleNode.size() > 0) {
            name = cleanStoryName(titleNode.first().text());
        }

        // 2. Lấy từ thuộc tính title của thẻ a.
        if (!name) {
            name = cleanStoryName(a.attr("title"));
        }

        // 3. Lấy từ alt ảnh.
        var imgs = a.select("img");
        var im = null;

        if (imgs && imgs.size() > 0) {
            im = imgs.first();

            if (!name) {
                name = cleanStoryName(im.attr("alt"));
            }

            if (!name) {
                name = cleanStoryName(im.attr("title"));
            }
        }

        // 4. Nếu link chỉ chứa ảnh và badge, tìm tên ở card cha.
        if (!name) {
            var parent = a.parent();

            for (var p = 0; p < 4 && parent; p++) {
                var titleLinks = parent.select(
                    ".post-title a, h3 a, h5 a"
                );

                if (titleLinks && titleLinks.size() > 0) {
                    for (var t = 0; t < titleLinks.size(); t++) {
                        var candidate = titleLinks.get(t);

                        if (absUrl(candidate.attr("href")) === href) {
                            name = cleanStoryName(candidate.text());

                            if (!name) {
                                name = cleanStoryName(
                                    candidate.attr("title")
                                );
                            }

                            break;
                        }
                    }
                }

                if (name) break;
                parent = parent.parent();
            }
        }

        // 5. Cuối cùng mới đọc text của link,
        // nhưng loại bỏ badge trạng thái trước.
        if (!name) {
            var clone = a.clone();

            clone.select(
                ".manga-title-badges, .new, .hot, .badge, " +
                ".label, .status, .chapter"
            ).remove();

            name = cleanStoryName(clone.text());
        }

        if (!name || name.length < 2) continue;

        // Lấy ảnh bìa.
        var cover = "";

        if (im) {
            cover =
                im.attr("data-src") ||
                im.attr("data-original") ||
                im.attr("data-lazy-src") ||
                im.attr("data-lazy") ||
                im.attr("src");
        }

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