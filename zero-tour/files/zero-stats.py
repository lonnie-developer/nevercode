#!/usr/bin/env python3
# Writes live numbers once a second for the dashboard. No names, addresses or network details.
import json, os, time
def cpu():
    out = []
    for l in open("/proc/stat"):
        if l.startswith("cpu") and l[3].isdigit():
            v = list(map(int, l.split()[1:9])); out.append((sum(v), v[3] + v[4]))
    return out
hist, prev = [], cpu()
while True:
    time.sleep(1)
    now = cpu()
    cores = [round(100 * (1 - (b[1]-a[1]) / max(1, b[0]-a[0])), 1) for a, b in zip(prev, now)]
    prev = now
    m = {k: int(v.split()[0]) for k, v in (l.split(":") for l in open("/proc/meminfo"))}
    temp = int(open("/sys/class/thermal/thermal_zone0/temp").read()) / 1000
    mhz = int(open("/sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq").read()) // 1000
    s = os.statvfs("/")
    hist = (hist + [[round(sum(cores)/len(cores), 1), round(temp, 1)]])[-120:]
    d = dict(cores=cores, temp=round(temp, 1), mhz=mhz, mem_used=(m["MemTotal"]-m["MemAvailable"])//1024,
             mem_total=m["MemTotal"]//1024, disk=round(100*(1-s.f_bavail/s.f_blocks)),
             up=int(float(open("/proc/uptime").read().split()[0])), hist=hist)
    with open("/run/zero/stats.tmp", "w") as f: json.dump(d, f)
    os.replace("/run/zero/stats.tmp", "/run/zero/stats.json")
