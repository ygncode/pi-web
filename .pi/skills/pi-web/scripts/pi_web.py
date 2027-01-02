#!/usr/bin/env python3
"""pi-web-ctl: call the local pi-web HTTP API from the pi-web skill.

Covers sessions, chat, the chat queue, projects, the archive, schedules, notes,
settings, annotations, review comments, btw side chats, models and the server
itself; `api` reaches any endpoint without a dedicated command.

Talks to 127.0.0.1 using the port in pi-web-state.json. Auth uses X-Pi-Token
(never a ?token= query — that 302s and skips the API handler).

--machine sends a command to another machine through this pi-web's
/m/<id>/ proxy, so only this pi-web's own token is ever used.
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import http.client
import json
import mimetypes
import ntpath
import os
import posixpath
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
import uuid
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

DEFAULT_PORT = "31415"

TZ_ALIASES = {
    "sg": "Asia/Singapore",
    "sgt": "Asia/Singapore",
    "singapore": "Asia/Singapore",
    "jst": "Asia/Tokyo",
    "tokyo": "Asia/Tokyo",
    "jp": "Asia/Tokyo",
    "utc": "UTC",
    "gmt": "UTC",
    "pt": "America/Los_Angeles",
    "pst": "America/Los_Angeles",
    "pdt": "America/Los_Angeles",
    "et": "America/New_York",
    "est": "America/New_York",
    "edt": "America/New_York",
    "ct": "America/Chicago",
    "cst": "America/Chicago",
    "cdt": "America/Chicago",
    "london": "Europe/London",
    "uk": "Europe/London",
    "bst": "Europe/London",
}

WEEKDAYS = {
    "sun": 0,
    "sunday": 0,
    "mon": 1,
    "monday": 1,
    "tue": 2,
    "tues": 2,
    "tuesday": 2,
    "wed": 3,
    "wednesday": 3,
    "thu": 4,
    "thur": 4,
    "thurs": 4,
    "thursday": 4,
    "fri": 5,
    "friday": 5,
    "sat": 6,
    "saturday": 6,
}


SETTING_ALIASES = {
    "theme": "pi-web-theme",
    "language": "pi-web:v1:locale",
    "locale": "pi-web:v1:locale",
    "font-ui": "pi-web:v1:font-ui",
    "font-content": "pi-web:v1:font-content",
    "font-code": "pi-web:v1:font-code",
    "font-ui-size": "pi-web:v1:font-ui-size",
    "font-content-size": "pi-web:v1:font-content-size",
    "spinner": "pi-sessions:spinner-style",
    "notify-on-done": "pi-share:v1:notify-on-done",
    "done-sound": "pi-share:v1:done-sound",
    "layout": "pi-sessions:view-layout",
    "home-view": "pi-web:v1:home-view",
    "show-btw": "pi-web:v1:show-btw-in-index",
    "cat": "pi-web:v1:cat:enabled",
    "cat-focus": "pi-web:v1:cat:focus-min",
    "cat-break": "pi-web:v1:cat:break-min",
    "bedtime": "pi-web:v1:cat:bedtime",
    "wakeup": "pi-web:v1:cat:wakeup",
    "sleep-min": "pi-web:v1:cat:sleep-min",
    "auto-title": "pi-web:v1:auto-title:enabled",
    "auto-title-mode": "pi-web:v1:auto-title:mode",
    "auto-title-model": "pi-web:v1:auto-title:model",
    "explain-model": "pi-web:v1:diff:explain-model",
    "artifacts": "pi-web:v1:artifacts:enabled",
    "artifacts-include": "pi-web:v1:artifacts:include",
    "activity": "pi-web:v1:toggle:activity",
    "thinking": "pi-web:v1:toggle:thinking",
    "tools": "pi-web:v1:toggle:tools",
    "tool-outputs": "pi-web:v1:toggle:tool-outputs",
    "terminal-live": "pi-web:v1:terminal-live:enabled",
    "system-usage": "pi-web:v1:system-usage:enabled",
    "terminal": "pi-web:v1:terminal:enabled",
    "files-edit": "pi-web:v1:files:edit",
    "touch-focus": "pi-web:v1:touch-focus:enabled",
    "greetings": "pi-web:v1:greetings:enabled",
}

SETTING_KEYS = set(SETTING_ALIASES.values())
BOOL_SETTING_KEYS = {
    "pi-share:v1:notify-on-done",
    "pi-web:v1:show-btw-in-index",
    "pi-web:v1:cat:enabled",
    "pi-web:v1:auto-title:enabled",
    "pi-web:v1:artifacts:enabled",
    "pi-web:v1:toggle:activity",
    "pi-web:v1:toggle:thinking",
    "pi-web:v1:toggle:tools",
    "pi-web:v1:toggle:tool-outputs",
    "pi-web:v1:terminal-live:enabled",
    "pi-web:v1:system-usage:enabled",
    "pi-web:v1:terminal:enabled",
    "pi-web:v1:files:edit",
    "pi-web:v1:touch-focus:enabled",
    "pi-web:v1:greetings:enabled",
}


# MACHINE_SETTING_KEYS in web/src/shared/settings-store.js: the settings a
# machine's own server acts on. The rest belong to the pi-web in the browser.
MACHINE_SETTING_KEYS = {
    "pi-web:v1:auto-title:enabled",
    "pi-web:v1:auto-title:mode",
    "pi-web:v1:auto-title:model",
    "pi-web:v1:terminal-live:enabled",
    "pi-web:v1:files:edit",
    "pi-web:v1:show-btw-in-index",
    SETTING_ALIASES["explain-model"],
}

# For each machine; they are asked at the same time.
USAGE_TIMEOUT_SECONDS = 5

UNUSABLE_MACHINE_STATUS = {
    "offline": "is offline, not on Tailscale, or its pi-web is not running",
    "unauthorized": "rejected its saved token; enter the new one in pi-web's settings",
    "outdated": "runs a pi-web version this one cannot work with; update pi-web there",
}


class CtlError(Exception):
    """User-facing CLI error; main() prints the message and exits 1."""

    http_status = None
    code = None  # the website's word for what went wrong with another computer


def agent_dir(env=None, homedir=None):
    env = os.environ if env is None else env
    if env.get("PI_CODING_AGENT_DIR"):
        return Path(env["PI_CODING_AGENT_DIR"]).expanduser()
    home = Path.home() if homedir is None else Path(homedir)
    return home / ".pi" / "agent"


def state_path(env=None, homedir=None):
    return agent_dir(env=env, homedir=homedir) / "pi-web" / "pi-web-state.json"


def read_state(env=None, homedir=None):
    path = state_path(env=env, homedir=homedir)
    try:
        return json.loads(path.read_text())
    except FileNotFoundError:
        return None
    except (OSError, json.JSONDecodeError) as err:
        raise CtlError(f"could not read {path}: {err}") from err


def discover_base_url(env=None, homedir=None, state=None):
    """Always loopback. State host is ignored so we never send the token off-box."""
    if state is None:
        state = read_state(env=env, homedir=homedir)
    port = DEFAULT_PORT
    if isinstance(state, dict) and str(state.get("port") or "").strip():
        port = str(state["port"]).strip()
    return f"http://127.0.0.1:{port}"


def read_token(env=None, homedir=None):
    env = os.environ if env is None else env
    from_env = (env.get("PI_WEB_TOKEN") or "").strip()
    if from_env:
        return from_env
    home = Path.home() if homedir is None else Path(homedir)
    path = home / ".config" / "pi-web" / "env"
    try:
        raw = path.read_text()
    except OSError:
        return None
    for line in raw.splitlines():
        if line.startswith("PI_WEB_TOKEN="):
            value = line.split("=", 1)[1].strip()
            return value or None
    return None


def request_headers(token):
    headers = {"Accept": "application/json"}
    if token:
        headers["X-Pi-Token"] = token
    return headers


def clamp_int(value, lo, hi, fallback):
    try:
        n = int(value)
    except (TypeError, ValueError):
        return fallback
    return min(hi, max(lo, n))


def parse_weekday(value):
    if value is None or value == "":
        return 1
    key = str(value).strip().lower()
    if key in WEEKDAYS:
        return WEEKDAYS[key]
    try:
        n = int(key)
    except ValueError as err:
        raise CtlError(f"unknown weekday {value!r}; use sun-sat or 0-6") from err
    if n < 0 or n > 6:
        raise CtlError(f"weekday must be 0-6, got {value!r}")
    return n


def build_cron(frequency, hour=9, minute=0, weekday=1, every_hours=None):
    """Match web/src/index/schedules.js buildCron, plus --every-hours."""
    m = clamp_int(minute, 0, 59, 0)
    h = clamp_int(hour, 0, 23, 9)
    d = clamp_int(weekday, 0, 6, 1)
    if frequency in (None, "", "manual"):
        return ""
    if frequency == "hourly":
        return f"{m} * * * *"
    if frequency == "daily":
        return f"{m} {h} * * *"
    if frequency == "weekdays":
        return f"{m} {h} * * 1-5"
    if frequency == "weekly":
        return f"{m} {h} * * {d}"
    if frequency == "every-hours":
        n = clamp_int(every_hours, 1, 23, 1)
        return f"{m} */{n} * * *"
    raise CtlError(f"unknown frequency {frequency!r}")


def resolve_timezone(value):
    raw = (value or "").strip()
    if not raw:
        return ""
    compact = raw.lower().replace(" ", "")
    name = TZ_ALIASES.get(compact) or TZ_ALIASES.get(raw.lower()) or raw
    try:
        ZoneInfo(name)
    except ZoneInfoNotFoundError as err:
        aliases = ", ".join(sorted(set(TZ_ALIASES)))
        raise CtlError(
            f"unknown timezone {value!r}; use an IANA name or one of: {aliases}"
        ) from err
    except Exception as err:
        # zoneinfo can raise other errors on some platforms for junk input.
        raise CtlError(f"unknown timezone {value!r}: {err}") from err
    return name


def split_model(value):
    raw = (value or "").strip()
    if not raw:
        return "", ""
    if "/" not in raw:
        raise CtlError("--model must be provider/id (example: anthropic/claude-sonnet-4-5)")
    provider, model_id = raw.split("/", 1)
    provider, model_id = provider.strip(), model_id.strip()
    if not provider or not model_id:
        raise CtlError("--model must be provider/id")
    return provider, model_id


def default_name(instructions):
    line = (instructions or "").strip().splitlines()[0].strip() if instructions else ""
    if not line:
        return "Scheduled task"
    if len(line) > 60:
        return line[:57].rstrip() + "..."
    return line


def _url_has_token_query(url):
    return "token=" in url.split("?", 1)[-1].lower() if "?" in url else False


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Client:
    def __init__(self, env=None, homedir=None, urlopen=urllib.request.urlopen, timeout=10):
        self.env = os.environ if env is None else env
        self.homedir = homedir
        self.urlopen = urlopen
        self.timeout = timeout
        state = read_state(env=self.env, homedir=self.homedir) or {}
        self.base_url = discover_base_url(state=state)
        # For links only. Requests stay on loopback, so the token never leaves this computer.
        self.link_base = str(state.get("tailscaleUrl") or "").rstrip("/") or self.base_url
        self.headless = bool(state.get("headless"))
        self.token = read_token(env=self.env, homedir=self.homedir)
        self.machine = None  # the other machine requests go to; None is this computer
        self.all_machines = None  # every machine, for --machine all
        self.control_after = ""  # where a wait for news of the last request to a computer of the website begins
        self.update_targets = None  # machines `server update` and `check-update` are about

    def list_machines(self):
        """This computer (id None) first, then the machines added to its pi-web."""
        try:
            data = self.request("GET", "/api/machines")
        except CtlError as err:
            if err.http_status != 404:
                raise
            raise CtlError("using several machines needs a newer pi-web; update this one first") from err
        this = {"id": None, "name": data["self"]["name"], "url": self.base_url, "this": True}
        return [this] + [{**machine, "this": False} for machine in data["machines"]]

    def on_machine(self, machine):
        """A client whose requests go to one entry of list_machines()."""
        if machine["this"]:
            return self
        problem = None if machine.get("website") else UNUSABLE_MACHINE_STATUS.get(machine.get("status"))
        if problem:
            raise CtlError(f"{machine['name']} {problem}")
        client = copy.copy(self)
        client.machine = machine
        return client

    def route(self, path):
        """Put a page or API path under /m/<id> when it belongs to another machine."""
        if self.machine is None:
            return path
        pathname = path.split("?", 1)[0]
        # The server would redirect /m/<id>/../… to this pi-web's own data.
        if posixpath.normpath(pathname) != pathname:
            raise CtlError(f"not a plain path: {pathname}")
        return f"/m/{self.machine['id']}{path}"

    def health_ok(self):
        url = self.base_url + "/"
        req = urllib.request.Request(url, method="GET")
        try:
            with self.urlopen(req, timeout=1) as resp:
                return getattr(resp, "status", 200) in (200, 401, 403)
        except urllib.error.HTTPError as err:
            return err.code in (401, 403)
        except OSError:
            return False

    def ensure_running(self):
        if self.health_ok():
            return
        raise CtlError(
            f"pi-web is not running (tried {self.base_url}). Start it with /pi-web start."
        )

    def request(self, method, path, body=None, *, data=None, content_type=None, timeout=None, raw=False, local_cli=False):
        """Send one API call. body is JSON-encoded; data + content_type send bytes as-is.

        raw=True returns the response bytes (JSONL download).
        """
        if self.machine and self.machine.get("website"):
            return self._request_through_website(method, path, body, data, content_type, timeout, raw)
        url = self.base_url + self.route(path)
        where = f"{self.machine['name']}: " if self.machine else ""
        if _url_has_token_query(url):
            raise CtlError("refusing to put the token in the query string")
        headers = request_headers(self.token)
        if body is not None:
            data = json.dumps(body).encode()
            content_type = "application/json"
        if content_type:
            headers["Content-Type"] = content_type
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        urlopen = self.urlopen
        if local_cli:
            if self.machine or not re.fullmatch(r"http://127\.0\.0\.1:[0-9]{1,5}", self.base_url):
                raise CtlError("this request is only for the pi-web on this computer")
            key_path = state_path(env=self.env, homedir=self.homedir).with_name("local-cli-key")
            try:
                with key_path.open("rb") as key_file:
                    proof = key_file.read(65)
            except OSError:
                proof = b""  # An older pi-web has no file or endpoint.
            if re.fullmatch(rb"[0-9a-f]{64}", proof):
                req.add_unredirected_header("X-Pi-Local-Cli", proof.decode("ascii"))
                # pi-web finds the run this command belongs to by it.
                req.add_unredirected_header("X-Pi-Local-Pid", str(os.getpid()))
            if urlopen is urllib.request.urlopen:
                urlopen = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect()).open
        try:
            with urlopen(req, timeout=timeout or self.timeout) as resp:
                payload = resp.read()
                self.control_after = (getattr(resp, "headers", None) or {}).get("X-Pi-Control-After") or ""
        except urllib.error.HTTPError as err:
            said = err.read()
            failure = CtlError(where + _api_error_message(said, err))
            failure.http_status = err.code
            try:
                failure.code = json.loads(said).get("code")
            except (ValueError, AttributeError):
                pass
            raise failure from err
        except (OSError, http.client.HTTPException) as err:
            raise CtlError(f"{where}request failed: {err}") from err
        if raw:
            return payload
        if not payload:
            return {}
        try:
            return json.loads(payload.decode())
        except (json.JSONDecodeError, UnicodeDecodeError) as err:
            raise CtlError(f"{where}pi-web returned non-JSON: {payload[:200]!r}") from err


    def _request_through_website(self, method, path, body, data, content_type, timeout, raw):
        """The same request for a computer of the website account: the pi-web here passes it on."""
        name = self.machine["name"]
        if body is not None:
            data, content_type = json.dumps(body).encode(), "application/json"
        head = {"to": self.machine["id"], "method": method, "path": path}
        if content_type:
            head["headers"] = {"Content-Type": content_type}
        here = copy.copy(self)
        here.machine = None
        try:
            payload = here.request("POST", "/api/ui/control", data=json.dumps(head).encode() + b"\n" + (data or b""),
                                   content_type="application/octet-stream", timeout=max(timeout or 0, 75), raw=True, local_cli=True)
        except CtlError as err:
            lost = err.http_status is None and method not in ("GET", "HEAD")
            failure = CtlError(f"{name}: {UNCONFIRMED if lost or err.code == 'machine_unconfirmed' else err}")
            failure.http_status, failure.code = err.http_status, err.code
            raise failure from err
        self.control_after = here.control_after
        if raw:
            return payload
        try:
            return json.loads(payload.decode()) if payload else {}
        except (json.JSONDecodeError, UnicodeDecodeError) as err:
            raise CtlError(f"{name}: pi-web returned non-JSON: {payload[:200]!r}") from err


UNCONFIRMED = ("the answer got lost, so it is not known whether this was done. Do not repeat it: "
               "look there first, for example with `session list` or `session read`")


def _api_error_message(raw, err):
    text = raw.decode(errors="replace") if raw else ""
    try:
        payload = json.loads(text)
        if isinstance(payload, dict) and payload.get("error"):
            return str(payload["error"])
    except json.JSONDecodeError:
        pass
    if text.strip():
        return f"HTTP {err.code}: {text.strip()[:300]}"
    return f"HTTP {err.code}"


def emit(payload):
    json.dump(payload, sys.stdout, indent=2)
    sys.stdout.write("\n")


class SeveralMachines(CtlError):
    pass


def find_machine(machines, name):
    """The one entry whose id or name is `name`; "this" is this computer."""
    wanted = name.strip().casefold()
    hits = [
        m
        for m in machines
        if wanted in ((m["id"] or "").casefold(), m["name"].casefold()) or (m["this"] and wanted == "this")
    ]
    if len(hits) == 1:
        return hits[0]
    shown = ", ".join(f"{m['name']} ({'this computer' if m['this'] else 'id ' + m['id']})" for m in hits or machines)
    if hits:
        raise SeveralMachines(f"{name!r} matches several machines; use a name or id only one of them has: {shown}")
    raise CtlError(f"unknown machine {name!r}; known machines: {shown or 'none'}")


def select_machine(client, args):
    """Apply --machine: the client the command should run with."""
    machines = client.list_machines()
    every = args.machine.strip().casefold() == "all"
    if args.group == "server" and args.action in ("update", "check-update"):
        # This pi-web does these for the others, also for one too old for --machine.
        client = copy.copy(client)
        try:
            client.update_targets = machines if every else [find_machine(machines, args.machine)]
        except SeveralMachines:
            raise
        except CtlError:
            if every:
                raise
            # It updates itself, as with the button on the website (/api/self-update).
            machine = find_website_machine(client, args.machine)
            if machine is None:
                raise
            client = client.on_machine(machine)
        return client
    if every:
        if args.group not in ("session", "project") or args.action != "list":
            raise CtlError("--machine all only works with `session list`, `project list`, `server update` and "
                "`server check-update`; name one machine")
        client = copy.copy(client)
        client.all_machines = machines
        return client
    try:
        machine = find_machine(machines, args.machine)
    except SeveralMachines:
        raise
    except CtlError:
        # An added machine always comes first: it needs nobody in between.
        machine = find_website_machine(client, args.machine)
        if machine is None:
            raise
    if not machine["this"]:
        if args.group == "machine" and args.action != "list":
            raise CtlError(
                f"`machine {args.action}` is about the machines of this pi-web and cannot run on {machine['name']}; drop --machine"
            )
        if args.group in ("settings", "theme") and args.ui == "website":
            raise CtlError("--ui website is for the pages of the piremotecontrol website; drop it or --machine")
        there = client.on_machine(machine)
        is_about_pages = args.group == "theme" or (
            args.group == "settings" and args.key and resolve_setting_key(args.key) not in MACHINE_SETTING_KEYS
        )
        if is_about_pages and not has_pages(there):
            raise CtlError(f"{machine['name']} runs pi-web headless: it has no pages, so no themes and no settings for them")
        return there
    return client.on_machine(machine)


def has_pages(client):
    return not client.request("GET", "/api/machine-info").get("headless")


def emit_of_pages(client, payload):
    """Of another machine, the answer says whose pages it is about: not those the user looks at."""
    emit({**payload, "machine": client.machine["name"]} if client.machine else payload)


def find_website_machine(client, name):
    """The other computer of the website account with this name, as a machine. None when there is none."""
    try:
        known = client.request("GET", "/api/ui/control", timeout=15, local_cli=True)
    except CtlError as err:
        if err.http_status in (403, 404):
            return None  # An older pi-web, or not the user who runs it.
        raise
    wanted = name.strip().casefold()
    found = [c for c in known.get("computers") or [] if wanted in (c["id"], c["name"].casefold())]
    if len(found) > 1:
        raise CtlError(f"several computers of the website are named {name!r}; use an id: {', '.join(c['id'] for c in found)}")
    if found:
        return {**found[0], "url": None, "this": False, "website": True}
    if any(wanted in (c["id"], c["name"].casefold()) for c in known.get("off") or []):
        raise CtlError(f"{name}: its user switched off on the website that other computers use it (Settings → Machines)")
    return None


def merge_lists(client, args, fetch, sort_key):
    """Merge fetch(client, limit) -> (total, items) from every machine into one page.

    Returns {total, items, errors}, errors only when a machine did not answer.
    """
    limited = args.limit is not None and args.limit > 0
    start = max(args.offset or 0, 0) if limited else 0
    end = start + args.limit if limited else None
    merged = {"total": 0, "items": []}
    errors = []
    for machine in client.all_machines:
        try:
            total, items = fetch(client.on_machine(machine), end)
        except CtlError as err:
            errors.append({"machine": machine["name"], "error": str(err)})
            continue
        merged["total"] += total
        merged["items"] += [{"machine": machine["name"], **item} for item in items]
    merged["items"] = sorted(merged["items"], key=sort_key)[start:end]
    if errors:
        merged["errors"] = errors
    return merged


def machine_path(path, where, home_ok=False):
    """Check a path on another machine, where this computer's cwd and home mean nothing.

    home_ok: the endpoint expands a leading ~/ itself.
    """
    path = (path or "").strip()
    if not path:
        raise CtlError(f"--project is required with --machine: give an absolute path on {where}")
    if home_ok and path.startswith("~/"):
        return path
    if posixpath.isabs(path):
        return posixpath.normpath(path)
    if ntpath.splitdrive(path)[0] and ntpath.isabs(path):
        return ntpath.normpath(path)
    raise CtlError(f"{path!r} must be an absolute path on {where}")


def _resolve_schedule(client, token):
    token = (token or "").strip()
    if not token:
        raise CtlError("schedule id or name is required")
    data = client.request("GET", "/api/schedules")
    items = data.get("schedules") or []
    for sc in items:
        if sc.get("id") == token:
            return sc
    matches = [sc for sc in items if (sc.get("name") or "").lower() == token.lower()]
    if len(matches) == 1:
        return matches[0]
    if len(matches) > 1:
        ids = ", ".join(sc.get("id", "") for sc in matches)
        raise CtlError(f"multiple schedules named {token!r}; pass an id: {ids}")
    raise CtlError(f"schedule not found: {token}")


def _schedule_input(sc, **overrides):
    body = {
        "name": sc.get("name") or "",
        "instructions": sc.get("instructions") or "",
        "modelProvider": sc.get("modelProvider") or "",
        "modelId": sc.get("modelId") or "",
        "thinkingLevel": sc.get("thinkingLevel") or "",
        "projectPath": sc.get("projectPath") or "",
        "cronExpr": sc.get("cronExpr") or "",
        "timezone": sc.get("timezone") or "",
        "enabled": sc.get("enabled", True),
    }
    body.update(overrides)
    return body


def cmd_schedule_list(client, _args):
    emit(client.request("GET", "/api/schedules"))


def cmd_schedule_get(client, args):
    sc = _resolve_schedule(client, args.target)
    emit({"schedule": sc})


def cmd_schedule_create(client, args):
    instructions = args.instructions
    if not (instructions or "").strip():
        raise CtlError("--instructions is required")
    cron_expr = args.cron
    if cron_expr is None:
        frequency = args.frequency
        if args.every_hours is not None:
            frequency = "every-hours"
        elif frequency is None:
            frequency = "manual"
        cron_expr = build_cron(
            frequency,
            hour=args.hour,
            minute=args.minute,
            weekday=parse_weekday(args.weekday),
            every_hours=args.every_hours,
        )
    timezone = resolve_timezone(args.timezone)
    provider, model_id = split_model(args.model)
    project = _project_path(client, args)
    name = (args.name or "").strip() or default_name(instructions)
    body = {
        "name": name,
        "instructions": instructions,
        "modelProvider": provider,
        "modelId": model_id,
        "thinkingLevel": (args.thinking or "").strip(),
        "projectPath": project,
        "cronExpr": cron_expr,
        "timezone": timezone,
        "enabled": not args.paused,
    }
    created = client.request("POST", "/api/schedules", body)
    emit(created)


def cmd_schedule_update(client, args):
    sc = _resolve_schedule(client, args.target)
    overrides = {}
    if args.name:
        overrides["name"] = args.name
    if args.instructions:
        overrides["instructions"] = args.instructions
    if args.project is not None:
        overrides["projectPath"] = _project_path(client, args)
    if args.timezone is not None:
        overrides["timezone"] = resolve_timezone(args.timezone)
    if args.thinking is not None:
        overrides["thinkingLevel"] = args.thinking
    if args.model is not None:
        provider, model_id = split_model(args.model)
        overrides["modelProvider"] = provider
        overrides["modelId"] = model_id
    if args.cron is not None:
        overrides["cronExpr"] = args.cron
    elif args.frequency or args.every_hours is not None:
        frequency = "every-hours" if args.every_hours is not None else args.frequency
        overrides["cronExpr"] = build_cron(
            frequency,
            hour=args.hour,
            minute=args.minute,
            weekday=parse_weekday(args.weekday),
            every_hours=args.every_hours,
        )
    if args.paused:
        overrides["enabled"] = False
    body = _schedule_input(sc, **overrides)
    emit(client.request("POST", f"/api/schedule?id={sc['id']}", body))


def cmd_schedule_delete(client, args):
    sc = _resolve_schedule(client, args.target)
    emit(client.request("DELETE", f"/api/schedule?id={sc['id']}"))


def cmd_schedule_enable(client, args):
    sc = _resolve_schedule(client, args.target)
    body = _schedule_input(sc, enabled=True)
    emit(client.request("POST", f"/api/schedule?id={sc['id']}", body))


def cmd_schedule_disable(client, args):
    sc = _resolve_schedule(client, args.target)
    body = _schedule_input(sc, enabled=False)
    emit(client.request("POST", f"/api/schedule?id={sc['id']}", body))


def cmd_schedule_run(client, args):
    sc = _resolve_schedule(client, args.target)
    emit(client.request("POST", f"/api/schedule/run?id={sc['id']}", {}))


def cmd_schedule_runs(client, args):
    sc = _resolve_schedule(client, args.target)
    emit(client.request("GET", f"/api/schedule/runs?id={sc['id']}"))


def _project_path(client, args):
    if client.machine:
        return machine_path(args.project, client.machine["name"])
    if args.project is not None:
        return args.project
    return os.getcwd()


def notes_append_chunk(existing, text):
    if (existing or "").strip() and text:
        return "\n\n" + text
    return text


def _read_notes(client, project, replaced=False):
    notes = client.request("GET", _query("/api/scratchpad", project=project, replaced="1" if replaced else None))
    # A pi-web from before versions sends none. The same as scratchpadVersion() in the server.
    text = notes.get("content") or ""
    notes.setdefault("version", hashlib.sha256(text.encode("utf-8", "surrogatepass")).hexdigest()[:16])
    return notes


def cmd_notes_read(client, args):
    notes = _read_notes(client, _project_path(client, args), args.replaced)
    if args.replaced and "replaced" not in notes:
        raise CtlError("the pi-web there does not keep replaced notes; update it")
    emit(notes)


def cmd_notes_append(client, args):
    project = _project_path(client, args)
    text = args.text if args.text is not None else ""
    existing = ""
    try:
        existing = (client.request("GET", "/api/scratchpad?project=" + urllib.parse.quote(project)).get("content") or "")
    except CtlError:
        pass
    chunk = notes_append_chunk(existing, text)
    emit(
        client.request(
            "POST",
            "/api/scratchpad",
            {"project": project, "content": chunk, "mode": "append"},
        )
    )


def cmd_notes_replace(client, args):
    project = _project_path(client, args)
    read_again = "run `notes read` again, put your change into the text it prints, and pass its version"
    if not args.version:
        raise CtlError("`notes replace` needs --version, so that it overwrites nothing you have not seen: "
            "run `notes read`, keep what the user wrote, and pass the version it prints")
    # Also here, because an older pi-web does not compare versions.
    if _read_notes(client, project)["version"] != args.version:
        raise CtlError(f"the notes have changed since version {args.version}; nothing was saved; {read_again}")
    body = {"project": project, "content": args.text, "mode": "replace", "version": args.version}
    try:
        emit(client.request("POST", "/api/scratchpad", body))
    except CtlError as err:
        if err.http_status != 409:
            raise
        raise CtlError(f"{err}; {read_again}") from err


def resolve_setting_key(alias):
    raw = (alias or "").strip()
    if not raw:
        raise CtlError("setting name is required")
    if raw in SETTING_ALIASES:
        return SETTING_ALIASES[raw]
    if raw in SETTING_KEYS:
        return raw
    aliases = ", ".join(sorted(SETTING_ALIASES))
    raise CtlError(f"unknown setting {alias!r}; known aliases: {aliases}")


def coerce_setting_value(key, value):
    text = "" if value is None else str(value)
    if key not in BOOL_SETTING_KEYS:
        return text
    lowered = text.strip().lower()
    if lowered in ("1", "true", "on", "yes"):
        return "true"
    if lowered in ("0", "false", "off", "no"):
        return "false"
    raise CtlError(f"{key} expects on/off (got {value!r})")


def chosen_ui(client, args):
    """"website" when display settings and themes of the piremotecontrol website are meant, else "this"."""
    if client.machine or args.ui == "this":
        return "this"
    try:
        return client.request("GET", _query("/api/ui", ui=args.ui), local_cli=True)["ui"]
    except CtlError as err:
        # A pi-web from before this knows only its own pages.
        if err.http_status == 404 and args.ui != "website":
            return "this"
        raise


def website_request(client, args, method, path, body=None):
    return client.request(method, _query(path, ui=args.ui), body, timeout=15, local_cli=True)


def cmd_settings_get(client, args):
    if args.key and resolve_setting_key(args.key) in MACHINE_SETTING_KEYS:
        ui = "this"
    else:
        ui = chosen_ui(client, args)
    if ui == "website":
        settings = website_request(client, args, "GET", "/api/ui/settings")["settings"]
        if args.key:
            key = resolve_setting_key(args.key)
            found = {"key": key, "value": settings.get(key), "ui": ui}
            if key not in settings:
                found["note"] = "not told to computers: the user's own theme or font, or a setting only the browser changes"
            emit(found)
            return
        emit({"ui": ui, "settings": settings, "aliases": {a: k for a, k in SETTING_ALIASES.items() if k in settings}})
        return
    data = client.request("GET", "/api/settings")
    settings = data.get("settings") or {}
    if args.key:
        key = resolve_setting_key(args.key)
        emit_of_pages(client, {"key": key, "value": settings.get(key, "")})
        return
    aliases = SETTING_ALIASES
    if client.machine and not has_pages(client):
        settings = {key: value for key, value in settings.items() if key in MACHINE_SETTING_KEYS}
        aliases = {alias: key for alias, key in aliases.items() if key in MACHINE_SETTING_KEYS}
    emit_of_pages(client, {"settings": settings, "aliases": aliases})


def cmd_settings_set(client, args):
    key = resolve_setting_key(args.key)
    value = coerce_setting_value(key, args.value)
    if key not in MACHINE_SETTING_KEYS and chosen_ui(client, args) == "website":
        answer = website_request(client, args, "POST", "/api/ui/settings", {"key": key, "value": value})
        emit({**answer, "ui": "website", "key": key, "value": value})
        return
    emit_of_pages(client, client.request("POST", "/api/settings", {"settings": {key: value}}))


# How long `session send --wait` tolerates an idle session that wrote nothing
# before deciding the message was dropped.
SEND_STALL_SECONDS = 30
_sleep = time.sleep


def _query(path, **params):
    pairs = {k: v for k, v in params.items() if v is not None and v != ""}
    return path + ("?" + urllib.parse.urlencode(pairs) if pairs else "")


def _abs_path(path):
    return os.path.abspath(os.path.expanduser(path))


def _abs_project(client, path, home_ok=False):
    if client.machine:
        return machine_path(path, client.machine["name"], home_ok)
    return _abs_path(path) if path else os.getcwd()


def _require_yes(args, what):
    if not args.yes:
        raise CtlError(f"{what} cannot be undone from here; confirm with the user, then pass --yes")


def current_session_id(env):
    path = (env.get("PI_SESSION_FILE") or "").strip()
    if not path:
        raise CtlError("no current session (PI_SESSION_FILE is unset); pass a session id, UUID or name")
    return os.path.basename(path)


def pick_session(summaries, token):
    """Match a UUID, a UUID prefix or a name; exact matches win over partial ones."""
    lowered = token.lower()
    tiers = (
        lambda sm: (sm.get("SessionUUID") or "").lower() == lowered,
        lambda sm: (sm.get("Name") or "").lower() == lowered,
        lambda sm: len(lowered) >= 4 and (sm.get("SessionUUID") or "").lower().startswith(lowered),
        lambda sm: lowered in (sm.get("Name") or "").lower(),
    )
    for matches in tiers:
        hits = [sm for sm in summaries if matches(sm)]
        if len(hits) == 1:
            return hits[0]["ID"]
        if hits:
            shown = "; ".join(f"{sm.get('SessionUUID')} ({sm.get('Name') or 'unnamed'})" for sm in hits[:5])
            raise CtlError(f"{len(hits)} sessions match {token!r}; pass a UUID: {shown}")
    raise CtlError(
        f"session not found: {token} (sessions in projects hidden by the project filter need the full .jsonl id)"
    )


def resolve_session(client, token, archived=False):
    """Turn `current`, a .jsonl id, a UUID (prefix) or a name into the API's session id."""
    token = (token or "").strip()
    if not token:
        raise CtlError("session is required: `current`, a session id, a UUID or a name")
    if token in ("current", "."):
        if client.machine:
            raise CtlError(f"`{token}` is the session you are in, which is not on {client.machine['name']}")
        return current_session_id(client.env)
    if token.endswith(".jsonl"):
        return os.path.basename(token)
    if archived:
        projects = client.request("GET", "/api/archive").get("projects") or []
        summaries = [sm for project in projects for sm in project.get("sessions") or []]
    else:
        summaries = client.request("GET", _query("/api/sessions", q=token)).get("sessions") or []
    return pick_session(summaries, token)


