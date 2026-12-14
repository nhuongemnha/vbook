function execute() {
    return Response.success([
        { title: "Manhwa", input: "https://sayhentai.cx/manhwa", script: "homecontent.js" },
        { title: "Manga", input: "https://sayhentai.cx/manga", script: "homecontent.js" },
        { title: "Tất cả thể loại", input: "https://sayhentai.cx/the-loai", script: "homecontent.js" }
    ]);
}
