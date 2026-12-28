# The computer the docs pictures are taken on: its own home, host name and stub pi.
FROM node:24-trixie-slim
RUN apt-get update -qq \
  && apt-get install -y -qq --no-install-recommends ca-certificates git openssl python3 ripgrep >/dev/null \
  && rm -rf /var/lib/apt/lists/* \
  && usermod -l alex -d /home/alex -m node && groupmod -n alex node
COPY demo /demo
RUN ln -s /demo/pi /usr/local/bin/pi && chmod +x /demo/pi
USER alex
ENV HOME=/home/alex
WORKDIR /home/alex
CMD ["node", "/demo/start.mjs"]
