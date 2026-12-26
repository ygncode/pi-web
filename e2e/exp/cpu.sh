#!/bin/bash
# time user nice system idle iowait irq softirq steal memAvailKB load1, every 2 s
while :; do echo "$(date +%s) $(head -1 /proc/stat | cut -d' ' -f3-10) $(awk '/MemAvailable/{print $2}' /proc/meminfo) $(cut -d' ' -f1 /proc/loadavg)"; sleep 2; done
