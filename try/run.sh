#!/usr/bin/env bash
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(uname -s)" == Darwin ]] || { echo "only on a macOS runner of GitHub"; exit 2; }
T=/tmp/kbw-trial; cd "$(dirname "$0")"; echo "macOS $(sw_vers -productVersion) $(uname -m)"
[[ ! -e ~/.pi && -z "$(launchctl list | grep -i -E 'pi-web|piremote' || true)" ]] || { echo "pi-web is here already"; exit 2; }
openssl req -x509 -newkey rsa:2048 -nodes -days 3 -keyout $T/ca.key -out $T/ca.crt -subj "/CN=pi-web trial" -config <(printf '[req]\ndistinguished_name=d\nx509_extensions=e\n[d]\n[e]\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\n') 2>/dev/null
openssl req -newkey rsa:2048 -nodes -keyout $T/leaf.key -out $T/leaf.csr -subj "/CN=registry.npmjs.org" 2>/dev/null
openssl x509 -req -in $T/leaf.csr -CA $T/ca.crt -CAkey $T/ca.key -CAcreateserial -days 3 -out $T/leaf.crt -extfile <(printf 'subjectAltName=DNS:registry.npmjs.org,DNS:github.com,DNS:api.github.com\nextendedKeyUsage=serverAuth\nbasicConstraints=CA:FALSE\n') 2>/dev/null
sudo security authorizationdb write com.apple.trust-settings.admin allow >/dev/null 2>&1 || true
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain $T/ca.crt
echo 0.0.1-beta.63 > $T/latest; cat /etc/ssl/cert.pem $T/ca.crt > $T/all.pem
sudo "$(command -v node)" "$PWD/registry.mjs" > $T/registry.out 2>&1 &
echo '127.0.0.1 registry.npmjs.org github.com api.github.com' | sudo tee -a /etc/hosts >/dev/null; sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder || true
trap 'sudo sed -i "" "/registry.npmjs.org/d" /etc/hosts' EXIT
sleep 2; curl -fsS --cacert $T/ca.crt https://registry.npmjs.org/@ygncode%2fpi-web | head -c 60; echo
status=0; node trial.mjs || status=$?; echo "--- registry"; sort $T/registry.log | uniq -c | sort -rn | grep -v deps | head -20; exit $status
