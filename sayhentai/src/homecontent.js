load("common.js");

function execute(url, page) {
    try {
        var target = page ? absUrl(page) : absUrl(url || BASE + "/");
        var doc = getDoc(target);
        var items = storyItems(doc);
        if (items.length === 0) {
            Console.log("SayHentai: không tìm thấy card truyện tại " + target);
            return Response.error("Không tìm thấy truyện. Website có thể đã đổi cấu trúc HTML.");
        }
        return Response.success(items, nextPageUrl(doc));
    } catch (e) {
        return Response.error("SayHentai home: " + e.message);
    }
}
