function execute() {
    // Không đưa các danh mục/nhãn có độ tuổi không rõ ràng vào danh sách.
    return Response.success([
        { title: "Phim sex Việt mới", input: "https://viet69.be/sex-viet/", script: "homecontent.js" },
        { title: "Video thành viên", input: "https://viet69.be/bai-viet/", script: "homecontent.js" },
        { title: "Check hàng", input: "https://viet69.be/check-hang/", script: "homecontent.js" },
        { title: "Camera", input: "https://viet69.be/camera/", script: "homecontent.js" },
        { title: "BDSM", input: "https://viet69.be/bdsm/", script: "homecontent.js" },
        { title: "Máy bay bà già", input: "https://viet69.be/may-bay-ba-gia/", script: "homecontent.js" },
        { title: "Thủ dâm", input: "https://viet69.be/thu-dam/", script: "homecontent.js" }
    ]);
}
