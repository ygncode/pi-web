FROM docker.io/library/node:22-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends systemd systemd-sysv dbus dbus-user-session jq procps \
 && npm install -g --ignore-scripts @earendil-works/pi-coding-agent \
 && useradd -m -s /bin/bash me && mkdir -p /var/lib/systemd/linger && touch /var/lib/systemd/linger/me
CMD ["/sbin/init"]
