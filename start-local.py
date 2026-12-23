"""yufeng 本地 + 局域网静态服务：python start-local.py [port]"""
import http.server
import socketserver
import socket
import sys
import os

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 6600
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        # 禁缓存，改完 HTML 刷新即生效
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "<局域网IP>"
    finally:
        s.close()


if __name__ == "__main__":
    ip = lan_ip()
    print(f"本机调试(含云端榜): http://localhost:{PORT}/2048/index.html")
    print(f"本机首页:           http://localhost:{PORT}/")
    print(f"局域网测布局/触屏:  http://{ip}:{PORT}/2048/index.html")
    print("提示：双击 file:// 打开或局域网 http://IP 访问时，Appwrite 会拒绝 Origin；")
    print("      要验证 2048 云端排行榜，请用上面的 localhost 地址。按 Ctrl+C 停止。\n", flush=True)
    with Server(("0.0.0.0", PORT), Handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
