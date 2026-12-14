function execute(url) {
  var res = fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36", "Referer": "https://sayhentai.cx/" } });
  if (!res || !res.ok) return Response.error("Không tải được nội dung chương. HTTP " + (res ? res.status : "unknown") + ".");
  var doc = res.html();
  var images = doc.select("#readerarea img, .reading-content img, .chapter-content img, .entry-content img, img.wp-manga-chapter-img");
  var out = [], seen = {};
  for (var i = 0; i < images.size(); i++) {
    var img = images.get(i);
    var src = img.attr("data-src") || img.attr("data-lazy-src") || img.attr("data-original") || img.attr("src");
    if (!src || src.indexOf("data:image") === 0 || seen[src]) continue;
    if (src.indexOf("//") === 0) src = "https:" + src;
    if (src.indexOf("http") !== 0) continue;
    seen[src] = true;
    out.push(src);
  }
  if (out.length === 0) return Response.error("Không tìm thấy ảnh chương. Cần cập nhật selector theo HTML thực tế của trang.");
  return Response.success(out.join("\n"));
}