def session_url(client, session_id):
    if client.headless or client.machine and client.machine.get("website"):
        return None  # no pages here to link to
    return client.link_base + client.route(_query("/session", id=session_id))


def summary_row(sm):
    model = sm.get("Model") or ""
    if model and sm.get("ModelProvider"):
        model = f"{sm['ModelProvider']}/{model}"
    return {
        "id": sm.get("ID"),
        "uuid": sm.get("SessionUUID"),
        "name": sm.get("Name") or "",
        "project": sm.get("Project") or "",
        "lastActivity": sm.get("LastActivity") or "",
        "messages": sm.get("MessageCount", 0),
        "model": model,
    }


def _clip(text, limit):
    text = text.strip()
    if limit and len(text) > limit:
        return text[:limit].rstrip() + f" … [{len(text) - limit} more chars]"
    return text


def entry_lines(entry, limit=2000, tools=False):
    """Render one session entry as transcript lines; entries with nothing to show yield []."""
    if entry.get("type") == "session_info" and entry.get("name"):
        return [f"[renamed] {entry['name']}"]
    message = entry.get("message")
    if entry.get("type") != "message" or not isinstance(message, dict):
        return []
    role = message.get("role") or ""
    if role == "system" or (role == "toolResult" and not tools):
        return []
    content = message.get("content")
    blocks = [{"type": "text", "text": content}] if isinstance(content, str) else content or []
    lines = []
    for block in blocks:
        kind = block.get("type")
        if kind == "text" and (block.get("text") or "").strip():
            lines.append(f"[{role}] {_clip(block['text'], limit)}")
        elif kind == "toolCall":
            call = block.get("name") or "tool"
            if tools:
                call += " " + _clip(json.dumps(block.get("arguments"), ensure_ascii=False), limit)
            lines.append(f"[tool] {call}")
        elif kind == "image":
            lines.append(f"[{role}] <image>")
    return lines


