#!/usr/bin/env python3
# Draws the Mandelbrot set in the terminal, one row per core at a time
import time
from multiprocessing import Pool
W, H, N = 100, 54, 120
def row(y):
    o = []
    for x in range(W):
        c = complex(-2.2 + 3.1*x/W, -1.2 + 2.4*y/H); z = 0j; n = 0
        while n < N and abs(z) < 2: z = z*z + c; n += 1
        t = n / N
        o.append((8, 10, 24) if n == N else (int(255*min(1, t*6)), int(200*min(1, t*2.2)), int(90 + 160*(1-t))))
    return o
if __name__ == "__main__":
    t = time.time()
    with Pool(4) as p:
        top = None
        for r in p.imap(row, range(H)):
            if top is None: top = r; continue
            print("".join(f"\x1b[38;2;{a[0]};{a[1]};{a[2]}m\x1b[48;2;{b[0]};{b[1]};{b[2]}m\u2580" for a, b in zip(top, r)) + "\x1b[0m", flush=True); top = None
    print(f"{W*H} points, four cores, {time.time()-t:.1f} seconds")
