load("common.js");

function execute(url) {
    try {
        var target = pageUrlFromInput(url);
        var doc = fetchDoc(target);
        if (hasUnclearAge(doc)) {
            return Response.error("Đã bỏ qua video vì tag có dấu hiệu độ tuổi không rõ ràng.");
        }

        var name = textOf(doc, ["h1.entry-title", "h1", ".entry-title"]) || "Video";
        return Response.success([
            { name: "Phát video", url: target, host: BASE, description: name }
        ]);
    } catch (e) {
        return Response.error("VIET69 toc: " + e.message);
    }
}