def last_assistant_text(entries):
    for entry in reversed(entries):
        message = entry.get("message")
        if not isinstance(message, dict) or message.get("role") != "assistant":
            continue
        content = message.get("content")
        if isinstance(content, str):
            text = content
        else:
            text = "\n".join(b.get("text") or "" for b in content or [] if b.get("type") == "text")
        if text.strip():
            return text.strip()
    return ""


def encode_multipart(fields, files=()):
    """fields: name -> text. files: (field, filename, mime type, bytes). Returns (body, content type)."""
    boundary = "pi-web-ctl-" + uuid.uuid4().hex
    parts = []
    for name, value in fields.items():
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n'.encode() + value.encode() + b"\r\n"
        )
    for field, filename, mime, data in files:
        safe = filename.replace('"', "")
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="{safe}"\r\n'
            f"Content-Type: {mime}\r\n\r\n".encode()
            + data
            + b"\r\n"
        )
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def _message_text(args):
    if args.message_file:
        if args.message_file == "-":
            return sys.stdin.read()
        try:
            return Path(args.message_file).read_text()
        except OSError as err:
            raise CtlError(f"could not read {args.message_file}: {err}") from err
    return args.message or ""


def sender_mark(client):
    """The line that says which session sent a message. "" outside of one."""
    path = (client.env.get("PI_SESSION_FILE") or "").strip()
    if not path:
        return ""
    sid = os.path.basename(path)
    here = copy.copy(client)
    here.machine = None
    try:
        name = here.request("GET", _query("/api/session", id=sid, **{"from": 0, "count": 0})).get("name") or ""
    except CtlError:
        name = ""
    # A name is written by pi or the user: it must not end the line or the quotation marks.
    name = "".join(c for c in name if c.isprintable() and c not in '"[]').strip()[:80].strip()
    uuid = re.sub(r"[^\w-]", "", sid.removesuffix(".jsonl").rsplit("_", 1)[-1])
    return f'[Sent by the session {f"{chr(34)}{name}{chr(34)} " if name else ""}({uuid})]'


def mark_sender(client, sid, message):
    """Put sender_mark() before the message. What is a command is decided as the server
    (internal/chat) and pi do, or text for the model would go without the line."""
    mark = sender_mark(client)
    if not mark:
        return message
    text = message.strip()
    if not text.startswith("/"):
        return f"{mark}\n\n{text}".strip()
    if text == "/reload" or re.match(r"/compact([ \t\n\v\f\r\x85\xa0]|$)", text):  # Python's \s has more than the server
        return message
    known = client.request("GET", _query("/api/commands", id=sid, load=1), timeout=60)
    if not known.get("workerReady"):
        raise CtlError("pi did not say which commands it has, so nothing was sent; try again, or write it without a command")
    sources = {c.get("name"): c.get("source") for c in known.get("commands") or []}
    name, _, arguments = text[1:].partition(" ")  # pi ends these names only at a space
    if sources.get(name) == "extension":
        return message  # Runs a program; its arguments must stay as they are.
    if sources.get(name) == "skill":
        # pi puts the arguments after the skill's text.
        return f"/{name} {arguments.strip()}\n\n{mark}" if arguments.strip() else f"/{name} {mark}"
    if sources.get((re.match(r"\S*", text[1:]) or [""])[0]) == "prompt":
        # The line would become an argument of the template, or be dropped with them.
        raise CtlError(f"not sent: /{name.split()[0]} is a prompt template, and pi would drop the line that says "
                       "which session sent it. Send the text of the template instead")
    return f"{mark}\n\n{text}"


