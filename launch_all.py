#!/usr/bin/env python3
"""Run the hub and five sites in one terminal; Ctrl+C shuts them all down."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import time
root=Path(__file__).resolve().parent
paths=[root]+sorted(p for p in root.iterdir() if p.is_dir() and (p/'index.html').is_file())
servers=[]
try:
    for port,path in enumerate(paths,8000):
        server=ThreadingHTTPServer(('127.0.0.1',port),partial(SimpleHTTPRequestHandler,directory=str(path)))
        servers.append(server)
    for server,path in zip(servers,paths):
        Thread(target=server.serve_forever,daemon=True).start()
        print(f'http://localhost:{server.server_port}/  {path.name}',flush=True)
    print('Press Ctrl+C to stop all servers.',flush=True)
    while True: time.sleep(1)
except KeyboardInterrupt: pass
except OSError as e: print(f'Could not start: {e}. Free the occupied port and retry.')
finally:
    for server in servers:
        # shutdown only when serving, not after partial startup failure
        if len(servers)==len(paths): server.shutdown()
        server.server_close()
