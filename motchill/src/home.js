load('config.js');
function execute() {
    return Response.success([
        { title: "Trang chủ - Phim đề cử", input: BASE_URL + "/", script: "gen.js" },
        { title: "Mới cập nhật", input: BASE_URL + "/danh-sach/moi-cap-nhat", script: "gen.js" },
        { title: "Phim bộ", input: BASE_URL + "/phim-bo", script: "gen.js" },
        { title: "Phim lẻ", input: BASE_URL + "/phim-le", script: "gen.js" },
        { title: "Phim chiếu rạp", input: BASE_URL + "/phim-chieu-rap", script: "gen.js" },
        { title: "Anime", input: BASE_URL + "/the-loai/hoat-hinh", script: "gen.js" },
        { title: "Phim Vietsub", input: BASE_URL + "/danh-sach/vietsub", script: "gen.js" },
        { title: "Phim thuyết minh", input: BASE_URL + "/danh-sach/thuyet-minh", script: "gen.js" }
    ]);
}
