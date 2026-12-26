load("common.js");

function execute(url) {
    try {
        var target = pageUrlFromInput(url);
        var doc = fetchDoc(target);
        if (hasUnclearAge(doc)) {
            return Response.error("Đã ẩn nội dung có dấu hiệu trực tiếp liên quan người chưa thành niên.");
        }

        var name = textOf(doc, ["h1.entry-title", "h1", ".entry-title"]) || "Video";
        return Response.success([
            { name: "Phát video", url: target, host: BASE, description: name }
        ]);
    } catch (e) {
        return Response.error("VIET69 toc: " + e.message);
    }
}
