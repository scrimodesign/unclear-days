const fs = require("fs");
const http = require("http");
const path = require("path");

const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 3000);
const types = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".md": "text/markdown",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".yml": "text/yaml",
};

function getFilePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);

  if (cleanPath === "/" || cleanPath === "") {
    return path.join(root, "index.html");
  }

  if (cleanPath === "/admin" || cleanPath.startsWith("/admin/")) {
    const adminPath = cleanPath === "/admin" ? "/admin/index.html" : cleanPath;
    return path.join(root, adminPath);
  }

  return path.join(root, cleanPath);
}

http.createServer((request, response) => {
  const filePath = getFilePath(request.url);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": types[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(data);
  });
}).listen(port, () => {
  console.log(`unclear days running at http://localhost:${port}`);
});
