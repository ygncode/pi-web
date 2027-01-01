.PHONY: build setup frontend-setup go-setup root-setup frontend-build frontend-test frontend-knip frontend-lint frontend-format-check extension-test pi-web-ctl-test sync-locales-test go-test install-test release-test vet test check check-web check-rest clean dev docs docs-check docs-dev release-patch release-minor release-major release-beta e2e e2e-setup dev-install dev-uninstall dev-status

BINARY ?= pi-web
WEB_DIR := web
E2E_DIR := e2e
NODE_MODULES := $(WEB_DIR)/node_modules
ROOT_NODE_MODULES := node_modules

VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo dev)

build: setup frontend-build
	go build -ldflags="-s -w -X main.version=$(VERSION)" -o $(BINARY) ./cmd/pi-web

setup: frontend-setup go-setup

frontend-setup:
	@if [ ! -d "$(NODE_MODULES)" ] || [ "$(WEB_DIR)/package-lock.json" -nt "$(NODE_MODULES)" ]; then \
		echo "Installing frontend dependencies..."; \
		cd $(WEB_DIR) && npm install; \
	else \
		echo "Frontend dependencies already installed."; \
	fi

go-setup:
	go mod download

root-setup:
	@if [ ! -d "$(ROOT_NODE_MODULES)" ] || [ "package-lock.json" -nt "$(ROOT_NODE_MODULES)" ]; then \
		echo "Installing root dependencies..."; \
		npm install --ignore-scripts; \
	else \
		echo "Root dependencies already installed."; \
	fi

frontend-build: frontend-setup
	cd $(WEB_DIR) && npm run build

frontend-test: frontend-setup
	cd $(WEB_DIR) && npm run test

frontend-knip: frontend-setup
	cd $(WEB_DIR) && npm run knip

frontend-lint: frontend-setup
	cd $(WEB_DIR) && npm run lint

frontend-format-check: frontend-setup
	cd $(WEB_DIR) && npm run format:check

extension-test: root-setup
	npm run test:extensions

pi-web-ctl-test:
	PYTHONDONTWRITEBYTECODE=1 python3 .pi/skills/pi-web/scripts/test_pi_web.py

sync-locales-test:
	PYTHONDONTWRITEBYTECODE=1 python3 -m unittest scripts/test_sync_locales.py scripts/test_build_userdocs.py scripts/test_build_site.py

go-test: go-setup
	go test ./...

release-test:
	node --test tests/release/*.test.mjs

install-test:
	bash tests/install/inplace_test.sh
	bash tests/install/checksum_test.sh
	bash tests/install/path_test.sh
	bash tests/install/npm_fallback_test.sh
	bash tests/install/other_pi_web_test.sh
	bash tests/install/write_checksums_test.sh
	bash tests/install/dev_install_test.sh
	bash tests/install/uninstall_test.sh

vet: go-setup
	go vet ./...

test: frontend-test extension-test pi-web-ctl-test sync-locales-test go-test install-test release-test

# CI runs the two halves beside each other. A new check belongs in one of them.
check: check-web check-rest

check-web: frontend-lint frontend-format-check frontend-knip frontend-test extension-test

check-rest: pi-web-ctl-test sync-locales-test frontend-build go-test install-test release-test vet

dev: frontend-setup go-setup
	@echo "Starting secondary dev instance at http://127.0.0.1:31416 (frontend watcher + Go hot-reloader)..."
	@rm -f $(WEB_DIR)/dist/.vite/manifest.json; \
	cd $(WEB_DIR) && npm run dev & \
	VITE_PID=$$!; \
	trap "kill $$VITE_PID 2>/dev/null; exit" INT TERM EXIT; \
	until [ -f $(WEB_DIR)/dist/.vite/manifest.json ]; do \
		kill -0 $$VITE_PID 2>/dev/null || exit 1; \
		sleep 0.1; \
	done; \
	PI_WEB_DEV=1 air

version:
	@echo $(VERSION)

# Dev channel: run this checkout's build as your main pi-web (same service,
# port, token and Tailscale URL). See README "Run your own build".
dev-install: build
	bash scripts/dev-install.sh install

dev-uninstall:
	bash scripts/dev-install.sh uninstall

dev-status:
	bash scripts/dev-install.sh status

# End-to-end browser tests (Playwright). Kept out of `test`/`check` because they
# need browser binaries and the built server. See docs/dev/e2e-testing.md.
e2e-setup:
	cd $(E2E_DIR) && npm ci && npx playwright install --with-deps chromium firefox webkit

e2e: build
	cd $(E2E_DIR) && npx playwright test

clean:
	rm -f $(BINARY)
	rm -rf $(WEB_DIR)/dist

# Docs site (VitePress). Assemble the generated srcDir from user-docs + authored
# pages, then build/preview. Not part of `make check` — never gates the app.
docs:
	python3 scripts/build_site.py
	cd website && npm install && npm run build

# Looks at every page of the built site in a browser. Needs `make e2e-setup` once.
docs-check: docs
	node scripts/check-docs-layout.mjs

docs-dev:
	python3 scripts/build_site.py
	cd website && npm install && npm run dev

# Release helpers — bump package.json, commit, tag, and push.
# Uses npm version which auto-creates a vX.Y.Z git tag.
release-patch:
	npm version patch
	git push --follow-tags

release-minor:
	npm version minor
	git push --follow-tags

release-major:
	npm version major
	git push --follow-tags

release-beta:
	npm version prerelease --preid=beta
	git push --follow-tags