def _chat_form(client, sid, args):
    message = _message_text(args)
    files = []
    for path in args.image or []:
        try:
            data = Path(path).read_bytes()
        except OSError as err:
            raise CtlError(f"could not read image {path}: {err}") from err
        mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
        files.append(("images", os.path.basename(path), mime, data))
    if not message.strip() and not files:
        raise CtlError("a message or an image is required (--message, --message-file or --image)")
    return mark_sender(client, sid, message), files


def _session_total(client, session_id):
    info = client.request("GET", _query("/api/session", id=session_id, **{"from": 0, "count": 0}))
    return info.get("total", 0)


def wait_for_reply(client, session_id, before_total, timeout):
    """Block until the run that followed a send finishes; return the entries it wrote."""
    if client.machine and client.machine.get("website"):
        return _wait_for_news(client, session_id, before_total, timeout)
    start = time.monotonic()
    while True:
        running = client.request("GET", _query("/api/worker-status", id=session_id)).get("state") == "running"
        total = _session_total(client, session_id)
        if not running and total > before_total:
            # A run can look idle for a moment between two turns; believe it
            # only when a second look agrees.
            _sleep(1)
            still_running = client.request("GET", _query("/api/worker-status", id=session_id)).get("state") == "running"
            if not still_running and _session_total(client, session_id) == total:
                window = _query("/api/session", id=session_id, **{"from": before_total, "count": total - before_total})
                return client.request("GET", window).get("entries") or []
            continue
        waited = time.monotonic() - start
        if not running and waited >= SEND_STALL_SECONDS:
            raise CtlError(f"the message was accepted but the session wrote nothing in {SEND_STALL_SECONDS}s")
        if waited >= timeout:
            raise CtlError(f"still running after {timeout}s; check `pi-web-ctl session status` later")
        _sleep(1)


def _wait_for_news(client, session_id, before_total, timeout):
    """The same for a computer of the website, which tells when a run ends: looking again and again costs live time."""
    here = copy.copy(client)
    here.machine = None
    after, deadline = client.control_after, time.monotonic() + timeout
    while True:
        left = max(deadline - time.monotonic(), 0)
        seconds = int(min(left, 240))
        query = _query("/api/ui/control/wait", computer=client.machine["id"], session=session_id, after=after, seconds=seconds)
        news = here.request("GET", query, timeout=seconds + 15, local_cli=True)
        after = news.get("after") or after
        is_over = time.monotonic() >= deadline
        # Also once at the end, for news that got lost.
        if news.get("state") or is_over:
            running = client.request("GET", _query("/api/worker-status", id=session_id)).get("state") == "running"
            total = _session_total(client, session_id)
            if not running and total > before_total:
                window = _query("/api/session", id=session_id, **{"from": before_total, "count": total - before_total})
                return client.request("GET", window).get("entries") or []
        if is_over:
            raise CtlError(f"still running after {timeout}s; check `pi-web-ctl session status` later")


def _newest_first(row):
    # fromisoformat only accepts Z and any number of decimals from Python 3.11 on.
    parts = re.fullmatch(r"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(\.\d+)?(Z|[+-]\d\d:\d\d)", row["lastActivity"])
    if not parts:
        return float("inf")
    seconds, fraction, zone = parts.groups()
    try:
        return -(datetime.fromisoformat(seconds + zone.replace("Z", "+00:00")).timestamp() + float(fraction or 0))
    except ValueError:
        return float("inf")


def cmd_session_list(client, args):
    def fetch(client, project, limit, offset=None):
        data = client.request("GET", _query("/api/sessions", project=project, q=args.query, limit=limit, offset=offset))
        return data.get("total", 0), [summary_row(sm) for sm in data.get("sessions") or []]

    if client.all_machines:
        project = machine_path(args.project, "every machine") if args.project else None
        merged = merge_lists(client, args, lambda one, limit: fetch(one, project, limit), _newest_first)
        merged["sessions"] = merged.pop("items")
        emit(merged)
        return
    project = _abs_project(client, args.project) if args.project else None
    total, rows = fetch(client, project, args.limit, args.offset)
    emit({"total": total, "sessions": rows})


def cmd_session_get(client, args):
    sid = resolve_session(client, args.target)
    info = client.request("GET", _query("/api/session", id=sid, **{"from": 0, "count": 0}))
    info.pop("entries", None)
    info.pop("hash", None)
    info.update(id=sid, url=session_url(client, sid))
    info["status"] = client.request("GET", _query("/api/worker-status", id=sid))
    emit(info)


def cmd_session_read(client, args):
    sid = resolve_session(client, args.target)
    if args.all:
        data = client.request("GET", _query("/api/session", id=sid), timeout=60)
    else:
        # Most entries are tool results and bookkeeping, so over-fetch to end
        # up with roughly --last visible lines.
        count = max(args.last, 1) * 6
        start = max(0, _session_total(client, sid) - count)
        data = client.request("GET", _query("/api/session", id=sid, **{"from": start, "count": count}), timeout=60)
    entries = data.get("entries") or []
    if args.json:
        emit({"id": sid, "from": data.get("from", 0), "total": data.get("total", 0), "entries": entries})
        return
    lines = [line for entry in entries for line in entry_lines(entry, args.max_chars, args.tools)]
    if not args.all:
        lines = lines[-args.last :]
    sys.stdout.write("\n\n".join(lines) + "\n" if lines else "(no messages)\n")


# Longer than pi-web waits for another machine: who gives up first and tries again makes a second one.
NEW_SESSION_TIMEOUT = 75


def cmd_session_new(client, args):
    path = _abs_project(client, args.project, home_ok=True)
    body = {"path": path}
    if args.swarm:
        body["swarm"] = True
    if args.like:
        body["sourceSessionId"] = resolve_session(client, args.like)
    created = client.request("POST", "/api/new-session", body, timeout=NEW_SESSION_TIMEOUT)
    sid = created["id"]
    out = {"ok": True, "id": sid, "project": path, "url": session_url(client, sid)}
    if created.get("swarmRules"):
        out["swarmRules"] = created["swarmRules"]  # For the session that runs this, with its first one.
    if args.name:
        out["name"] = client.request("POST", _query("/api/rename-session", id=sid), {"name": args.name})["name"]
    if args.model:
        provider, model_id = split_model(args.model)
        client.request("POST", _query("/api/set-model", id=sid), {"provider": provider, "modelId": model_id}, timeout=60)
        out["model"] = args.model
    if args.thinking:
        level = client.request("POST", _query("/api/set-thinking-level", id=sid), {"level": args.thinking}, timeout=60)
        out["thinkingLevel"] = level.get("thinkingLevel")
    if args.message or args.message_file or args.image:
        try:
            message, files = _chat_form(client, sid, args)
        except CtlError as err:
            raise CtlError(f"the session {sid} was created, but its message was not sent: {err}") from err
        data, content_type = encode_multipart({"message": message}, files)
        wait = getattr(args, "wait", False)
        before_total = _session_total(client, sid) if wait else 0
        sent = client.request("POST", _query("/api/chat", id=sid), data=data, content_type=content_type, timeout=60)
        out["sent"] = True
        if sent.get("held"):
            out["held"] = sent["held"]  # the whole sentence; --wait does not wait for it
        elif wait:
            try:
                out.update(_outcome(wait_for_reply(client, sid, before_total, args.timeout)))
            except CtlError as err:
                raise CtlError(f"the session {sid} was started, so do not start it again, but there is no reply yet: {err}") from err
    emit(out)


def cmd_swarm_status(client, args):
    emit(client.request("GET", _query("/api/swarm", id=resolve_session(client, args.target))))


def cmd_swarm_stop(client, args):
    path = _query("/api/swarm", id=resolve_session(client, args.target))
    answer = client.request("POST", path, {args.how: True})
    emit({"swarm": answer["id"], "paused": answer.get("paused"),
          "working": [s["id"] for s in answer.get("sessions") or [] if s.get("state") == "running"]})


def cmd_swarm_reports(client, args):
    path = _query("/api/swarm", id=resolve_session(client, args.target))
    answer = client.request("POST", path, {"reports": args.state == "on"}) if args.state else client.request("GET", path)
    emit({"swarm": answer["id"], "reports": answer.get("reports")})


