function execute() {
    return Response.success([
        { title: "Manhwa", input: "https://sayhentai.cx/genre/manhwa", script: "homecontent.js" },
        { title: "Manga", input: "https://sayhentai.cx/genre/manga", script: "homecontent.js" },
        { title: "Tất cả thể loại", input: "https://sayhentai.cx/genre", script: "homecontent.js" },
        { title: "Truyện full", input: "https://sayhentai.cx/completed", script: "homecontent.js" }

    ]);
}
