function execute(url) {
  var res = fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
  if (!res || !res.ok) return Response.error("Không tải được trang truyện. HTTP " + (res ? res.status : "unknown") + ".");
  var doc = res.html();
  var title = doc.select("h1.entry-title, h1").first();
  var img = doc.select(".thumb img, .summary_image img, .bigcover img, .entry-content img").first();
  var desc = doc.select(".entry-content, .description, .summary__content, .desc").first();
  var author = doc.select(".author, .imptdt:contains(Tác giả), .fmed:contains(Tác giả)").first();
  var status = doc.select(".status, .imptdt:contains(Trạng thái)").first();
  var cover = img ? (img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src")) : "";
  return Response.success({
    name: title ? title.text().trim() : doc.title(),
    cover: cover,
    host: "https://sayhentai.cx",
    author: author ? author.text().trim() : "",
    description: desc ? desc.text().trim() : "",
    detail: status ? status.text().trim() : "",
    ongoing: true
  });
}