def cmd_session_rename(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", _query("/api/rename-session", id=sid), {"name": args.name}))


def _outcome(entries):
    """How the run that wrote these entries ended, and its reply."""
    outcome = {"status": "done", "reply": last_assistant_text(entries)}
    answers = [e["message"] for e in entries if isinstance(e.get("message"), dict) and e["message"].get("role") == "assistant"]
    last = answers[-1] if answers else {}
    if last.get("stopReason") in ("error", "aborted"):
        outcome["status"] = "failed" if last["stopReason"] == "error" else "stopped"
        if last.get("errorMessage"):
            outcome["error"] = last["errorMessage"]
    return outcome


def _has_answer(client, sid):
    """It is printed here, so a session that this one started need not report it too."""
    here = copy.copy(client)
    here.machine = None
    where = {"machine": client.machine["id"]} if client.machine else {}
    try:
        here.request("POST", _query("/api/swarm", id=sid, **where), {"hasAnswer": True})
    except CtlError:
        pass  # In no swarm, or an older pi-web.


def cmd_session_send(client, args):
    sid = resolve_session(client, args.target)
    message, files = _chat_form(client, sid, args)
    is_current = client.machine is None and sid == os.path.basename((client.env.get("PI_SESSION_FILE") or "").strip())
    if args.wait and is_current:
        raise CtlError("--wait on the current session would wait for this very turn to end")
    data, content_type = encode_multipart({"message": message}, files)
    if args.queue:
        emit(client.request("POST", _query("/api/chat/queue", id=sid), data=data, content_type=content_type, timeout=60))
        return
    before_total = _session_total(client, sid) if args.wait else 0
    sent = client.request("POST", _query("/api/chat", id=sid), data=data, content_type=content_type, timeout=60)
    sent.update(id=sid, url=session_url(client, sid))
    # Held: nobody knows for how long, and what is written to its file until then is no reply.
    if args.wait and not sent.get("held"):
        try:
            entries = wait_for_reply(client, sid, before_total, args.timeout)
        except CtlError as err:
            if client.machine is None:
                raise
            # A lost connection must not look like a message that was never sent.
            raise CtlError(f"the message was sent, so do not send it again, but there is no reply yet: {err}") from err
        sent.update(_outcome(entries))
        if sent["status"] == "done" and client.env.get("PI_SESSION_FILE"):
            _has_answer(client, sid)
    emit(sent)


def cmd_session_cancel(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", _query("/api/chat/cancel", id=sid), {}))


def cmd_session_compact(client, args):
    sid = resolve_session(client, args.target)
    body = {"customInstructions": args.instructions or ""}
    emit(client.request("POST", _query("/api/compact", id=sid), body))


def cmd_session_status(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/worker-status", id=sid)))


def cmd_session_model(client, args):
    sid = resolve_session(client, args.target)
    provider, model_id = split_model(args.model)
    emit(client.request("POST", _query("/api/set-model", id=sid), {"provider": provider, "modelId": model_id}, timeout=60))


def cmd_session_thinking(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", _query("/api/set-thinking-level", id=sid), {"level": args.level}, timeout=60))


def cmd_session_commands(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/commands", id=sid, load="1"), timeout=60))


def cmd_session_fork(client, args):
    sid = resolve_session(client, args.target)
    forked = client.request("POST", _query("/api/fork-session", id=sid), {"entryId": args.entry}, timeout=NEW_SESSION_TIMEOUT)
    forked["url"] = session_url(client, forked.get("id"))
    emit(forked)


def cmd_session_clone(client, args):
    sid = resolve_session(client, args.target)
    cloned = client.request("POST", _query("/api/clone-session", id=sid), {"leafId": args.leaf or ""}, timeout=NEW_SESSION_TIMEOUT)
    cloned["url"] = session_url(client, cloned.get("id"))
    emit(cloned)


def cmd_session_label(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", _query("/api/label-session", id=sid), {"entryId": args.entry, "label": args.label}))


def cmd_session_archive(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", "/api/archive", {"action": "archive", "id": sid}))


def cmd_session_unarchive(client, args):
    sid = resolve_session(client, args.target, archived=True)
    emit(client.request("POST", "/api/archive", {"action": "unarchive", "id": sid}))


def cmd_session_delete(client, args):
    _require_yes(args, "deleting a session")
    sid = resolve_session(client, args.target, archived=args.archived)
    emit(client.request("POST", "/api/archive", {"action": "delete", "id": sid, "archived": args.archived}))


def _write_download(path, payload):
    try:
        Path(path).write_bytes(payload)
    except OSError as err:
        raise CtlError(f"could not write {path}: {err}") from err
    emit({"ok": True, "path": _abs_path(path), "bytes": len(payload)})


def cmd_session_download(client, args):
    sid = resolve_session(client, args.target)
    _write_download(args.output, client.request("GET", _query("/api/session/raw", id=sid), timeout=120, raw=True))


def cmd_session_git(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/git/info", id=sid)))


def cmd_session_diff(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/git/diff", id=sid), timeout=60))


def cmd_session_rename_branch(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("POST", _query("/api/git/rename-branch", id=sid), {"name": args.name}))


def cmd_session_files(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/files", id=sid, q=args.query)))


def cmd_queue_list(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/chat/queue", id=sid)))


def cmd_queue_remove(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("DELETE", _query("/api/chat/queue", id=sid, position=args.position)))


def cmd_queue_take(client, args):
    sid = resolve_session(client, args.target)
    taken = client.request("POST", _query("/api/chat/queue/take", id=sid, position=args.position), {})
    # Image payloads are base64 blobs; the count is what a caller can act on.
    taken["images"] = len(taken.get("images") or [])
    emit(taken)


def cmd_queue_pause(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("PATCH", _query("/api/chat/queue", id=sid), {"paused": args.paused}))


def cmd_project_list(client, args):
    filtered = "1" if args.filtered else None
    if client.all_machines:

        def fetch(one, limit):
            data = one.request("GET", _query("/api/projects", filtered=filtered, limit=limit))
            return data.get("total", 0), data.get("projects") or []

        merged = merge_lists(client, args, fetch, lambda p: (-p["sessionCount"], p["path"]))
        merged["projects"] = merged.pop("items")
        emit(merged)
        return
    emit(client.request("GET", _query("/api/projects", filtered=filtered, limit=args.limit, offset=args.offset)))


def cmd_project_recent(client, _args):
    emit(client.request("GET", "/api/recent-locations"))


def cmd_project_update(client, args):
    path = _abs_project(client, args.path, home_ok=args.project_action == "register")
    emit(client.request("POST", "/api/projects", {"action": args.project_action, "path": path}))


def cmd_project_bulk(client, args):
    emit(client.request("POST", "/api/projects", {"action": args.project_action}))


def cmd_project_filter(client, args):
    emit(client.request("POST", "/api/projects", {"action": f"{'enable' if args.state == 'on' else 'disable'}-filter"}))


def cmd_project_archive(client, args):
    emit(client.request("POST", "/api/archive", {"action": args.archive_action, "project": _abs_project(client, args.path)}))


def cmd_project_delete(client, args):
    _require_yes(args, "deleting every session of a project")
    body = {"action": "delete", "project": _abs_project(client, args.path), "archived": args.archived}
    emit(client.request("POST", "/api/archive", body))


def cmd_archive_list(client, _args):
    data = client.request("GET", "/api/archive")
    projects = [
        {"path": p.get("path"), "sessions": [summary_row(sm) for sm in p.get("sessions") or []]}
        for p in data.get("projects") or []
    ]
    emit({"total": data.get("total", 0), "projects": projects})


def cmd_annotation_list(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/annotations", session=sid)))


def cmd_annotation_add(client, args):
    sid = resolve_session(client, args.target)
    body = {
        "anchorId": args.anchor,
        "startOffset": args.start,
        "endOffset": args.end,
        "kind": args.kind,
        "text": args.text,
        "original": args.original or "",
    }
    emit(client.request("POST", _query("/api/annotations", session=sid), body))


def cmd_annotation_delete(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("DELETE", _query("/api/annotations", session=sid, id=args.id)))


def cmd_review_list(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("GET", _query("/api/diff/reviews", session=sid)))


def cmd_review_add(client, args):
    sid = resolve_session(client, args.target)
    end_line = args.end_line if args.end_line is not None else args.line
    body = {"file": args.file, "startLine": args.line, "endLine": end_line, "side": args.side, "body": args.body}
    emit(client.request("POST", _query("/api/diff/reviews", session=sid), body))


def cmd_review_delete(client, args):
    sid = resolve_session(client, args.target)
    emit(client.request("DELETE", _query("/api/diff/reviews", session=sid, id=args.id)))


def cmd_btw_get(client, args):
    parent = resolve_session(client, args.parent) if args.parent else None
    emit(client.request("GET", _query("/api/btw", parent=parent)))


def cmd_btw_new(client, args):
    body = {"path": _abs_project(client, args.project, home_ok=True)}
    if args.parent:
        body["parent"] = resolve_session(client, args.parent)
    emit(client.request("POST", "/api/btw/new", body))


def cmd_models_list(client, args):
    data = client.request("GET", _query("/api/models", refresh="1" if args.refresh else None), timeout=30)
    if args.full:
        emit(data)
        return
    rows = [
        {
            "model": f"{m.get('provider')}/{m.get('id')}",
            "name": m.get("name") or "",
            "reasoning": bool(m.get("reasoning")),
            "contextWindow": m.get("contextWindow"),
        }
        for m in data.get("models") or []
    ]
    emit({"models": rows})


def cmd_default_model_get(client, _args):
    emit(client.request("GET", "/api/default-model"))


def cmd_default_model_set(client, args):
    if args.model is None and args.thinking is None:
        raise CtlError("nothing to set: give provider/id, --thinking LEVEL or both")
    body = {}
    if args.model is not None:
        body["provider"], body["modelId"] = split_model(args.model)
    if args.thinking is not None:
        body["thinkingLevel"] = args.thinking
    emit(client.request("POST", "/api/default-model", body))


def cmd_server_get(client, args):
    emit(client.request("GET", args.server_path))


def cmd_server_status(client, _args):
    url = client.machine["url"] if client.machine else client.base_url
    emit({"running": True, "url": url, "version": client.request("GET", "/api/version")})


# Results after which a machine needs nothing more, or only what `note` says.
UPDATE_OK = ("updated", "up_to_date", "restart_needed")
UPDATE_RESULTS = {
    "restart_needed": "installed; restart pi-web there by hand, because no service would start it again",
    "offline": "not updated: no answer from the machine",
    "unauthorized": "the machine rejected its saved token",
    "unsupported": "pi-web there is too old to be updated from here; update it on that machine",
    "removed": "not updated: no longer in the machine list",
    "dev_build": "not updated: it runs a development build",
    "check_failed": "it could not check for updates",
    "sessions_running": "a session started there meanwhile, so pi-web was not restarted; "
    "`installed` says whether the new version is installed",
    "terminal_opened": "a terminal was opened there meanwhile, so pi-web was not restarted; "
    "`installed` says whether the new version is installed",
    "blocked": "an earlier update is not finished, or left files that somebody has to look at; `error` names them",
    "install_failed": "the update could not be installed",
    "too_slow": "not updated: the download took longer than 5 minutes and was stopped; the version from before keeps running; try again",
    "connection_lost": "the connection was lost; the new version may be installed, but pi-web was not restarted",
    "restart_failed": "installed, but the restart failed",
    "not_restarted": "installed, but pi-web did not restart and still runs the old version",
    "rolled_back": "the new version did not start, so the version from before is back",
    "no_return": "pi-web did not come back after the restart; start it on that machine",
    "old_version": "restarted, but still runs the old version; another copy may be installed there",
    "interrupted": "interrupted because this pi-web stopped; check the version there",
    "not_started": "not updated, because an earlier machine failed",
}
SERVICE_UNKNOWN = (
    "this version cannot tell whether a service runs it; if pi-web was started by hand there, "
    "it stays off after the update until someone starts it on that machine"
)
UPDATE_POLL_SECONDS = 2
HUB_RETURN_SECONDS = 180


def _target_versions(client):
    """What the chosen machines run, after each looked for a new release."""
    try:
        listed = client.request("POST", "/api/machines/versions", {}, timeout=60)["machines"]
    except CtlError as err:
        if err.http_status not in (404, 405):
            raise
        raise CtlError("updating other machines needs a newer pi-web; update this one first") from err
    ids = {machine["id"] or "" for machine in client.update_targets}
    versions = [version for version in listed if version["id"] in ids]
    for version in versions:
        if version.get("hasUpdate") and "canRestart" not in version:
            version["note"] = SERVICE_UNKNOWN
        elif version.get("canRestart") is False:
            version["note"] = "no service runs pi-web there; after an update it has to be restarted by hand"
        if version.get("error"):
            version["note"] = UPDATE_RESULTS.get(version["error"], version["error"])
    return versions


def _with_notes(run):
    machines = []
    for machine in run["machines"]:
        machine = {key: value for key, value in machine.items() if key not in ("stopSessions", "endTerminals")}
        if machine.get("result") in UPDATE_RESULTS:
            machine["note"] = UPDATE_RESULTS[machine["result"]]
        machines.append(machine)
    return {**run, "machines": machines}


def _follow_update(client, run):
    """Wait for an update to end, also while this pi-web restarts."""
    shown = {}
    lost_at = None
    while not run.get("finishedAt"):
        for machine in run["machines"]:
            step = machine.get("result") or machine["state"]
            if step != "waiting" and shown.get(machine["id"]) != step:
                shown[machine["id"]] = step
                print(f"{machine['name']}: {step}", file=sys.stderr, flush=True)
        _sleep(UPDATE_POLL_SECONDS)
        try:
            latest = client.request("GET", "/api/machines/update")["update"]
            lost_at = None
        except CtlError as err:
            lost_at = lost_at or time.monotonic()
            if time.monotonic() - lost_at > HUB_RETURN_SECONDS:
                raise CtlError(
                    "this pi-web did not come back; start it, then run `pi-web-ctl server update-status`"
                ) from err
            continue
        if not latest:
            raise CtlError("this pi-web has no record of the update any more; check the versions")
        run = latest
    return run


def _ids(text):
    return [part for part in (text or "").split(",") if part]


def _require_agreement(args, restarted, what):
    """Each session and terminal that a restart ends has to be named, also one that is new since the user agreed."""
    # A version that does not report its terminals leaves `openTerminals` out.
    stops, flags = [], []
    for key, given, effect, flag in (
        ("runningSessions", _ids(args.stop_sessions), "stops these running sessions", "--stop-sessions"),
        ("openTerminals", _ids(args.end_terminals), "ends these open terminals", "--end-terminals"),
    ):
        unasked = {v["name"]: [i for i in v.get(key, []) if i not in given] for v in restarted}
        if any(unasked.values()):
            stops.append(f"{effect}: " + "; ".join(f"{name}: {', '.join(ids)}" for name, ids in unasked.items() if ids))
        ids = [i for v in restarted for i in v.get(key, [])]
        if ids:
            flags.append(f"{flag} {','.join(ids)}")
    if stops:
        raise CtlError(
            f"{what} restarts pi-web, which {' and '.join(stops)}. "
            f"Tell the user, and only after they agreed add {' '.join(flags)}"
        )


def _update_machines(client, args):
    versions = _target_versions(client)
    usable = [v for v in versions if v.get("error") not in ("offline", "unauthorized", "unsupported")]
    targets = [v for v in usable if v.get("hasUpdate") and not v.get("isDev")]
    skipped = [v for v in versions if v not in targets]
    if not targets:
        emit({"machines": [], "skipped": skipped})
        problems = [f"{v['name']}: {v['note']}" for v in skipped if v.get("error")]
        if problems:
            raise CtlError("nothing was updated. " + "; ".join(problems))
        return
    agreed = _ids(args.stop_sessions)
    agreed_terminals = _ids(args.end_terminals)
    restarted = [v for v in targets if v.get("canRestart") is not False]
    _require_agreement(args, restarted, "nothing was updated: updating")
    if any(v["id"] == "" for v in targets):
        print(
            "This pi-web goes last and restarts. If that ends this command, "
            "`pi-web-ctl server update-status` shows how every machine went.",
            file=sys.stderr,
            flush=True,
        )
    # Agreeing to stop something on one machine says nothing about another's.
    body = {
        "machines": [
            {
                "id": v["id"],
                "stopSessions": [i for i in v["runningSessions"] if v in restarted and i in agreed],
                "endTerminals": [i for i in v.get("openTerminals", []) if v in restarted and i in agreed_terminals],
            }
            for v in targets
        ]
    }
    try:
        run = client.request("POST", "/api/machines/update", body, timeout=30)["update"]
    except CtlError as err:
        if err.http_status == 409:
            raise CtlError(f"{err}; follow it with `pi-web-ctl server update-status`") from err
        raise
    run = _follow_update(client, run)
    emit({**_with_notes(run), "skipped": skipped})
    failed = [m["name"] for m in run["machines"] if m["result"] not in UPDATE_OK]
    if failed:
        raise CtlError(f"not updated: {', '.join(failed)}; see `note` and `error` above")


def cmd_server_update_status(client, _args):
    run = client.request("GET", "/api/machines/update")["update"]
    emit({"update": _with_notes(run) if run else None})


def _website_release(client, status):
    """What /api/self-update of a computer of the website says, in the form of `_target_versions`."""
    found = {
        "name": client.machine["name"], "website": True,
        "current": status.get("version"), "latest": status.get("latest"), "hasUpdate": bool(status.get("hasUpdate")),
        "runningSessions": [s["id"] for s in status.get("runningSessions") or []],
        "runningSessionNames": {s["id"]: s.get("name") or "" for s in status.get("runningSessions") or []},
        # Hashes: only that computer knows which terminal each is.
        "openTerminals": status.get("openTerminals") or [],
    }
    if status.get("backgroundJobs"):
        found["backgroundJobs"] = status["backgroundJobs"]
    if status.get("refused"):
        found["refused"] = status["refused"]
        found["note"] = WEBSITE_REFUSALS.get(status["refused"], WEBSITE_REFUSALS["other"])
    if status.get("job"):
        found["job"] = status["job"]
    return found


# Why a computer of the website does not update now: websiteUpdateRefused in self_update.go.
WEBSITE_REFUSALS = {
    "dev_build": "it runs a development build",
    "up_to_date": "it runs the newest release",
    "did_not_start": "this release did not start there before; update it on that computer, or wait for the next release",
    "too_often": "too many tries; wait an hour",
    "busy": "pi-web is being updated or restarted there already; follow it with `server check-update --machine NAME`",
    "not_saved": "not started: pi-web there could not save the record of the update; its disk may be full",
    "pinned": "pi's settings there keep pi-web at one version; run /pi-web update in pi on that computer once",
    "no_service": "no service runs pi-web there, so nothing would start it again; update it on that computer",
    "service_unknown": "it cannot tell whether a service runs pi-web there; update it on that computer",
    "installed_elsewhere": "pi-web there is in a folder that it cannot update itself; update it on that computer",
    "unsupported": "pi-web there cannot update itself with its checks; update it on that computer",
    "sessions_running": UPDATE_RESULTS["sessions_running"],
    "terminal_opened": UPDATE_RESULTS["terminal_opened"],
    "other": "it cannot be updated from here; run /pi-web update in pi on that computer",
}
WEBSITE_RETURN_SECONDS = 300  # a new version gets 2 minutes there, and then time to go back


def _website_status(client):
    try:
        return client.request("GET", "/api/self-update", timeout=30)
    except CtlError as err:
        if err.code == "machine_path_forbidden" or err.http_status == 404:
            raise CtlError(f"{client.machine['name']}: pi-web there is too old to be updated from another computer; "
                           "update it on the website, in Settings → Machines") from err
        raise


def _update_website_computer(client, args):
    """As the update button on the website: that computer finds, checks and installs the release itself."""
    name = client.machine["name"]
    found = _website_release(client, _website_status(client))
    if found.get("refused") == "up_to_date" or not found["hasUpdate"] and not found.get("refused"):
        emit({"machine": name, "result": "up_to_date", "current": found["current"]})
        return
    if found.get("refused"):
        raise CtlError(f"not updated: {name}: {found['note']}")
    names = found.pop("runningSessionNames")
    shown = {**found, "runningSessions": [f"{i} ({names[i]})" if names.get(i) else i for i in found["runningSessions"]]}
    try:
        _require_agreement(args, [found], "nothing was updated: updating")
    except CtlError as err:
        # The names tell the user which sessions they are.
        raise CtlError(f"{err}. Running there: {', '.join(shown['runningSessions']) or 'no session'}") from None
    agreed, agreed_terminals = _ids(args.stop_sessions), _ids(args.end_terminals)
    body = {
        "when": "now",
        "stopSessions": [i for i in found["runningSessions"] if i in agreed],
        "endTerminals": [i for i in found["openTerminals"] if i in agreed_terminals],
    }
    try:
        started = client.request("POST", "/api/self-update", body, timeout=60)
    except CtlError as err:
        if err.http_status == 409:
            # Refused there, with its reason. Something may have started meanwhile.
            raise CtlError(f"not updated: {name}: {WEBSITE_REFUSALS.get(err.code, str(err))}") from err
        if err.code != "machine_unconfirmed" and err.http_status is not None:
            raise
        # The answer got lost: never ask twice. Look whether it began.
        try:
            started = _website_status(client)
        except CtlError:
            raise CtlError(f"{name}: {UNCONFIRMED}") from err
        if (started.get("job") or {}).get("state") in (None, "done"):
            raise CtlError(f"{name}: {UNCONFIRMED}") from err
    print(f"{name}: the update began; pi-web there restarts when it is installed", file=sys.stderr, flush=True)
    job = _follow_website_update(client, started.get("job") or {})
    result = {"machine": name, **{k: job[k] for k in ("result", "from", "to", "version", "startedAt", "finishedAt") if job.get(k)}}
    if job.get("result") in UPDATE_RESULTS:
        result["note"] = UPDATE_RESULTS[job["result"]]
    elif job.get("result") in WEBSITE_REFUSALS:
        result["note"] = WEBSITE_REFUSALS[job["result"]]
    if found.get("backgroundJobs"):
        result["backgroundJobs"] = found["backgroundJobs"]
    emit(result)
    if job.get("result") not in UPDATE_OK:
        raise CtlError(f"not updated: {name}; see `note` above")


def _follow_website_update(client, job):
    """Until that computer says how it ended. It is away while it restarts."""
    shown, lost_at = None, None
    while job.get("state") != "done":
        if job.get("state") and job["state"] != shown:
            shown = job["state"]
            print(f"{client.machine['name']}: {shown}", file=sys.stderr, flush=True)
        _sleep(UPDATE_POLL_SECONDS)
        try:
            job = client.request("GET", "/api/self-update", timeout=30).get("job") or {}
            lost_at = None
        except CtlError as err:
            lost_at = lost_at or time.monotonic()
            if time.monotonic() - lost_at > WEBSITE_RETURN_SECONDS:
                raise CtlError(
                    f"{client.machine['name']} did not come back; look with `server check-update --machine "
                    f"{client.machine['name']}` or on the website"
                ) from err
    return job


def cmd_server_check_update(client, _args):
    if client.machine and client.machine.get("website"):
        found = _website_release(client, _website_status(client))
        found.pop("runningSessionNames")
        emit({"machines": [found]})
        return
    if client.update_targets:
        emit({"machines": _target_versions(client)})
        return
    emit(client.request("POST", "/api/check-update", {}, timeout=40))


def cmd_server_update(client, args):
    _require_yes(args, "updating pi-web")
    if client.machine and client.machine.get("website"):
        _update_website_computer(client, args)
        return
    if client.update_targets:
        _update_machines(client, args)
        return
    emit(client.request("POST", "/api/update", {}, timeout=330))


def cmd_server_auto_update(client, args):
    path = "/api/auto-update"
    try:
        if args.switch:
            emit(client.request("POST", path, {"on": args.switch == "on"}))
        else:
            emit(client.request("GET", path))
    except CtlError as err:
        if err.http_status == 404:
            raise CtlError("this pi-web is too old to update itself; update it first") from err
        raise


def cmd_server_restart(client, args):
    if client.machine:
        _restart_machine(client, args)
        return
    _require_yes(args, "restarting pi-web (it stops every pi-web run, including this session's)")
    emit(client.request("POST", "/api/restart", {}))


def _what_runs(client):
    """What the pi-web here finds out by itself for an added machine (readMachineVersion in machine_update.go)."""
    metrics = client.request("GET", "/api/metrics")
    found = {
        "name": client.machine["name"],
        "canRestart": client.request("GET", "/api/version").get("canRestart"),
        "runningSessions": [w["session_id"] for w in metrics.get("workers") or [] if w.get("state") == "running" and not w.get("survives_restart")],
        "backgroundJobs": metrics.get("background_jobs"),
    }
    if "terminals" in metrics:
        found["openTerminals"] = metrics["terminals"] or []
    return found


def _restart_machine(client, args):
    """Nobody can start pi-web there again from here, and what runs there is not seen here."""
    name = client.machine["name"]
    _require_yes(args, f"restarting pi-web on {name}")
    if client.machine.get("website"):
        found = _what_runs(client)
    else:
        asked = copy.copy(client)
        asked.machine, asked.update_targets = None, [client.machine]
        found = next(iter(_target_versions(asked)), {"error": "removed"})
    # A failed look for a new release does not matter here.
    if found.get("error") not in (None, "", "check_failed"):
        raise CtlError(f"not restarted: {name}: {UPDATE_RESULTS.get(found['error'], found['error'])}")
    if found.get("canRestart") is not True:
        raise CtlError(f"not restarted: nothing says that a service would start pi-web on {name} again; restart it on that machine")
    _require_agreement(args, [found], "not restarted: this")
    answer = client.request("POST", "/api/restart", {})
    emit({**answer, "machine": name, **({"backgroundJobs": found["backgroundJobs"]} if found.get("backgroundJobs") else {})})


def cmd_machine_list(client, _args):
    if client.machine:
        # Only to look: `this` is that machine, and --machine here does not reach the others.
        listed = client.request("GET", "/api/machines")
        this = {"id": None, "name": listed["self"]["name"], "this": True}
        emit({"of": client.machine["name"], "machines": [this] + [{**machine, "this": False} for machine in listed["machines"]]})
        return
    # A headless pi-web refuses to list machines: it uses none.
    machines = [{"id": None, "url": None, "this": True}] if client.headless else client.list_machines()
    info = client.request("GET", "/api/machine-info")
    machines[0].setdefault("name", info.get("hostname"))
    machines[0].update(status="ready" if info.get("piReady") else "pi_not_ready", version=info.get("version"))
    listed = {"machines": machines}
    try:
        website = client.request("GET", "/api/ui/machines", timeout=15, local_cli=True).get("website")
    except CtlError as err:
        # A pi-web from before this has no such path.
        website = None if err.http_status == 404 else {"machines": None, "error": str(err)}
    if website:
        listed["website"] = website
    emit(listed)


def _machine_usage(client, machine):
    """CPU, memory and disk of one entry of list_machines(). What is not known is left out."""
    try:
        usage = client.on_machine(machine).request("GET", "/api/system-usage", timeout=USAGE_TIMEOUT_SECONDS)
    except CtlError as err:
        if err.http_status != 404:
            raise
        raise CtlError(f"{machine['name']} runs a pi-web that cannot tell this; update pi-web there") from err
    return _shown_usage(machine["name"], usage)


def _shown_usage(machine, usage):
    shown = {"machine": machine}
    for field, name, unit, digits in (
        ("cpuPercent", "cpuPercent", 1, 1),
        ("memoryPercent", "memoryPercent", 1, 1),
        ("memoryUsedBytes", "memoryUsedGiB", 2**30, 2),
        ("memoryTotalBytes", "memoryTotalGiB", 2**30, 2),
        ("diskFreeBytes", "diskFreeGiB", 2**30, 2),
        ("diskTotalBytes", "diskTotalGiB", 2**30, 2),
    ):
        value = usage.get(field)
        if isinstance(value, (int, float)):
            shown[name] = round(value / unit, digits)
    # Versions before the fields in bytes send only the two percentages.
    if "memoryPercent" in usage and "memoryTotalBytes" not in usage:
        shown["note"] = "memory in GiB and disk space need a newer pi-web there; update it"
    return shown


def cmd_machine_usage(client, args):
    wanted = (args.target or "this").strip()
    every = wanted.casefold() == "all"
    if client.headless or wanted.casefold() == "this":
        # Not from list_machines(): that waits for the others, and a headless pi-web refuses it.
        name = client.request("GET", "/api/machine-info").get("hostname") or "this"
        this = {"id": None, "name": name, "this": True}
        machines = [this if every else find_machine([this], wanted)]
    else:
        machines = client.list_machines()
        if not every:
            try:
                machines = [find_machine(machines, wanted)]
            except SeveralMachines:
                raise
            except CtlError:
                machine = find_website_machine(client, wanted)
                if machine is None:
                    raise
                machines = [machine]
    if not every:
        emit({"machines": [_machine_usage(client, machines[0])]})
        return

    def ask(machine):
        try:
            return _machine_usage(client, machine), None
        except CtlError as err:
            return None, {"machine": machine["name"], "error": str(err)}

    with ThreadPoolExecutor(max_workers=len(machines)) as pool:
        answers = list(pool.map(ask, machines))
    shown = {"machines": [usage for usage, _ in answers if usage]}
    errors = [error for _, error in answers if error]
    if errors:
        shown["errors"] = errors
    emit(shown)


def _added_machines(client):
    return [machine for machine in client.list_machines() if not machine["this"]]


def cmd_machine_test(client, args):
    machine = find_machine(_added_machines(client), args.target)
    # Without a token the server uses the one it saved for this URL.
    result = client.request("POST", "/api/machines/test", {"url": machine["url"], "token": ""})
    emit({"id": machine["id"], "name": machine["name"], **result})


def _read_machine_token(path):
    # Neither error may repeat the value: someone could pass the token itself.
    try:
        token = (sys.stdin.read() if path == "-" else Path(path).read_text()).strip()
    except (OSError, ValueError):
        raise CtlError("could not read the token file; --token-file takes a path, or - for stdin") from None
    if not token:
        raise CtlError("the token file is empty")
    return token


def _check_machine_name(name, others):
    wanted = name.strip().casefold()
    if not wanted:
        raise CtlError("the name is empty")
    taken = {"all", "this"} | {(m["id"] or "").casefold() for m in others} | {m["name"].casefold() for m in others}
    if wanted in taken:
        raise CtlError(f"{name!r} already means something to --machine; choose another name")


def cmd_machine_add(client, args):
    machines = client.list_machines()
    if args.name is not None:
        _check_machine_name(args.name, machines)
    token = _read_machine_token(args.token_file)
    check = client.request("POST", "/api/machines/test", {"url": args.url, "token": token})
    saved = client.request("POST", "/api/machines", {"url": args.url, "name": args.name or "", "token": token})
    emit({"ok": True, **saved, "status": check.get("status"), "version": check.get("version")})


def cmd_machine_rename(client, args):
    machines = client.list_machines()
    machine = find_machine([m for m in machines if not m["this"]], args.target)
    _check_machine_name(args.name, [m for m in machines if m is not machine])
    emit({"ok": True, **client.request("POST", "/api/machines", {"id": machine["id"], "name": args.name})})


def cmd_machine_remove(client, args):
    _require_yes(args, "removing a machine (its token is forgotten; its sessions stay on it)")
    machine = find_machine(_added_machines(client), args.target)
    client.request("DELETE", _query("/api/machines", id=machine["id"]))
    emit({"ok": True, "removed": machine["name"]})


def _theme_css(args):
    if args.file:
        if args.file == "-":
            return sys.stdin.read()
        try:
            return Path(args.file).read_text()
        except OSError as err:
            raise CtlError(f"could not read {args.file}: {err}") from err
    if args.css:
        return args.css
    raise CtlError("theme CSS is required (--file FILE, --file - for stdin, or --css TEXT)")


def _css_colors(name, css):
    """The colors of a theme's CSS. The website takes nothing else and writes the CSS itself."""
    rule = re.fullmatch(r"""\s*\[data-theme=["']?([a-z0-9-]+)["']?\]\s*\{([^{}]*)\}\s*""", re.sub(r"/\*.*?\*/", " ", css, flags=re.S))
    if not rule or rule.group(1) != name:
        raise CtlError(f'on the website a theme is one rule, [data-theme="{name}"] {{ … }}, with the listed color tokens only')
    colors = {}
    for declaration in filter(None, (part.strip() for part in rule.group(2).split(";"))):
        found = re.fullmatch(r"(--[A-Za-z0-9-]+)\s*:\s*(#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))", declaration)
        if not found:
            raise CtlError(f"on the website every token needs a color like #1e1f24, not: {declaration[:80]}")
        colors[found.group(1)] = found.group(2).lower()
    if not colors:
        raise CtlError("the theme has no colors")
    return colors


def _website_themes(client, args):
    return website_request(client, args, "GET", "/api/ui/themes")


def _change_website_theme(client, args, body):
    return website_request(client, args, "POST", "/api/ui/themes", body)


def _use_theme(client, name):
    listed = client.request("GET", "/api/themes")
    known = (listed.get("builtin") or []) + (listed.get("themes") or [])
    if name not in known:
        raise CtlError(f"unknown theme {name!r}; available: {', '.join(known)}")
    client.request("POST", "/api/settings", {"settings": {"pi-web-theme": name}})
    return name


def cmd_theme_list(client, args):
    if chosen_ui(client, args) == "website":
        listed = _website_themes(client, args)
        active = website_request(client, args, "GET", "/api/ui/settings")["settings"].get("pi-web-theme")
        out = {"ui": "website", "builtin": listed["builtin"], "themes": [t["name"] for t in listed["themes"]], "active": active}
        if active is None:
            out["note"] = "the user has chosen a theme of their own, whose name is not told to computers"
        emit(out)
        return
    emit_of_pages(client, client.request("GET", "/api/themes"))


def cmd_theme_get(client, args):
    if chosen_ui(client, args) == "website":
        for theme in _website_themes(client, args)["themes"]:
            if theme["name"] == args.name:
                lines = "".join(f"  {token}: {color};\n" for token, color in theme["colors"].items())
                emit({"ui": "website", "name": args.name, "css": f'[data-theme="{args.name}"] {{\n{lines}}}\n'})
                return
        raise CtlError(f"pi made no theme {args.name!r} on the website; the user's own can be seen only in the browser")
    emit_of_pages(client, client.request("GET", _query("/api/themes", name=args.name)))


def _save_theme(client, args, create):
    css = _theme_css(args)
    if chosen_ui(client, args) == "website":
        if not create and args.name not in [t["name"] for t in _website_themes(client, args)["themes"]]:
            raise CtlError(f"pi made no theme {args.name!r} on the website; the user's own can be changed only in the browser")
        body = {"action": "save", "name": args.name, "colors": _css_colors(args.name, css), "create": create}
        result = {**_change_website_theme(client, args, body), "ui": "website", "name": args.name}
        if args.use:
            website_request(client, args, "POST", "/api/ui/settings", {"key": "pi-web-theme", "value": args.name})
            result["active"] = args.name
        emit(result)
        return
    body = {"action": "save", "name": args.name, "css": css, "create": create}
    result = client.request("POST", "/api/themes", body)
    if args.use:
        result["active"] = _use_theme(client, args.name)
    emit_of_pages(client, result)


def cmd_theme_add(client, args):
    _save_theme(client, args, create=True)


def cmd_theme_update(client, args):
    _save_theme(client, args, create=False)


def cmd_theme_remove(client, args):
    _require_yes(args, f"removing the theme {args.name!r} (its CSS file is deleted)")
    if chosen_ui(client, args) == "website":
        emit({**_change_website_theme(client, args, {"action": "remove", "name": args.name}), "ui": "website"})
        return
    emit_of_pages(client, client.request("POST", "/api/themes", {"action": "remove", "name": args.name}))


def cmd_theme_use(client, args):
    if chosen_ui(client, args) == "website":
        website_request(client, args, "POST", "/api/ui/settings", {"key": "pi-web-theme", "value": args.name})
        emit({"ok": True, "ui": "website", "active": args.name})
        return
    emit_of_pages(client, {"ok": True, "active": _use_theme(client, args.name)})


def cmd_api(client, args):
    if not args.path.startswith("/"):
        raise CtlError("path must start with / (example: /api/sessions?limit=5)")
    body = None
    if args.json is not None:
        try:
            body = json.loads(args.json)
        except json.JSONDecodeError as err:
            raise CtlError(f"--json is not valid JSON: {err}") from err
    payload = client.request(args.method.upper(), args.path, body, timeout=args.timeout, raw=True)
    try:
        emit(json.loads(payload.decode()))
    except (json.JSONDecodeError, UnicodeDecodeError):
        sys.stdout.write(payload.decode(errors="replace"))


def _add_schedule_write_flags(parser, *, for_update=False):
    parser.add_argument("--name")
    inst = parser.add_argument("--instructions")
    if not for_update:
        inst.required = True
    parser.add_argument("--project", help="Project path (default: current directory; required on another machine)")
    parser.add_argument("--timezone", help="IANA name or alias (sg, jst, utc, pt, et, …)")
    parser.add_argument("--model", help="provider/id")
    parser.add_argument("--thinking")
    parser.add_argument("--hour", type=int, default=9)
    parser.add_argument("--minute", type=int, default=0)
    parser.add_argument("--weekday", default="mon", help="sun-sat or 0-6 (weekly)")
    parser.add_argument("--paused", action="store_true", help="Create disabled / pause on update")
    freq = parser.add_mutually_exclusive_group()
    freq.add_argument("--daily", action="store_const", const="daily", dest="frequency")
    freq.add_argument("--hourly", action="store_const", const="hourly", dest="frequency")
    freq.add_argument("--weekdays", action="store_const", const="weekdays", dest="frequency")
    freq.add_argument("--weekly", action="store_const", const="weekly", dest="frequency")
    freq.add_argument("--manual", action="store_const", const="manual", dest="frequency")
    freq.add_argument("--cron", help="Raw 5-field cron expression")
    freq.add_argument("--every-hours", type=int, dest="every_hours")


def build_parser():
    parser = argparse.ArgumentParser(
        prog="pi-web-ctl",
        description="Call the local pi-web HTTP API: sessions, chat, projects, schedules, notes, settings and more.",
    )
    sub = parser.add_subparsers(dest="group", required=True)

    sched = sub.add_parser("schedule", help="Create and manage pi-web schedules")
    sched_sub = sched.add_subparsers(dest="action", required=True)

    p = sched_sub.add_parser("list")
    p.set_defaults(func=cmd_schedule_list)

    p = sched_sub.add_parser("get")
    p.add_argument("target", help="Schedule id or exact name")
    p.set_defaults(func=cmd_schedule_get)

    p = sched_sub.add_parser("create")
    _add_schedule_write_flags(p)
    p.set_defaults(func=cmd_schedule_create)

    p = sched_sub.add_parser("update")
    p.add_argument("target", help="Schedule id or exact name")
    _add_schedule_write_flags(p, for_update=True)
    p.set_defaults(func=cmd_schedule_update)

    p = sched_sub.add_parser("delete")
    p.add_argument("target")
    p.set_defaults(func=cmd_schedule_delete)

    p = sched_sub.add_parser("enable")
    p.add_argument("target")
    p.set_defaults(func=cmd_schedule_enable)

    p = sched_sub.add_parser("disable")
    p.add_argument("target")
    p.set_defaults(func=cmd_schedule_disable)

    p = sched_sub.add_parser("run")
    p.add_argument("target")
    p.set_defaults(func=cmd_schedule_run)

    p = sched_sub.add_parser("runs")
    p.add_argument("target")
    p.set_defaults(func=cmd_schedule_runs)

    notes = sub.add_parser("notes", help="Read or write the per-project scratchpad")
    notes_sub = notes.add_subparsers(dest="action", required=True)
    notes_project_help = "Project path (default: current directory; required on another machine)"
    p = notes_sub.add_parser("read")
    p.add_argument("--project", help=notes_project_help)
    p.add_argument("--replaced", action="store_true", help="Also the texts that a save without a version replaced, newest first")
    p.set_defaults(func=cmd_notes_read)
    p = notes_sub.add_parser("append")
    p.add_argument("--text", required=True)
    p.add_argument("--project", help=notes_project_help)
    p.set_defaults(func=cmd_notes_append)
    p = notes_sub.add_parser("replace")
    p.add_argument("--text", required=True)
    p.add_argument("--version", help="Required: the version `notes read` printed with the text this is based on")
    p.add_argument("--project", help=notes_project_help)
    p.set_defaults(func=cmd_notes_replace)

    settings = sub.add_parser("settings", help="Read or change pi-web settings")
    _add_ui_option(settings)
    settings_sub = settings.add_subparsers(dest="action", required=True)
    p = settings_sub.add_parser("get")
    p.add_argument("key", nargs="?", help="Alias or storage key")
    p.set_defaults(func=cmd_settings_get)
    p = settings_sub.add_parser("set")
    p.add_argument("key")
    p.add_argument("value")
    p.set_defaults(func=cmd_settings_set)


    session_help = "`current`, a .jsonl id, a UUID (or its first characters) or a session name"

    def message_flags(p):
        p.add_argument("--message", help="Prompt text")
        p.add_argument("--message-file", help="Read the prompt from a file (- for stdin)")
        p.add_argument("--image", action="append", help="Attach an image file (repeatable)")

    def group(name, help_text):
        return sub.add_parser(name, help=help_text).add_subparsers(dest="action", required=True)

    def command(parent, name, func, help_text, target=True, **defaults):
        p = parent.add_parser(name, help=help_text)
        if target:
            p.add_argument("target", help=session_help)
        p.set_defaults(func=func, **defaults)
        return p

    session = group("session", "List, read, create, rename, chat with and manage sessions")
    p = command(session, "list", cmd_session_list, "Sessions, most recently active first", target=False)
    p.add_argument("--project", help="Only this project path (default: every project shown in the sidebar)")
    p.add_argument("--query", help="Match name, project, model or UUID")
    p.add_argument("--limit", type=int, default=20)
    p.add_argument("--offset", type=int)
    command(session, "get", cmd_session_get, "Name, project, model, entry count, run state and URL")
    p = command(session, "read", cmd_session_read, "Print the conversation as text")
    p.add_argument("--last", type=int, default=20, help="How many of the newest lines to show")
    p.add_argument("--all", action="store_true", help="The whole session")
    p.add_argument("--tools", action="store_true", help="Include tool arguments and tool results")
    p.add_argument("--max-chars", type=int, default=2000, help="Clip each block (0 = no clipping)")
    p.add_argument("--json", action="store_true", help="Raw entries")

    def new_session_flags(p):
        p.add_argument("--project", help="Working directory (default: current directory; required on another machine)")
        p.add_argument("--name")
        p.add_argument("--model", help="provider/id")
        p.add_argument("--thinking", help="off, minimal, low, medium, high, xhigh")
        p.add_argument("--like", metavar="SESSION", help="Copy model and thinking level from this session")
        message_flags(p)

    p = command(session, "new", cmd_session_new, "Create a session, optionally named and started", target=False, swarm=False)
    new_session_flags(p)
    p.add_argument("--wait", action="store_true", help="Block until its first run ends and print the reply")
    p.add_argument("--timeout", type=int, default=600, help="Seconds --wait may take")
    p = command(session, "rename", cmd_session_rename, "Set the session name")
    p.add_argument("name")
    p = command(session, "send", cmd_session_send, "Send a prompt to a session")
    message_flags(p)
    p.add_argument("--wait", action="store_true", help="Block until the run ends and print its reply")
    p.add_argument("--timeout", type=int, default=600, help="Seconds --wait may take")
    p.add_argument("--queue", action="store_true", help="Queue it behind the current run")
    command(session, "cancel", cmd_session_cancel, "Stop the running turn")
    p = command(session, "compact", cmd_session_compact, "Compact the session's context")
    p.add_argument("--instructions", help="What the summary should keep")
    command(session, "status", cmd_session_status, "Run state, model and thinking level")
    p = command(session, "model", cmd_session_model, "Switch the model")
    p.add_argument("model", help="provider/id")
    p = command(session, "thinking", cmd_session_thinking, "Switch the thinking level")
    p.add_argument("level")
    command(session, "commands", cmd_session_commands, "Slash commands the session offers")
    p = command(session, "fork", cmd_session_fork, "New session from the history up to one entry")
    p.add_argument("--entry", required=True, help="Entry id to fork at")
    p = command(session, "clone", cmd_session_clone, "New session with the same history")
    p.add_argument("--leaf", help="Entry id ending the branch to copy (default: the last entry)")
    p = command(session, "label", cmd_session_label, "Label (bookmark) an entry; an empty label clears it")
    p.add_argument("--entry", required=True)
    p.add_argument("--label", default="")
    command(session, "archive", cmd_session_archive, "Move the session to the archive")
    command(session, "unarchive", cmd_session_unarchive, "Restore an archived session")
    p = command(session, "delete", cmd_session_delete, "Delete the session file permanently")
    p.add_argument("--archived", action="store_true", help="The session is in the archive")
    p.add_argument("--yes", action="store_true", help="Required: the user confirmed")
    p = command(session, "download", cmd_session_download, "Save the raw JSONL")
    p.add_argument("--output", required=True)
    command(session, "git", cmd_session_git, "Branch and pull request of the session's directory")
    command(session, "diff", cmd_session_diff, "Uncommitted diff of the session's directory")
    p = command(session, "rename-branch", cmd_session_rename_branch, "Rename the checked-out git branch")
    p.add_argument("name")
    p = command(session, "files", cmd_session_files, "Files under the session's directory")
    p.add_argument("--query", default="")

    swarm = group("swarm", "The sessions that a session started")
    new_session_flags(command(swarm, "add", cmd_session_new, "Like session new, but only into the swarm of this session", target=False, swarm=True))
    p = swarm.add_parser("status", help="Every session of the swarm, and how many it may have")
    p.add_argument("target", nargs="?", default="current", help=session_help)
    p.set_defaults(func=cmd_swarm_status)
    for name, text in (
        ("pause", "Stop every session of the swarm at the end of its step, and start nothing. Only the user can resume"),
        ("stop", "The same, but at once, also in the middle of a command"),
    ):
        p = swarm.add_parser(name, help=text)
        p.add_argument("target", nargs="?", default="current", help="Any session of the swarm: " + session_help)
        p.set_defaults(func=cmd_swarm_stop, how=name)
    p = swarm.add_parser("reports", help="Whether a session gets the last answer of each one that it started. Each report makes it run once")
    p.add_argument("state", nargs="?", choices=("on", "off"))
    p.add_argument("--session", dest="target", default="current", help="Any session of the swarm: " + session_help)
    p.set_defaults(func=cmd_swarm_reports)

    queue = group("queue", "Messages queued behind a session's current run")
    command(queue, "list", cmd_queue_list, "Queued messages and the paused flag")
    p = command(queue, "add", cmd_session_send, "Queue a message", queue=True, wait=False)
    message_flags(p)
    for name, func, help_text in (
        ("remove", cmd_queue_remove, "Drop a queued message"),
        ("take", cmd_queue_take, "Remove a queued message and print it"),
    ):
        p = command(queue, name, func, help_text)
        p.add_argument("position", type=int)
    command(queue, "pause", cmd_queue_pause, "Hold the queue", paused=True)
    command(queue, "resume", cmd_queue_pause, "Release the queue", paused=False)

    project = group("project", "Projects in the sidebar")
    p = command(project, "list", cmd_project_list, "Projects with session counts and running sessions", target=False)
    p.add_argument("--filtered", action="store_true", help="Only what the sidebar shows")
    p.add_argument("--limit", type=int)
    p.add_argument("--offset", type=int)
    command(project, "recent", cmd_project_recent, "Recently used directories", target=False)
    for name, action, help_text in (
        ("add", "register", "Add a directory as a project, even before it has sessions"),
        ("remove", "remove", "Forget a project (its sessions stay on disk)"),
        ("enable", "enable", "Show a project in the sidebar"),
        ("hide", "hide", "Hide a project from the sidebar; the others stay, also when the filter was off"),
        ("disable", "disable", "Uncheck a project: hidden only while the filter is on"),
    ):
        p = command(project, name, cmd_project_update, help_text, target=False, project_action=action)
        p.add_argument("path")
    for name, help_text in (("enable-all", "Show every project"), ("disable-all", "Hide every project")):
        command(project, name, cmd_project_bulk, help_text, target=False, project_action=name)
    p = command(project, "filter", cmd_project_filter, "Turn the sidebar project filter on or off", target=False)
    p.add_argument("state", choices=("on", "off"))
    for name, help_text in (("archive", "Archive every session of a project"), ("unarchive", "Restore them")):
        p = command(project, name, cmd_project_archive, help_text, target=False, archive_action=name)
        p.add_argument("path")
    p = command(project, "delete", cmd_project_delete, "Delete every session of a project", target=False)
    p.add_argument("path")
    p.add_argument("--archived", action="store_true", help="Delete the archived sessions")
    p.add_argument("--yes", action="store_true", help="Required: the user confirmed")

    archive = group("archive", "Archived sessions")
    command(archive, "list", cmd_archive_list, "Archived sessions by project", target=False)

    annotation = group("annotation", "Highlights and comments on a session transcript")
    command(annotation, "list", cmd_annotation_list, "Annotations of a session")
    p = command(annotation, "add", cmd_annotation_add, "Annotate a span of an entry")
    p.add_argument("--anchor", required=True, help="Element id: entry-<entryId> or artifact-<id>")
    p.add_argument("--start", type=int, required=True, help="Start character offset")
    p.add_argument("--end", type=int, required=True, help="End character offset")
    p.add_argument("--text", default="", help="The comment")
    p.add_argument("--original", help="The highlighted text")
    p.add_argument("--kind", default="comment")
    p = command(annotation, "delete", cmd_annotation_delete, "Remove an annotation")
    p.add_argument("id")

    review = group("review", "Review comments on a session's working-tree diff")
    command(review, "list", cmd_review_list, "Review comments of a session")
    p = command(review, "add", cmd_review_add, "Comment on a line range of the diff")
    p.add_argument("--file", required=True)
    p.add_argument("--line", type=int, required=True)
    p.add_argument("--end-line", type=int)
    p.add_argument("--side", choices=("new", "old"), default="new")
    p.add_argument("--body", required=True)
    p = command(review, "delete", cmd_review_delete, "Remove a review comment")
    p.add_argument("id")

    btw = group("btw", "Side chats (btw)")
    p = command(btw, "get", cmd_btw_get, "The active side chat of a session", target=False)
    p.add_argument("--parent", metavar="SESSION")
    p = command(btw, "new", cmd_btw_new, "Start a fresh side chat", target=False)
    p.add_argument("--parent", metavar="SESSION")
    p.add_argument("--project", help="Working directory (default: current directory; required on another machine)")

    models = group("models", "Models pi can use")
    p = command(models, "list", cmd_models_list, "Available models as provider/id", target=False)
    p.add_argument("--refresh", action="store_true")
    p.add_argument("--full", action="store_true", help="Every field pi reports")

    default_model = group("default-model", "The model and thinking level pi starts new sessions with")
    command(default_model, "get", cmd_default_model_get, "The saved defaults; empty means not set", target=False)
    p = command(default_model, "set", cmd_default_model_set, "Change the defaults", target=False)
    p.add_argument("model", nargs="?", help='provider/id; "" removes the default')
    p.add_argument("--thinking", help='off, minimal, low, medium, high, xhigh, max; "" removes the default')

    machine = group("machine", "The other machines this pi-web can use")
    command(machine, "list", cmd_machine_list, "This computer, the added machines and those of the website account, with status", target=False)
    p = command(machine, "usage", cmd_machine_usage, "CPU, memory and free disk space", target=False)
    p.add_argument("target", metavar="NAME", nargs="?", help="Name or id, or `all` (default: this computer)")
    p = command(machine, "test", cmd_machine_test, "Check the connection to a machine", target=False)
    p.add_argument("target", metavar="NAME", help="Name or id")
    p = command(machine, "add", cmd_machine_add, "Let this pi-web use another machine", target=False)
    p.add_argument("--url", required=True, help="https://machine.tailnet.ts.net[:port]")
    p.add_argument("--name", help="Default: its Tailscale name")
    p.add_argument("--token-file", required=True, help="File holding that machine's PI_WEB_TOKEN (- for stdin)")
    p = command(machine, "rename", cmd_machine_rename, "Change a machine's name; its id stays", target=False)
    p.add_argument("target", metavar="NAME", help="Name or id")
    p.add_argument("name", metavar="NEWNAME")
    p = command(machine, "remove", cmd_machine_remove, "Forget a machine; its sessions stay on it", target=False)
    p.add_argument("target", metavar="NAME", help="Name or id")
    p.add_argument("--yes", action="store_true", help="Required: the user confirmed")

    server = group("server", "The pi-web server itself")
    command(server, "status", cmd_server_status, "Address and version of the running server", target=False)
    for name, path, help_text in (
        ("version", "/api/version", "Installed and latest version"),
        ("metrics", "/api/metrics", "Process and worker resource usage"),
        ("sounds", "/api/sounds", "Available notification sounds"),
    ):
        command(server, name, cmd_server_get, help_text, target=False, server_path=path)
    command(server, "check-update", cmd_server_check_update, "Look for a newer release now", target=False)
    for name, func, help_text in (
        ("update", cmd_server_update, "Install the latest release"),
        ("restart", cmd_server_restart, "Restart the server"),
    ):
        p = command(server, name, func, help_text, target=False)
        p.add_argument("--yes", action="store_true", help="Required: the user confirmed")
        p.add_argument("--stop-sessions", metavar="ID,ID", help="With --machine: ids of the running sessions the user agreed to stop")
        p.add_argument("--end-terminals", metavar="ID,ID", help="With --machine: ids of the open terminals the user agreed to end")
    p = command(
        server, "auto-update", cmd_server_auto_update,
        "Whether pi-web updates itself at night, and how that went last", target=False,
    )
    p.add_argument("switch", nargs="?", choices=("on", "off"), help="Switch it on or off; without it only show")
    command(server, "update-status", cmd_server_update_status, "How the last update of machines went", target=False)

    theme = sub.add_parser("theme", help="List, add, edit, remove and switch color themes")
    _add_ui_option(theme)
    theme_sub = theme.add_subparsers(dest="action", required=True)
    p = theme_sub.add_parser("list", help="Built-in themes, your themes, and the active one")
    p.set_defaults(func=cmd_theme_list)
    p = theme_sub.add_parser("get", help="Print one of your themes' CSS")
    p.add_argument("name")
    p.set_defaults(func=cmd_theme_get)
    for action, func, text in (
        ("add", cmd_theme_add, "Add a new theme"),
        ("update", cmd_theme_update, "Replace the CSS of one of your themes"),
    ):
        p = theme_sub.add_parser(action, help=text)
        p.add_argument("name", help="Lowercase letters, digits and hyphens")
        p.add_argument("--file", help="CSS file to read (- for stdin)")
        p.add_argument("--css", help="CSS text")
        p.add_argument("--use", action="store_true", help="Switch to the theme after saving")
        p.set_defaults(func=func)
    p = theme_sub.add_parser("remove", help="Delete one of your themes")
    p.add_argument("name")
    p.add_argument("--yes", action="store_true", help="Required: the user confirmed")
    p.set_defaults(func=cmd_theme_remove)
    p = theme_sub.add_parser("use", help="Switch to a built-in theme or one of yours")
    p.add_argument("name")
    p.set_defaults(func=cmd_theme_use)

    p = sub.add_parser("api", help="Call any endpoint directly")
    p.add_argument("method", help="GET, POST, PUT, PATCH or DELETE")
    p.add_argument("path", help="Path with its query, e.g. /api/sessions?limit=5")
    p.add_argument("--json", help="JSON request body")
    p.add_argument("--timeout", type=int, default=60)
    p.set_defaults(func=cmd_api)

    machine_help = "Run on this machine (name or id); `all` with `session list`, `project list`, `server update` and `server check-update`"
    parser.add_argument("--machine", metavar="NAME", help=machine_help)
    _add_machine_option_below(parser, machine_help)
    _add_ui_option_below(settings)
    _add_ui_option_below(theme)
    return parser


UI_HELP = "Whose pages: `this` pi-web, the piremotecontrol `website`, or those the message came from (default)"


def _add_ui_option(parser):
    parser.add_argument("--ui", choices=("auto", "this", "website"), default="auto", help=UI_HELP)


def _add_ui_option_below(parser):
    for action in parser._actions:
        if isinstance(action, argparse._SubParsersAction):
            for subparser in action.choices.values():
                # SUPPRESS: as with --machine.
                subparser.add_argument("--ui", choices=("auto", "this", "website"), default=argparse.SUPPRESS, help=UI_HELP)


def _add_machine_option_below(parser, help_text):
    for action in parser._actions:
        if isinstance(action, argparse._SubParsersAction):
            for subparser in action.choices.values():
                # SUPPRESS: an option not given here must not erase one given earlier.
                subparser.add_argument("--machine", metavar="NAME", default=argparse.SUPPRESS, help=help_text)
                _add_machine_option_below(subparser, help_text)


def main(argv=None, client=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        if client is None:
            client = Client()
            client.ensure_running()
        if args.machine is not None:
            client = select_machine(client, args)
        args.func(client, args)
    except CtlError as err:
        print(err, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
