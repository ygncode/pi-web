#!/usr/bin/env python3
"""Unit tests for pi_web.py. Uses a fake urlopen — does not start pi-web."""

import io
import json
import re
import sys
import tempfile
import threading
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pi_web


class FakeResponse:
    def __init__(self, body, status=200):
        if isinstance(body, str):
            body = body.encode()
        self._body = body
        self.status = status

    def read(self):
        return self._body

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


class FakeHTTPError(urllib.error.HTTPError):
    def __init__(self, code, body):
        super().__init__("http://127.0.0.1/x", code, "err", hdrs=None, fp=io.BytesIO(body.encode()))


class TestDiscover(unittest.TestCase):
    def test_loopback_uses_state_port(self):
        url = pi_web.discover_base_url(state={"port": "31416", "host": "100.64.0.1"})
        self.assertEqual(url, "http://127.0.0.1:31416")

    def test_missing_state_defaults_port(self):
        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            url = pi_web.discover_base_url(env=env, homedir=tmp)
            self.assertEqual(url, "http://127.0.0.1:31415")

    def test_reads_state_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            path = Path(tmp) / "pi-web" / "pi-web-state.json"
            path.parent.mkdir()
            path.write_text(json.dumps({"port": "9999", "host": "127.0.0.1"}))
            url = pi_web.discover_base_url(env=env)
            self.assertEqual(url, "http://127.0.0.1:9999")

    def test_ignores_dev_state_filename(self):
        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            web = Path(tmp) / "pi-web"
            web.mkdir()
            (web / "pi-web-state-dev.json").write_text(json.dumps({"port": "31416"}))
            (web / "pi-web-state.json").write_text(json.dumps({"port": "31415"}))
            url = pi_web.discover_base_url(env=env)
            self.assertEqual(url, "http://127.0.0.1:31415")


class TestToken(unittest.TestCase):
    def test_env_wins(self):
        with tempfile.TemporaryDirectory() as tmp:
            env_file = Path(tmp) / ".config" / "pi-web"
            env_file.mkdir(parents=True)
            (env_file / "env").write_text("PI_WEB_TOKEN=fromfile\n")
            token = pi_web.read_token(env={"PI_WEB_TOKEN": "fromenv"}, homedir=tmp)
            self.assertEqual(token, "fromenv")

    def test_reads_env_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            env_file = Path(tmp) / ".config" / "pi-web"
            env_file.mkdir(parents=True)
            (env_file / "env").write_text("PATH=/bin\nPI_WEB_TOKEN=secret\n")
            token = pi_web.read_token(env={}, homedir=tmp)
            self.assertEqual(token, "secret")

    def test_headers_use_x_pi_token_not_query(self):
        headers = pi_web.request_headers("secret")
        self.assertEqual(headers["X-Pi-Token"], "secret")
        self.assertNotIn("token", headers.get("Accept", "").lower())


class TestTimezoneAndCron(unittest.TestCase):
    def test_sg_alias(self):
        self.assertEqual(pi_web.resolve_timezone("sg"), "Asia/Singapore")
        self.assertEqual(pi_web.resolve_timezone("SGT"), "Asia/Singapore")
        self.assertEqual(pi_web.resolve_timezone("singapore"), "Asia/Singapore")

    def test_iana_passthrough(self):
        self.assertEqual(pi_web.resolve_timezone("Asia/Singapore"), "Asia/Singapore")

    def test_empty_timezone(self):
        self.assertEqual(pi_web.resolve_timezone(""), "")
        self.assertEqual(pi_web.resolve_timezone(None), "")

    def test_invalid_timezone(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            pi_web.resolve_timezone("not-a-zone")
        self.assertIn("unknown timezone", str(ctx.exception))
        self.assertIn("sg", str(ctx.exception))

    def test_build_cron_matches_js(self):
        self.assertEqual(pi_web.build_cron("manual"), "")
        self.assertEqual(pi_web.build_cron("hourly", minute=30), "30 * * * *")
        self.assertEqual(pi_web.build_cron("daily", minute=5, hour=9), "5 9 * * *")
        self.assertEqual(pi_web.build_cron("weekdays", minute=0, hour=8), "0 8 * * 1-5")
        self.assertEqual(pi_web.build_cron("weekly", minute=0, hour=17, weekday=5), "0 17 * * 5")
        self.assertEqual(pi_web.build_cron("every-hours", every_hours=2), "0 */2 * * *")

    def test_build_cron_clamps(self):
        self.assertEqual(pi_web.build_cron("daily", minute=99, hour=40), "59 23 * * *")

    def test_weekday_names(self):
        self.assertEqual(pi_web.parse_weekday("mon"), 1)
        self.assertEqual(pi_web.parse_weekday("Sunday"), 0)
        self.assertEqual(pi_web.parse_weekday("5"), 5)

    def test_default_name(self):
        self.assertEqual(pi_web.default_name("Summarize inbox"), "Summarize inbox")
        self.assertEqual(pi_web.default_name(""), "Scheduled task")
        long_name = "x" * 80
        self.assertEqual(len(pi_web.default_name(long_name)), 60)


class TestClientRequest(unittest.TestCase):
    def test_sends_token_header_not_query(self):
        captured = []

        def fake_urlopen(req, timeout=None):
            captured.append(req)
            return FakeResponse(json.dumps({"schedules": []}))

        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp, "PI_WEB_TOKEN": "s3cret"}
            client = pi_web.Client(env=env, homedir=tmp, urlopen=fake_urlopen)
            client.request("GET", "/api/schedules")

        req = captured[0]
        self.assertEqual(req.full_url, "http://127.0.0.1:31415/api/schedules")
        self.assertNotIn("token=", req.full_url)
        sent = {k.lower(): v for k, v in req.header_items()}
        self.assertEqual(sent.get("x-pi-token"), "s3cret")

    def test_proof_sent_only_for_a_local_cli_request(self):
        captured = []

        def fake_urlopen(req, timeout=None):
            captured.append({k.lower(): v for k, v in req.header_items()})
            return FakeResponse("{}")

        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            key_file = pi_web.state_path(env=env).with_name("local-cli-key")
            key_file.parent.mkdir()
            key_file.write_text("a" * 64)
            client = pi_web.Client(env=env, urlopen=fake_urlopen)
            client.request("GET", "/api/ui/machines", local_cli=True)
            client.request("GET", "/api/ui/machines")
            client.base_url = "http://127.0.0.1:31415@other.test"
            with self.assertRaises(pi_web.CtlError):
                client.request("GET", "/api/ui/machines", local_cli=True)

        self.assertTrue(captured[0].get("x-pi-local-cli") == "a" * 64)
        self.assertNotIn("x-pi-local-cli", captured[1])
        self.assertEqual(len(captured), 2)

    def test_health_failure_message(self):
        def fake_urlopen(req, timeout=None):
            raise OSError("connection refused")

        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            client = pi_web.Client(env=env, homedir=tmp, urlopen=fake_urlopen)
            with self.assertRaises(pi_web.CtlError) as ctx:
                client.ensure_running()
        self.assertIn("not running", str(ctx.exception))
        self.assertIn("/pi-web start", str(ctx.exception))

    def test_api_error_uses_json_error_field(self):
        def fake_urlopen(req, timeout=None):
            raise FakeHTTPError(400, json.dumps({"error": "name is required"}))

        with tempfile.TemporaryDirectory() as tmp:
            env = {"PI_CODING_AGENT_DIR": tmp}
            client = pi_web.Client(env=env, homedir=tmp, urlopen=fake_urlopen)
            with self.assertRaises(pi_web.CtlError) as ctx:
                client.request("POST", "/api/schedules", {"name": ""})
        self.assertEqual(str(ctx.exception), "name is required")


class TestScheduleCommands(unittest.TestCase):
    def setUp(self):
        self.calls = []
        self.responses = {}

        def fake_urlopen(req, timeout=None):
            self.calls.append((req.get_method(), req.full_url, req.data))
            key = (req.get_method(), req.full_url.split("?", 1)[0])
            body = self.responses.get(key) or self.responses.get(req.get_method())
            if body is None:
                body = {"ok": True}
            return FakeResponse(json.dumps(body))

        self.tmp = tempfile.TemporaryDirectory()
        env = {"PI_CODING_AGENT_DIR": self.tmp.name}
        self.client = pi_web.Client(env=env, homedir=self.tmp.name, urlopen=fake_urlopen)

    def tearDown(self):
        self.tmp.cleanup()

    def test_create_daily_sg(self):
        self.responses["POST"] = {
            "schedule": {
                "id": "abc",
                "name": "Inbox",
                "cronExpr": "0 2 * * *",
                "timezone": "Asia/Singapore",
                "nextRunAt": "2026-09-18T18:00:00Z",
            }
        }
        buf = io.StringIO()
        args = pi_web.build_parser().parse_args(
            [
                "schedule",
                "create",
                "--name",
                "Inbox",
                "--instructions",
                "Summarize inbox",
                "--daily",
                "--hour",
                "2",
                "--minute",
                "0",
                "--timezone",
                "sg",
                "--project",
                "/tmp/assistant",
            ]
        )
        with patch("sys.stdout", buf):
            args.func(self.client, args)
        method, url, data = self.calls[0]
        self.assertEqual(method, "POST")
        self.assertTrue(url.endswith("/api/schedules"))
        payload = json.loads(data.decode())
        self.assertEqual(payload["cronExpr"], "0 2 * * *")
        self.assertEqual(payload["timezone"], "Asia/Singapore")
        self.assertEqual(payload["projectPath"], "/tmp/assistant")
        self.assertEqual(payload["name"], "Inbox")
        self.assertIn("abc", buf.getvalue())

    def test_create_defaults_name_from_instructions(self):
        self.responses["POST"] = {"schedule": {"id": "x", "name": "Do the thing"}}
        args = pi_web.build_parser().parse_args(
            ["schedule", "create", "--instructions", "Do the thing", "--manual", "--project", "/p"]
        )
        with patch("sys.stdout", io.StringIO()):
            args.func(self.client, args)
        payload = json.loads(self.calls[0][2].decode())
        self.assertEqual(payload["name"], "Do the thing")
        self.assertEqual(payload["cronExpr"], "")

    def test_delete_matches_by_name(self):
        self.responses[("GET", "http://127.0.0.1:31415/api/schedules")] = {
            "schedules": [{"id": "id-1", "name": "Inbox"}]
        }
        self.responses["DELETE"] = {"ok": True}
        args = pi_web.build_parser().parse_args(["schedule", "delete", "Inbox"])
        with patch("sys.stdout", io.StringIO()):
            args.func(self.client, args)
        methods = [c[0] for c in self.calls]
        self.assertIn("DELETE", methods)
        delete = [c for c in self.calls if c[0] == "DELETE"][0]
        self.assertIn("id=id-1", delete[1])

    def test_ambiguous_name(self):
        self.responses[("GET", "http://127.0.0.1:31415/api/schedules")] = {
            "schedules": [
                {"id": "a", "name": "Inbox"},
                {"id": "b", "name": "Inbox"},
            ]
        }
        args = pi_web.build_parser().parse_args(["schedule", "get", "Inbox"])
        with self.assertRaises(pi_web.CtlError) as ctx:
            args.func(self.client, args)
        self.assertIn("multiple schedules", str(ctx.exception))

    def test_split_model(self):
        self.assertEqual(pi_web.split_model("anthropic/claude"), ("anthropic", "claude"))
        with self.assertRaises(pi_web.CtlError):
            pi_web.split_model("claude")


class TestNotesAndSettings(unittest.TestCase):
    def test_notes_append_separator(self):
        self.assertEqual(pi_web.notes_append_chunk("old", "new"), "\n\nnew")
        self.assertEqual(pi_web.notes_append_chunk("", "new"), "new")
        self.assertEqual(pi_web.notes_append_chunk("   ", "new"), "new")

    def test_setting_aliases(self):
        self.assertEqual(pi_web.resolve_setting_key("theme"), "pi-web-theme")
        self.assertEqual(pi_web.resolve_setting_key("pi-web-theme"), "pi-web-theme")
        self.assertEqual(pi_web.resolve_setting_key("home-view"), "pi-web:v1:home-view")
        with self.assertRaises(pi_web.CtlError) as ctx:
            pi_web.resolve_setting_key("nope")
        self.assertIn("unknown setting", str(ctx.exception))

    def test_bool_coerce(self):
        self.assertEqual(pi_web.coerce_setting_value("pi-web:v1:auto-title:enabled", "off"), "false")
        self.assertEqual(pi_web.coerce_setting_value("pi-web:v1:auto-title:enabled", "on"), "true")
        self.assertEqual(pi_web.coerce_setting_value("pi-web-theme", "nord"), "nord")
        self.assertEqual(pi_web.coerce_setting_value(pi_web.resolve_setting_key("activity"), "off"), "false")

    def test_notes_append_posts_mode(self):
        calls = []

        def fake_urlopen(req, timeout=None):
            calls.append((req.get_method(), req.full_url, req.data))
            if req.get_method() == "GET":
                return FakeResponse(json.dumps({"content": "existing"}))
            return FakeResponse(json.dumps({"ok": True, "content": "existing\n\nmore"}))

        with tempfile.TemporaryDirectory() as tmp:
            client = pi_web.Client(
                env={"PI_CODING_AGENT_DIR": tmp},
                homedir=tmp,
                urlopen=fake_urlopen,
            )
            args = pi_web.build_parser().parse_args(
                ["notes", "append", "--text", "more", "--project", "/p"]
            )
            with patch("sys.stdout", io.StringIO()):
                args.func(client, args)
        post = [c for c in calls if c[0] == "POST"][0]
        payload = json.loads(post[2].decode())
        self.assertEqual(payload["mode"], "append")
        self.assertEqual(payload["content"], "\n\nmore")
        self.assertEqual(payload["project"], "/p")

    def test_settings_set_uses_alias(self):
        calls = []

        def fake_urlopen(req, timeout=None):
            calls.append((req.get_method(), req.full_url, req.data))
            return FakeResponse(json.dumps({"ok": True, "settings": {"pi-web-theme": "nord"}}))

        with tempfile.TemporaryDirectory() as tmp:
            client = pi_web.Client(
                env={"PI_CODING_AGENT_DIR": tmp},
                homedir=tmp,
                urlopen=fake_urlopen,
            )
            args = pi_web.build_parser().parse_args(["settings", "set", "theme", "nord", "--ui", "this"])
            with patch("sys.stdout", io.StringIO()):
                args.func(client, args)
        payload = json.loads(calls[0][2].decode())
        self.assertEqual(payload, {"settings": {"pi-web-theme": "nord"}})


def summary(uuid, name):
    return {"ID": f"2026-01-01T00-00-00.000Z_{uuid}.jsonl", "SessionUUID": uuid, "Name": name}


class RoutedClientTestCase(unittest.TestCase):
    """A Client whose urlopen answers from self.routes: (method, path) -> body or callable."""

    def setUp(self):
        self.calls = []
        self.routes = {("GET", "/api/ui"): {"ui": "this"}}

        def fake_urlopen(req, timeout=None):
            path = req.full_url.split("://", 1)[1].split("/", 1)[1]
            path = "/" + path.split("?", 1)[0]
            self.calls.append((req.get_method(), req.full_url, req.data, dict(req.header_items())))
            body = self.routes.get((req.get_method(), path), {"ok": True})
            if callable(body):
                body = body()
            return FakeResponse(body if isinstance(body, bytes) else json.dumps(body))

        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.env = {
            "PI_CODING_AGENT_DIR": self.tmp.name,
            "PI_SESSION_FILE": "/agent/sessions/--p--/2026-01-01T00-00-00.000Z_cur.jsonl",
        }
        self.client = pi_web.Client(env=self.env, homedir=self.tmp.name, urlopen=fake_urlopen)

    def run_cli(self, *argv):
        args = pi_web.build_parser().parse_args(list(argv))
        buf = io.StringIO()
        with patch("sys.stdout", buf):
            args.func(self.client, args)
        return buf.getvalue()

    def sent(self, method, path_part):
        return [c for c in self.calls if c[0] == method and path_part in c[1]]


class TestNotesVersions(RoutedClientTestCase):
    # The version of "a", as scratchpad_test.go has it.
    VERSION_OF_A = "ca978112ca1bbdca"

    def replace(self, *argv):
        return self.run_cli("notes", "replace", "--project", "/p", "--text", "new", *argv)

    def test_read_prints_the_version(self):
        self.routes[("GET", "/api/scratchpad")] = {"content": "a", "version": "from the server"}
        self.assertEqual(json.loads(self.run_cli("notes", "read", "--project", "/p"))["version"], "from the server")
        # An older pi-web sends none.
        self.routes[("GET", "/api/scratchpad")] = {"content": "a"}
        self.assertEqual(json.loads(self.run_cli("notes", "read", "--project", "/p"))["version"], self.VERSION_OF_A)

    def test_replace_passes_the_version_on(self):
        self.routes[("GET", "/api/scratchpad")] = {"content": "a", "version": self.VERSION_OF_A}
        self.replace("--version", self.VERSION_OF_A)
        (post,) = self.sent("POST", "/api/scratchpad")
        self.assertEqual(
            json.loads(post[2]),
            {"project": "/p", "content": "new", "mode": "replace", "version": self.VERSION_OF_A},
        )

    def test_replace_refuses_an_old_or_missing_version(self):
        # Without versions in the answer: an older pi-web, which would overwrite.
        self.routes[("GET", "/api/scratchpad")] = {"content": "changed by the user"}
        for argv, want in (((), "needs --version"), (("--version", self.VERSION_OF_A), "nothing was saved")):
            with self.subTest(argv=argv):
                with self.assertRaises(pi_web.CtlError) as ctx:
                    self.replace(*argv)
                self.assertIn(want, str(ctx.exception))
                self.assertIn("notes read", str(ctx.exception))
        self.assertEqual(self.sent("POST", "/api/scratchpad"), [])

    def test_replace_that_the_server_refuses(self):
        def refuse():
            raise FakeHTTPError(409, json.dumps({"error": "the notes have changed", "content": "newer"}))

        self.routes[("GET", "/api/scratchpad")] = {"content": "a", "version": self.VERSION_OF_A}
        self.routes[("POST", "/api/scratchpad")] = refuse
        with self.assertRaises(pi_web.CtlError) as ctx:
            self.replace("--version", self.VERSION_OF_A)
        self.assertIn("the notes have changed", str(ctx.exception))
        self.assertIn("notes read", str(ctx.exception))

    def test_replaced_texts(self):
        self.routes[("GET", "/api/scratchpad")] = {"content": "a", "version": "v", "replaced": [{"content": "old"}]}
        got = json.loads(self.run_cli("notes", "read", "--project", "/p", "--replaced"))
        self.assertEqual(got["replaced"], [{"content": "old"}])
        self.assertIn("replaced=1", self.calls[-1][1])
        self.routes[("GET", "/api/scratchpad")] = {"content": "a"}
        with self.assertRaises(pi_web.CtlError):
            self.run_cli("notes", "read", "--project", "/p", "--replaced")


class TestSessionResolution(RoutedClientTestCase):
    def test_current_uses_session_file_env(self):
        self.assertEqual(pi_web.resolve_session(self.client, "current"), "2026-01-01T00-00-00.000Z_cur.jsonl")
        self.assertEqual(self.calls, [])

    def test_current_without_env(self):
        self.client.env = {}
        with self.assertRaises(pi_web.CtlError) as ctx:
            pi_web.resolve_session(self.client, "current")
        self.assertIn("PI_SESSION_FILE", str(ctx.exception))

    def test_jsonl_id_needs_no_lookup(self):
        self.assertEqual(pi_web.resolve_session(self.client, "/some/dir/a.jsonl"), "a.jsonl")
        self.assertEqual(self.calls, [])

    def test_pick_session_precedence(self):
        rows = [summary("aaaa1111", "Fix login"), summary("bbbb2222", "Fix login page"), summary("cccc3333", "Docs")]
        cases = [
            ("bbbb2222", "bbbb2222"),  # exact UUID
            ("fix login", "aaaa1111"),  # exact name beats the longer partial match
            ("cccc", "cccc3333"),  # UUID prefix
            ("page", "bbbb2222"),  # name substring
        ]
        for token, want in cases:
            with self.subTest(token=token):
                self.assertIn(want, pi_web.pick_session(rows, token))

    def test_pick_session_ambiguous_lists_candidates(self):
        rows = [summary("aaaa1111", "Fix login"), summary("bbbb2222", "Fix logout")]
        with self.assertRaises(pi_web.CtlError) as ctx:
            pi_web.pick_session(rows, "fix")
        self.assertIn("2 sessions match", str(ctx.exception))
        self.assertIn("aaaa1111", str(ctx.exception))

    def test_pick_session_not_found(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            pi_web.pick_session([summary("aaaa1111", "Docs")], "zzz")
        self.assertIn("session not found", str(ctx.exception))

    def test_name_lookup_queries_sessions(self):
        self.routes[("GET", "/api/sessions")] = {"sessions": [summary("aaaa1111", "My Docs")]}
        self.assertIn("aaaa1111", pi_web.resolve_session(self.client, "My Docs"))
        self.assertIn("q=My+Docs", self.calls[0][1])

    def test_archived_lookup_reads_archive(self):
        self.routes[("GET", "/api/archive")] = {"projects": [{"sessions": [summary("dddd4444", "Old")]}]}
        self.assertIn("dddd4444", pi_web.resolve_session(self.client, "Old", archived=True))


class TestTranscript(unittest.TestCase):
    def test_entry_lines(self):
        def message(role, content):
            return {"type": "message", "message": {"role": role, "content": content}}

        tool_call = {"type": "toolCall", "name": "bash", "arguments": {"command": "ls"}}
        cases = [
            (message("user", [{"type": "text", "text": " hi "}]), {}, ["[user] hi"]),
            (message("user", "plain"), {}, ["[user] plain"]),
            (message("assistant", [{"type": "thinking", "thinking": "hm"}, tool_call]), {}, ["[tool] bash"]),
            (message("assistant", [tool_call]), {"tools": True}, ['[tool] bash {"command": "ls"}']),
            (message("toolResult", [{"type": "text", "text": "out"}]), {}, []),
            (message("toolResult", [{"type": "text", "text": "out"}]), {"tools": True}, ["[toolResult] out"]),
            (message("system", "prompt"), {}, []),
            (message("user", [{"type": "image", "data": "x"}]), {}, ["[user] <image>"]),
            ({"type": "session_info", "name": "New"}, {}, ["[renamed] New"]),
            ({"type": "usage"}, {}, []),
        ]
        for entry, options, want in cases:
            with self.subTest(entry=entry, options=options):
                self.assertEqual(pi_web.entry_lines(entry, **options), want)

    def test_entry_lines_clips(self):
        entry = {"type": "message", "message": {"role": "user", "content": "x" * 50}}
        (line,) = pi_web.entry_lines(entry, limit=10)
        self.assertEqual(line, "[user] " + "x" * 10 + " … [40 more chars]")

    def test_last_assistant_text(self):
        entries = [
            {"message": {"role": "assistant", "content": [{"type": "text", "text": "first"}]}},
            {"message": {"role": "assistant", "content": [{"type": "toolCall", "name": "bash"}]}},
            {"message": {"role": "toolResult", "content": [{"type": "text", "text": "out"}]}},
        ]
        self.assertEqual(pi_web.last_assistant_text(entries), "first")
        self.assertEqual(pi_web.last_assistant_text([]), "")


class TestMultipart(unittest.TestCase):
    def test_fields_and_files(self):
        body, content_type = pi_web.encode_multipart(
            {"message": "héllo"}, [("images", 'a"b.png', "image/png", b"\x89PNG")]
        )
        boundary = content_type.split("boundary=")[1]
        self.assertTrue(content_type.startswith("multipart/form-data; boundary="))
        self.assertTrue(body.endswith(f"--{boundary}--\r\n".encode()))
        self.assertIn('name="message"\r\n\r\nhéllo\r\n'.encode(), body)
        self.assertIn(b'name="images"; filename="ab.png"\r\nContent-Type: image/png\r\n\r\n\x89PNG\r\n', body)


class TestSessionCommands(RoutedClientTestCase):
    SID = "2026-01-01T00-00-00.000Z_other.jsonl"

    def test_rename_posts_name(self):
        self.routes[("POST", "/api/rename-session")] = {"ok": True, "name": "New"}
        self.run_cli("session", "rename", "current", "New")
        (call,) = self.sent("POST", "/api/rename-session")
        self.assertIn("id=2026-01-01T00-00-00.000Z_cur.jsonl", call[1])
        self.assertEqual(json.loads(call[2]), {"name": "New"})

    def test_new_names_and_starts_session(self):
        self.routes[("POST", "/api/new-session")] = {"ok": True, "id": self.SID}
        self.routes[("POST", "/api/rename-session")] = {"ok": True, "name": "Blog"}
        out = json.loads(
            self.run_cli("session", "new", "--project", "/tmp/blog", "--name", "Blog", "--model", "a/b", "--message", "go")
        )
        self.assertEqual(json.loads(self.sent("POST", "/api/new-session")[0][2]), {"path": "/tmp/blog"})
        self.assertEqual(json.loads(self.sent("POST", "/api/set-model")[0][2]), {"provider": "a", "modelId": "b"})
        chat = self.sent("POST", "/api/chat")[0]
        self.assertIn(b'name="message"\r\n\r\n[Sent by the session (cur)]\n\ngo\r\n', chat[2])
        self.assertEqual(out["name"], "Blog")
        self.assertTrue(out["sent"])
        self.assertIn("/session?id=", out["url"])

    def test_swarm_add_asks_for_a_place_in_the_swarm(self):
        self.routes[("POST", "/api/new-session")] = {"ok": True, "id": self.SID}
        self.run_cli("swarm", "add", "--project", "/tmp/blog")
        self.assertEqual(json.loads(self.sent("POST", "/api/new-session")[0][2]), {"path": "/tmp/blog", "swarm": True})

    def test_new_says_that_the_session_waits_for_room(self):
        self.routes[("POST", "/api/new-session")] = {"ok": True, "id": self.SID}
        self.routes[("POST", "/api/chat")] = {"ok": True, "status": "queued", "held": "the computer is full; it starts later"}
        out = json.loads(self.run_cli("session", "new", "--project", "/tmp/blog", "--message", "go"))
        self.assertEqual(out["held"], "the computer is full; it starts later")

    def test_swarm_status_is_about_this_session(self):
        self.routes[("GET", "/api/swarm")] = {"count": 2, "maxSessions": 20, "sessions": []}
        self.assertEqual(json.loads(self.run_cli("swarm", "status"))["count"], 2)
        self.assertIn("id=2026-01-01T00-00-00.000Z_cur.jsonl", self.sent("GET", "/api/swarm")[0][1])

    def test_swarm_pause_and_stop(self):
        self.routes[("POST", "/api/swarm")] = {"id": "s1", "paused": True, "sessions": [{"id": "a", "state": "running"}, {"id": "b", "state": "idle"}]}
        for how in ("pause", "stop"):
            self.calls.clear()
            self.assertEqual(json.loads(self.run_cli("swarm", how)), {"swarm": "s1", "paused": True, "working": ["a"]})
            self.assertEqual(json.loads(self.sent("POST", "/api/swarm")[0][2]), {how: True})

    def test_swarm_reports_are_shown_and_switched(self):
        self.routes[("GET", "/api/swarm")] = {"id": "s1", "reports": True}
        self.routes[("POST", "/api/swarm")] = {"id": "s1", "reports": False}
        self.assertEqual(json.loads(self.run_cli("swarm", "reports")), {"swarm": "s1", "reports": True})
        self.assertEqual(json.loads(self.run_cli("swarm", "reports", "off", "--session", self.SID))["reports"], False)
        (call,) = self.sent("POST", "/api/swarm")
        self.assertIn(self.SID, call[1])
        self.assertEqual(json.loads(call[2]), {"reports": False})

    def test_send_is_multipart_and_does_not_wait(self):
        self.routes[("POST", "/api/chat")] = {"ok": True, "status": "queued"}
        out = json.loads(self.run_cli("session", "send", self.SID, "--message", "hello"))
        (call,) = self.sent("POST", "/api/chat")
        self.assertTrue(call[3]["Content-type"].startswith("multipart/form-data"))
        self.assertEqual(out["status"], "queued")
        self.assertEqual(self.sent("GET", "/api/worker-status"), [])

    def message_sent(self, *argv, path="/api/chat?"):
        self.calls.clear()
        self.run_cli("session", "send", self.SID, *argv)
        (call,) = self.sent("POST", path)
        return call[2].decode().split('name="message"\r\n\r\n', 1)[1].split("\r\n--", 1)[0]

    def test_message_names_the_session_it_came_from(self):
        self.routes[("GET", "/api/session")] = {"name": 'Release "2.4"]\nnow', "total": 0}
        mark = '[Sent by the session "Release 2.4now" (cur)]'
        self.assertEqual(self.message_sent("--message", "hello"), f"{mark}\n\nhello")
        self.assertEqual(self.message_sent("--message", "hi", "--queue", path="/api/chat/queue"), f"{mark}\n\nhi")

        self.routes[("GET", "/api/session")] = {"total": 0}
        self.assertEqual(self.message_sent("--message", "x"), "[Sent by the session (cur)]\n\nx")

        del self.env["PI_SESSION_FILE"]
        self.assertEqual(self.message_sent("--message", "from a terminal"), "from a terminal")

    def test_only_real_commands_go_without_the_line_before_them(self):
        mark = "[Sent by the session (cur)]"
        self.routes[("GET", "/api/session")] = {"total": 0}
        self.routes[("GET", "/api/commands")] = {"workerReady": True, "commands": [
            {"name": "skill:review", "source": "skill"}, {"name": "fix", "source": "prompt"},
            {"name": "deploy", "source": "extension"}]}
        for text, expected in {
            "/skill:review the diff": f"/skill:review the diff\n\n{mark}",
            "/skill:review": f"/skill:review {mark}",
            "/deploy now": "/deploy now",
            "/deploy": "/deploy",
            "/compact": "/compact",
            "/compact\nkeep the plan": "/compact\nkeep the plan",
            "/reload": "/reload",
            **{text: f"{mark}\n\n{text}" for text in (
                "/", "/unknown thing", "/reload now: publish", "/reload\npublish", "/compacted", "/ compact publish",
                "/compact\x1cpublish", "/ deploy publish", "/deploy\npublish", "/skill:review\npublish")},
        }.items():
            with self.subTest(text=text):
                self.assertEqual(self.message_sent("--message", text), expected)

        for text in ("/fix", "/fix the bug", "/fix\nthe bug"):
            with self.subTest(text=text), self.assertRaisesRegex(pi_web.CtlError, "/fix is a prompt template"):
                self.message_sent("--message", text)
        self.routes[("POST", "/api/new-session")] = {"ok": True, "id": self.SID}
        with self.assertRaisesRegex(pi_web.CtlError, f"{self.SID} was created, but its message was not sent.*template"):
            self.run_cli("session", "new", "--project", self.tmp.name, "--message", "/fix")
        self.routes[("GET", "/api/commands")] = {"workerReady": False, "commands": []}
        with self.assertRaisesRegex(pi_web.CtlError, "nothing was sent"):
            self.message_sent("--message", "/deploy now")
        self.assertEqual(self.sent("POST", "/api/chat"), [])

    def test_compact_posts_to_its_own_endpoint(self):
        self.routes[("POST", "/api/compact")] = {"ok": True, "status": "compacting"}
        out = json.loads(self.run_cli("session", "compact", self.SID, "--instructions", "keep the plan"))
        (call,) = self.sent("POST", "/api/compact")
        self.assertEqual(json.loads(call[2]), {"customInstructions": "keep the plan"})
        self.assertEqual(out["status"], "compacting")
        # Never as a chat message: pi would hand "/compact" to the model.
        self.assertEqual(self.sent("POST", "/api/chat"), [])

        self.run_cli("session", "compact", self.SID)
        self.assertEqual(json.loads(self.sent("POST", "/api/compact")[1][2]), {"customInstructions": ""})

    def test_send_requires_content(self):
        with self.assertRaises(pi_web.CtlError):
            self.run_cli("session", "send", self.SID)

    def test_send_wait_refuses_current_session(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            self.run_cli("session", "send", "current", "--message", "x", "--wait")
        self.assertIn("current session", str(ctx.exception))
        self.assertEqual(self.sent("POST", "/api/chat"), [])

    def test_send_wait_returns_reply_once_idle(self):
        states = iter(["running", "running", "idle", "idle"])
        totals = iter([9, 2, 2, 3, 5, 5])  # the first is for the name of this session
        reply = {"message": {"role": "assistant", "content": [{"type": "text", "text": "done!"}]}}
        windows = []

        def session():
            url = self.calls[-1][1]
            if "count=0" in url:
                return {"total": next(totals), "entries": []}
            windows.append(url)
            return {"entries": [reply]}

        self.routes[("GET", "/api/worker-status")] = lambda: {"state": next(states)}
        self.routes[("GET", "/api/session")] = session
        with patch.object(pi_web, "_sleep", lambda _s: None):
            out = json.loads(self.run_cli("session", "send", self.SID, "--message", "hi", "--wait"))
        (told,) = self.sent("POST", "/api/swarm")  # so that it gets no report of it as well
        self.assertEqual(json.loads(told[2]), {"hasAnswer": True})
        self.assertEqual(out["reply"], "done!")
        self.assertEqual(out["status"], "done")
        self.assertIn("from=2&count=3", windows[0])

    def test_send_wait_says_that_the_run_failed(self):
        states = iter(["running", "idle", "idle"])
        totals = iter([9, 2, 2, 3, 3])
        failed = {"message": {"role": "assistant", "content": [], "stopReason": "error", "errorMessage": "429 too many"}}
        self.routes[("GET", "/api/worker-status")] = lambda: {"state": next(states)}
        self.routes[("GET", "/api/session")] = lambda: (
            {"total": next(totals), "entries": []} if "count=0" in self.calls[-1][1] else {"entries": [failed]}
        )
        with patch.object(pi_web, "_sleep", lambda _s: None):
            out = json.loads(self.run_cli("session", "send", self.SID, "--message", "hi", "--wait"))
        self.assertEqual((out["status"], out["error"]), ("failed", "429 too many"))
        self.assertEqual(self.sent("POST", "/api/swarm"), [])  # the report comes too

    def test_send_wait_times_out_while_running(self):
        self.routes[("GET", "/api/worker-status")] = {"state": "running"}
        self.routes[("GET", "/api/session")] = {"total": 2, "entries": []}
        with patch.object(pi_web, "_sleep", lambda _s: None):
            with self.assertRaises(pi_web.CtlError) as ctx:
                self.run_cli("session", "send", self.SID, "--message", "hi", "--wait", "--timeout", "0")
        self.assertIn("still running", str(ctx.exception))

    def test_queue_add_posts_to_queue(self):
        self.run_cli("queue", "add", "current", "--message", "later")
        self.assertEqual(len(self.sent("POST", "/api/chat/queue")), 1)
        self.assertEqual(self.sent("POST", "/api/chat?"), [])

    def test_queue_pause_and_resume(self):
        self.run_cli("queue", "pause", "current")
        self.run_cli("queue", "resume", "current")
        bodies = [json.loads(c[2]) for c in self.sent("PATCH", "/api/chat/queue")]
        self.assertEqual(bodies, [{"paused": True}, {"paused": False}])

    def test_read_prints_last_lines(self):
        entries = [
            {"type": "message", "message": {"role": "user", "content": f"m{i}"}} for i in range(5)
        ]
        self.routes[("GET", "/api/session")] = {"total": 5, "from": 0, "entries": entries}
        out = self.run_cli("session", "read", "current", "--last", "2")
        self.assertEqual(out, "[user] m3\n\n[user] m4\n")

    def test_delete_requires_yes(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            self.run_cli("session", "delete", "current")
        self.assertIn("--yes", str(ctx.exception))
        self.assertEqual(self.calls, [])

    def test_archive_actions(self):
        cur = "2026-01-01T00-00-00.000Z_cur.jsonl"
        self.run_cli("session", "archive", "current")
        self.run_cli("session", "delete", cur, "--archived", "--yes")
        bodies = [json.loads(c[2]) for c in self.sent("POST", "/api/archive")]
        self.assertEqual(
            bodies, [{"action": "archive", "id": cur}, {"action": "delete", "id": cur, "archived": True}]
        )


class TestProjectAndServerCommands(RoutedClientTestCase):
    def test_project_actions(self):
        cases = [
            (["project", "add", "/w/api"], {"action": "register", "path": "/w/api"}),
            (["project", "disable", "/w/api"], {"action": "disable", "path": "/w/api"}),
            (["project", "hide", "/w/api"], {"action": "hide", "path": "/w/api"}),
            (["project", "remove", "/w/api"], {"action": "remove", "path": "/w/api"}),
            (["project", "enable-all"], {"action": "enable-all"}),
            (["project", "filter", "off"], {"action": "disable-filter"}),
        ]
        for argv, want in cases:
            with self.subTest(argv=argv):
                self.calls.clear()
                self.run_cli(*argv)
                self.assertEqual(json.loads(self.sent("POST", "/api/projects")[0][2]), want)

    def test_project_archive_and_guarded_delete(self):
        self.run_cli("project", "archive", "/w/api")
        self.assertEqual(json.loads(self.calls[0][2]), {"action": "archive", "project": "/w/api"})
        with self.assertRaises(pi_web.CtlError):
            self.run_cli("project", "delete", "/w/api")

    def test_server_guards(self):
        for action in ("update", "restart"):
            with self.subTest(action=action):
                with self.assertRaises(pi_web.CtlError):
                    self.run_cli("server", action)
        self.assertEqual(self.calls, [])
        self.run_cli("server", "restart", "--yes")
        self.assertEqual(len(self.sent("POST", "/api/restart")), 1)

    def test_models_list_is_compact(self):
        self.routes[("GET", "/api/models")] = {
            "models": [{"provider": "anthropic", "id": "claude", "name": "Claude", "reasoning": True, "cost": {}}]
        }
        out = json.loads(self.run_cli("models", "list"))
        self.assertEqual(
            out["models"],
            [{"model": "anthropic/claude", "name": "Claude", "reasoning": True, "contextWindow": None}],
        )

    def test_default_model_set_sends_only_what_was_given(self):
        for argv, want in (
            (["p/family/m"], {"provider": "p", "modelId": "family/m"}),
            (["--thinking", "high"], {"thinkingLevel": "high"}),
            (["p/m", "--thinking", ""], {"provider": "p", "modelId": "m", "thinkingLevel": ""}),
            ([""], {"provider": "", "modelId": ""}),
        ):
            with self.subTest(argv=argv):
                self.calls.clear()
                self.run_cli("default-model", "set", *argv)
                self.assertEqual([json.loads(c[2]) for c in self.sent("POST", "/api/default-model")], [want])
        for argv in ([], ["no-provider"]):
            self.calls.clear()
            with self.assertRaises(pi_web.CtlError):
                self.run_cli("default-model", "set", *argv)
            self.assertEqual(self.calls, [])

    def test_headless_server_has_no_session_url(self):
        state = Path(self.tmp.name) / "pi-web" / "pi-web-state.json"
        state.parent.mkdir()
        state.write_text(json.dumps({"port": "9999", "headless": True}))
        client = pi_web.Client(env=self.env, homedir=self.tmp.name)
        self.assertEqual(client.base_url, "http://127.0.0.1:9999")
        self.assertIsNone(pi_web.session_url(client, "x.jsonl"))
        self.assertIn("/session?id=x.jsonl", pi_web.session_url(self.client, "x.jsonl"))

    def test_session_url_uses_the_address_other_devices_can_open(self):
        state = Path(self.tmp.name) / "pi-web" / "pi-web-state.json"
        state.parent.mkdir()
        state.write_text(json.dumps({"port": "9999", "tailscaleUrl": "https://mini.tail1.ts.net:9999"}))
        client = pi_web.Client(env=self.env, homedir=self.tmp.name)
        self.assertEqual(client.base_url, "http://127.0.0.1:9999")
        self.assertEqual(pi_web.session_url(client, "x.jsonl"), "https://mini.tail1.ts.net:9999/session?id=x.jsonl")
        client.machine = {"id": "pirc"}
        self.assertEqual(
            pi_web.session_url(client, "x.jsonl"), "https://mini.tail1.ts.net:9999/m/pirc/session?id=x.jsonl"
        )

    def test_review_add_defaults_to_one_line(self):
        self.run_cli("review", "add", "current", "--file", "a.go", "--line", "7", "--body", "why")
        self.assertEqual(
            json.loads(self.calls[0][2]),
            {"file": "a.go", "startLine": 7, "endLine": 7, "side": "new", "body": "why"},
        )

    def test_api_passthrough(self):
        self.routes[("PUT", "/api/thing")] = {"done": 1}
        out = json.loads(self.run_cli("api", "put", "/api/thing?x=1", "--json", '{"a": 2}'))
        self.assertEqual(out, {"done": 1})
        self.assertEqual(json.loads(self.calls[0][2]), {"a": 2})
        for argv in (["api", "GET", "api/thing"], ["api", "POST", "/api/thing", "--json", "{nope"]):
            with self.subTest(argv=argv):
                with self.assertRaises(pi_web.CtlError):
                    self.run_cli(*argv)


class TestWhichPages(RoutedClientTestCase):
    def test_website_is_changed_and_named(self):
        self.routes[("GET", "/api/ui")] = {"ui": "website"}
        self.assertEqual(json.loads(self.run_cli("settings", "set", "theme", "nord"))["ui"], "website")
        self.assertEqual(json.loads(self.sent("POST", "/api/ui/settings")[0][2]), {"key": "pi-web-theme", "value": "nord"})
        self.assertEqual(self.sent("POST", "/api/settings"), [])

    def test_ui_option_before_and_after_the_action(self):
        for argv in (("settings", "--ui", "website", "set", "theme", "nord"), ("settings", "set", "theme", "nord", "--ui", "website")):
            self.routes[("GET", "/api/ui")] = {"ui": "website"}
            self.run_cli(*argv)
            self.assertIn("/api/ui/settings?ui=website", self.calls[-1][1])

    def test_a_setting_of_the_machine_never_asks(self):
        self.run_cli("settings", "set", "auto-title", "off")
        self.assertEqual(self.sent("GET", "/api/ui"), [])

    def test_older_pi_web_has_only_its_own_pages(self):
        def missing():
            raise urllib.error.HTTPError("http://x", 404, "no", {}, io.BytesIO(b"not found"))
        self.routes[("GET", "/api/ui")] = missing
        self.run_cli("settings", "set", "theme", "nord")
        self.assertEqual(len(self.sent("POST", "/api/settings")), 1)
        with self.assertRaises(pi_web.CtlError):
            self.run_cli("settings", "set", "theme", "nord", "--ui", "website")
        self.assertEqual(len(self.sent("POST", "/api/settings")), 1)


class TestThemeCommands(RoutedClientTestCase):
    THEMES = {"themes": ["ghosty"], "builtin": ["dark", "light", "nord", "dracula", "custom"], "active": "dark"}

    def setUp(self):
        super().setUp()
        self.routes[("GET", "/api/themes")] = self.THEMES

    def posted(self, path):
        return [json.loads(call[2]) for call in self.sent("POST", path)]

    def test_list_and_get(self):
        self.assertEqual(json.loads(self.run_cli("theme", "list")), self.THEMES)
        self.run_cli("theme", "get", "ghosty")
        self.assertIn("/api/themes?name=ghosty", self.calls[-1][1])

    def test_add_reads_css_file_and_creates(self):
        css_file = Path(self.tmp.name) / "sea.css"
        css_file.write_text('[data-theme="sea"] { --body-bg: #012; }')
        self.run_cli("theme", "add", "sea", "--file", str(css_file))
        self.assertEqual(
            self.posted("/api/themes"),
            [{"action": "save", "name": "sea", "css": '[data-theme="sea"] { --body-bg: #012; }', "create": True}],
        )
        self.assertEqual(self.posted("/api/settings"), [])

    def test_add_reads_css_from_stdin(self):
        with patch("sys.stdin", io.StringIO('[data-theme="sea"]{}')):
            self.run_cli("theme", "add", "sea", "--file", "-")
        self.assertEqual(self.posted("/api/themes")[0]["css"], '[data-theme="sea"]{}')

    def test_update_overwrites_and_use_switches(self):
        out = json.loads(self.run_cli("theme", "update", "ghosty", "--css", '[data-theme="ghosty"]{}', "--use"))
        self.assertEqual(self.posted("/api/themes")[0]["create"], False)
        self.assertEqual(self.posted("/api/settings"), [{"settings": {"pi-web-theme": "ghosty"}}])
        self.assertEqual(out["active"], "ghosty")

    def test_save_requires_css(self):
        cases = (
            ["theme", "add", "sea"],
            ["theme", "update", "ghosty"],
            ["theme", "add", "sea", "--file", str(Path(self.tmp.name) / "missing.css")],
        )
        for argv in cases:
            with self.subTest(argv=argv):
                with self.assertRaises(pi_web.CtlError):
                    self.run_cli(*argv)
        self.assertEqual(self.sent("POST", "/api/"), [])

    def test_use_accepts_builtin_and_user_themes(self):
        for name in ("nord", "ghosty"):
            with self.subTest(name=name):
                self.assertEqual(json.loads(self.run_cli("theme", "use", name)), {"ok": True, "active": name})
        self.assertEqual(
            self.posted("/api/settings"),
            [{"settings": {"pi-web-theme": "nord"}}, {"settings": {"pi-web-theme": "ghosty"}}],
        )

    def test_use_rejects_unknown_theme(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            self.run_cli("theme", "use", "ghostty")
        self.assertIn("unknown theme 'ghostty'", str(ctx.exception))
        self.assertIn("ghosty", str(ctx.exception))
        self.assertEqual(self.posted("/api/settings"), [])

    def test_remove_requires_yes(self):
        with self.assertRaises(pi_web.CtlError) as ctx:
            self.run_cli("theme", "remove", "ghosty")
        self.assertIn("--yes", str(ctx.exception))
        self.assertEqual(self.sent("POST", "/api/themes"), [])
        self.run_cli("theme", "remove", "ghosty", "--yes")
        self.assertEqual(self.posted("/api/themes"), [{"action": "remove", "name": "ghosty"}])


class MachinesTestCase(RoutedClientTestCase):
    SID = "2026-01-01T00-00-00.000Z_far.jsonl"
    TOKEN = "remote-s3cret"

    def setUp(self):
        super().setUp()
        self.machines = [
            {"id": "pirc", "name": "Pi RC", "url": "https://pirc.x.ts.net", "status": "ready", "version": "2.0"},
            {"id": "laptop", "name": "laptop", "url": "https://laptop.x.ts.net", "status": "offline", "version": ""},
        ]
        self.routes[("GET", "/api/machines")] = lambda: {"self": {"name": "mini"}, "machines": self.machines}

    def main(self, *argv, stdin=""):
        self.calls.clear()
        out, err = io.StringIO(), io.StringIO()
        with patch("sys.stdout", out), patch("sys.stderr", err), patch("sys.stdin", io.StringIO(stdin)):
            code = pi_web.main(list(argv), client=self.client)
        return code, out.getvalue(), err.getvalue()

    def ok(self, *argv, **kwargs):
        code, out, err = self.main(*argv, **kwargs)
        self.assertEqual(code, 0, err)
        return json.loads(out)

    def refused(self, *argv, **kwargs):
        """The error of a command that must fail before asking for more than the machine list."""
        code, out, err = self.main(*argv, **kwargs)
        self.assertEqual((code, out), (1, ""))
        # An unknown name is looked up at the website too.
        self.assertEqual([c for c in self.calls if not c[1].endswith(("/api/machines", "/api/ui/control"))], [])
        return err

    def paths(self):
        return [c[1].split("31415", 1)[1] for c in self.calls]


class TestMachines(MachinesTestCase):
    def test_option_works_in_every_position_by_id_or_name(self):
        for argv in (
            ["--machine", "pirc", "models", "list"],
            ["models", "--machine", "PIRC", "list"],
            ["models", "list", "--machine", "pi rc"],
        ):
            with self.subTest(argv=argv):
                self.ok(*argv)
                self.assertEqual(self.paths(), ["/api/machines", "/m/pirc/api/models"])

    def test_this_and_own_name_are_local(self):
        for name in ("this", "Mini"):
            with self.subTest(name=name):
                self.ok("models", "list", "--machine", name)
                self.assertEqual(self.paths(), ["/api/machines", "/api/models"])

    def test_without_the_option_nothing_asks_for_machines(self):
        self.ok("models", "list")
        self.assertEqual(self.paths(), ["/api/models"])

    def test_every_machine_owned_group_is_routed(self):
        for argv in (
            ["session", "status", self.SID],
            ["project", "list"],
            ["archive", "list"],
            ["schedule", "list"],
            ["notes", "read", "--project", "/w"],
            ["queue", "list", self.SID],
            ["annotation", "list", self.SID],
            ["review", "list", self.SID],
            ["btw", "get"],
            ["default-model", "get"],
            ["default-model", "set", "p/m"],
            ["api", "GET", "/api/files?id=x"],
            ["settings", "get", "auto-title"],
        ):
            with self.subTest(argv=argv):
                self.ok(*argv, "--machine", "pirc")
                self.assertTrue(all(p.startswith("/m/pirc/api/") for p in self.paths()[1:]), self.paths())
                self.assertGreater(len(self.calls), 1)

    def test_unknown_ambiguous_and_unusable_machines(self):
        err = self.refused("session", "list", "--machine", "nope")
        for want in ("unknown machine 'nope'", "mini", "Pi RC", "pirc", "laptop"):
            self.assertIn(want, err)
        self.assertIn("laptop is offline", self.refused("session", "list", "--machine", "laptop"))
        self.machines[1]["name"] = "MINI"
        self.assertIn("several machines", self.refused("session", "list", "--machine", "mini"))
        self.ok("session", "list", "--machine", "this")

    def test_older_pi_web(self):
        def missing():
            raise FakeHTTPError(404, "404 page not found")

        self.routes[("GET", "/api/machines")] = missing
        for argv in (["session", "list", "--machine", "pirc"], ["machine", "list"]):
            with self.subTest(argv=argv):
                self.assertIn("needs a newer pi-web", self.refused(*argv))
        self.ok("session", "list")

    def test_all_is_only_for_the_two_lists(self):
        for argv in (["session", "status", self.SID], ["schedule", "list"], ["archive", "list"], ["server", "status"]):
            with self.subTest(argv=argv):
                self.assertIn("--machine all only works", self.refused(*argv, "--machine", "all"))

    def test_all_sessions_are_merged_sorted_and_limited(self):
        def row(name, activity):
            return {"ID": name, "Name": name, "LastActivity": activity}

        self.routes[("GET", "/api/sessions")] = {
            "total": 5,
            "sessions": [row("b", "2026-01-02T10:00:00Z"), row("d", "2026-01-02T08:00:00Z"), row("bad", "2026-99-99T00:00:00Z")],
        }
        self.routes[("GET", "/m/pirc/api/sessions")] = {
            "total": 7,
            # Newest although its text sorts lower, then half a second after b.
            "sessions": [row("a", "2026-01-02T09:00:00-05:00"), row("a2", "2026-01-02T10:00:00.500Z")],
        }
        got = self.ok("session", "list", "--machine", "all", "--limit", "3", "--offset", "1")
        self.assertEqual([(s["id"], s["machine"]) for s in got["sessions"]], [("a2", "Pi RC"), ("b", "mini"), ("d", "mini")])
        self.assertEqual(got["total"], 12)
        self.assertEqual([e["machine"] for e in got["errors"]], ["laptop"])
        self.assertTrue(all("limit=4" in p and "offset" not in p for p in self.paths()[1:]))
        everything = self.ok("session", "list", "--machine", "all")
        self.assertEqual(everything["sessions"][-1]["id"], "bad")

    def test_all_survives_a_machine_that_fails_midway(self):
        def broken():
            raise FakeHTTPError(502, json.dumps({"error": "could not reach machine", "code": "machine_offline"}))

        self.machines.pop()
        self.routes[("GET", "/api/projects")] = {"total": 1, "projects": [{"path": "/z", "sessionCount": 1}]}
        self.routes[("GET", "/m/pirc/api/projects")] = {
            "total": 2,
            "projects": [{"path": "/big", "sessionCount": 9}, {"path": "/a", "sessionCount": 1}],
        }
        got = self.ok("project", "list", "--machine", "all")
        self.assertEqual([p["path"] for p in got["projects"]], ["/big", "/a", "/z"])
        self.assertNotIn("errors", got)
        self.routes[("GET", "/m/pirc/api/projects")] = broken
        got = self.ok("project", "list", "--machine", "all")
        self.assertEqual([p["machine"] for p in got["projects"]], ["mini"])
        self.assertEqual(got["errors"], [{"machine": "Pi RC", "error": "Pi RC: could not reach machine"}])

    def test_hub_commands_refuse_another_machine(self):
        for argv in (
            ["machine", "rename", "x", "y"],
            ["machine", "remove", "x", "--yes"],
            ["theme", "list", "--ui", "website"],
            ["settings", "set", "theme", "nord", "--ui", "website"],
        ):
            with self.subTest(argv=argv):
                self.assertRegex(self.refused(*argv, "--machine", "pirc"), "drop (it or )?--machine")
        self.ok("settings", "set", "theme", "nord", "--machine", "this")

    def test_machine_settings(self):
        self.ok("settings", "set", "show-btw", "on", "--machine", "pirc")
        self.assertEqual(self.paths()[1], "/m/pirc/api/settings")
        self.assertEqual(json.loads(self.calls[1][2]), {"settings": {"pi-web:v1:show-btw-in-index": "true"}})
        self.routes[("GET", "/m/pirc/api/settings")] = {
            "settings": {"pi-web-theme": "nord", "pi-web:v1:auto-title:mode": "once"}
        }
        self.routes[("GET", "/m/pirc/api/machine-info")] = {"headless": False}
        got = self.ok("settings", "get", "--machine", "pirc")
        self.assertEqual((got["settings"]["pi-web-theme"], got["machine"]), ("nord", "Pi RC"))
        self.routes[("GET", "/m/pirc/api/machine-info")] = {"headless": True}
        got = self.ok("settings", "get", "--machine", "pirc")
        self.assertEqual(got["settings"], {"pi-web:v1:auto-title:mode": "once"})
        self.assertNotIn("theme", got["aliases"])

    def test_the_pages_of_a_machine(self):
        self.routes[("GET", "/m/pirc/api/machine-info")] = {"headless": False}
        self.routes[("GET", "/m/pirc/api/themes")] = {"builtin": ["nord"], "themes": []}
        for argv in (["settings", "set", "theme", "nord"], ["theme", "use", "nord"]):
            with self.subTest(argv=argv):
                self.assertEqual(self.ok(*argv, "--machine", "pirc")["machine"], "Pi RC")
                self.assertEqual(json.loads(self.calls[-1][2]), {"settings": {"pi-web-theme": "nord"}})
                self.assertEqual([p for p in self.paths()[1:] if not p.startswith("/m/pirc/")], [])

    def test_a_headless_machine_has_no_themes(self):
        self.routes[("GET", "/m/pirc/api/machine-info")] = {"headless": True}
        for argv in (["theme", "list"], ["settings", "set", "theme", "nord"], ["settings", "get", "language"]):
            with self.subTest(argv=argv):
                code, out, err = self.main(*argv, "--machine", "pirc")
                self.assertEqual((code, out), (1, ""))
                self.assertIn("headless", err)
                self.assertEqual(self.paths(), ["/api/machines", "/m/pirc/api/machine-info"])

    def test_machine_setting_keys_match_the_frontend(self):
        store = Path(__file__).resolve().parents[4] / "web" / "src" / "shared" / "settings-store.js"
        block = re.search(r"MACHINE_SETTING_KEYS = new Set\(\[(.*?)\]\)", store.read_text(), re.S).group(1)
        self.assertEqual(set(re.findall(r"'([^']+)'", block)), pi_web.MACHINE_SETTING_KEYS)

    def test_current_is_refused(self):
        for argv in (["session", "read", "current"], ["queue", "list", "."], ["btw", "get", "--parent", "current"]):
            with self.subTest(argv=argv):
                self.assertIn("not on Pi RC", self.refused(*argv, "--machine", "pirc"))

    def test_project_is_required_and_absolute(self):
        commands = (
            ["session", "new"],
            ["schedule", "create", "--instructions", "x"],
            ["notes", "read"],
            ["notes", "append", "--text", "x"],
            ["notes", "replace", "--text", "x"],
            ["btw", "new"],
        )
        for argv in commands:
            with self.subTest(argv=argv):
                self.assertIn("--project is required", self.refused(*argv, "--machine", "pirc"))
                err = self.refused(*argv, "--machine", "pirc", "--project", "relative/dir")
                self.assertIn("absolute path on Pi RC", err)
        self.assertIn("absolute path", self.refused("project", "delete", "dir", "--yes", "--machine", "pirc"))

    def test_home_is_expanded_by_the_machine(self):
        self.routes[("POST", "/m/pirc/api/new-session")] = {"id": self.SID}
        self.ok("session", "new", "--project", "~/blog", "--machine", "pirc")
        self.assertEqual(json.loads(self.calls[1][2]), {"path": "~/blog"})

    def test_urls_point_at_the_machine_page(self):
        self.routes[("POST", "/m/pirc/api/new-session")] = {"id": self.SID}
        want = f"http://127.0.0.1:31415/m/pirc/session?id={self.SID}"
        self.assertEqual(self.ok("session", "new", "--project", "/w", "--machine", "pirc")["url"], want)
        self.assertEqual(self.ok("session", "get", self.SID, "--machine", "pirc")["url"], want)

    def test_failure_while_waiting_says_the_message_was_sent(self):
        def lost():
            raise FakeHTTPError(502, json.dumps({"error": "could not reach machine"}))

        self.routes[("GET", "/m/pirc/api/worker-status")] = lost
        code, _, err = self.main("session", "send", self.SID, "--message", "x", "--wait", "--machine", "pirc")
        self.assertEqual(code, 1)
        self.assertIn("do not send it again", err)
        self.assertEqual(len(self.sent("POST", "/m/pirc/api/chat")), 1)

    def test_api_path_cannot_leave_the_machine(self):
        for path in ("/../../api/restart", "/api/../../../api/restart", "/api/./x"):
            with self.subTest(path=path):
                self.assertIn("not a plain path", self.refused("api", "POST", path, "--machine", "pirc"))

    def test_machine_list_and_test(self):
        self.routes[("GET", "/api/machine-info")] = {"version": "3.0", "piReady": True}
        listed = self.ok("machine", "list")["machines"]
        self.assertEqual([(m["name"], m["this"], m["status"]) for m in listed],
                         [("mini", True, "ready"), ("Pi RC", False, "ready"), ("laptop", False, "offline")])
        self.assertEqual(listed[0]["version"], "3.0")
        self.routes[("POST", "/api/machines/test")] = {"status": "ready", "version": "2.0", "hostname": "pirc"}
        self.assertEqual(self.ok("machine", "test", "pirc")["status"], "ready")
        self.assertEqual(json.loads(self.calls[1][2]), {"url": "https://pirc.x.ts.net", "token": ""})

    USAGE = {
        "cpuPercent": 12.345,
        "memoryPercent": 50.0,
        "memoryUsedBytes": 8 * 2**30,
        "memoryTotalBytes": 16 * 2**30,
        "diskFreeBytes": 100 * 2**30,
        "diskTotalBytes": 500 * 2**30,
    }
    SHOWN = {
        "cpuPercent": 12.3,
        "memoryPercent": 50.0,
        "memoryUsedGiB": 8.0,
        "memoryTotalGiB": 16.0,
        "diskFreeGiB": 100.0,
        "diskTotalGiB": 500.0,
    }

    def test_usage_of_one_machine(self):
        self.routes[("GET", "/api/machine-info")] = {"hostname": "mini"}
        self.routes[("GET", "/api/system-usage")] = self.USAGE
        self.routes[("GET", "/m/pirc/api/system-usage")] = {**self.USAGE, "cpuPercent": 0}
        for argv in ([], ["this"]):
            with self.subTest(argv=argv):
                self.assertEqual(self.ok("machine", "usage", *argv), {"machines": [{"machine": "mini", **self.SHOWN}]})
                # Not the list of machines: the server looks for all of them first.
                self.assertEqual(self.paths(), ["/api/machine-info", "/api/system-usage"])
        got = self.ok("machine", "usage", "Pi RC")
        self.assertEqual(got, {"machines": [{"machine": "Pi RC", **self.SHOWN, "cpuPercent": 0}]})
        self.assertIn("laptop is offline", self.refused("machine", "usage", "laptop"))
        self.assertIn("unknown machine 'nope'", self.refused("machine", "usage", "nope"))

    def test_usage_leaves_out_what_is_not_known(self):
        self.routes[("GET", "/api/machine-info")] = {"hostname": "mini"}
        self.routes[("GET", "/api/system-usage")] = {"cpuPercent": None, "diskFreeBytes": 2**30, "diskTotalBytes": 2**31}
        got = self.ok("machine", "usage")
        self.assertEqual(got, {"machines": [{"machine": "mini", "diskFreeGiB": 1.0, "diskTotalGiB": 2.0}]})

    def test_usage_of_all_with_an_older_and_a_silent_machine(self):
        def silent():
            raise TimeoutError("timed out")

        def unknown_path():
            raise FakeHTTPError(404, "404 page not found")

        for name in ("silent", "ancient"):
            self.machines.append({"id": name, "name": name, "url": f"https://{name}.x.ts.net", "status": "ready"})
        self.routes[("GET", "/api/system-usage")] = self.USAGE
        self.routes[("GET", "/m/pirc/api/system-usage")] = {"cpuPercent": 7.0, "memoryPercent": 40.0}
        self.routes[("GET", "/m/silent/api/system-usage")] = silent
        self.routes[("GET", "/m/ancient/api/system-usage")] = unknown_path
        got = self.ok("machine", "usage", "all")
        mini, pirc = got["machines"]
        self.assertEqual(mini, {"machine": "mini", **self.SHOWN})
        self.assertIn("update", pirc.pop("note"))
        self.assertEqual(pirc, {"machine": "Pi RC", "cpuPercent": 7.0, "memoryPercent": 40.0})
        errors = {e["machine"]: e["error"] for e in got["errors"]}
        self.assertEqual(list(errors), ["laptop", "silent", "ancient"])
        self.assertIn("offline", errors["laptop"])
        self.assertIn("timed out", errors["silent"])
        self.assertIn("update pi-web there", errors["ancient"])

    def test_usage_asks_all_machines_at_the_same_time(self):
        together = threading.Barrier(2, timeout=5)

        def answer():
            together.wait()  # breaks when the other request only starts after this one
            return self.USAGE

        self.machines.pop()
        for path in ("/api/system-usage", "/m/pirc/api/system-usage"):
            self.routes[("GET", path)] = answer
        got = self.ok("machine", "usage", "all")
        self.assertEqual([m["machine"] for m in got["machines"]], ["mini", "Pi RC"])
        self.assertNotIn("errors", got)

    def test_usage_on_a_headless_machine(self):
        self.client.headless = True
        self.routes[("GET", "/api/machine-info")] = {"hostname": "pirc"}
        self.routes[("GET", "/api/system-usage")] = self.USAGE
        for name in ("pirc", "all"):
            self.assertEqual(self.ok("machine", "usage", name)["machines"], [{"machine": "pirc", **self.SHOWN}])
            self.assertNotIn("/api/machines", self.paths())

    def test_machine_list_with_a_website(self):
        def fails(status, message):
            def answer():
                raise FakeHTTPError(status, message)
            return answer

        self.routes[("GET", "/api/machine-info")] = {"version": "3.0", "piReady": True, "hostname": "mini"}
        website = {"url": "https://w.example", "machines": [{"name": "mac", "state": "ready", "this": False}]}
        self.routes[("GET", "/api/ui/machines")] = {"website": website}
        self.assertEqual(self.ok("machine", "list")["website"], website)
        self.routes[("GET", "/api/ui/machines")] = {"website": None}
        self.assertNotIn("website", self.ok("machine", "list"))
        self.routes[("GET", "/api/ui/machines")] = fails(404, "404 page not found")  # an older pi-web
        self.assertNotIn("website", self.ok("machine", "list"))
        self.routes[("GET", "/api/ui/machines")] = fails(500, json.dumps({"error": "broken"}))
        got = self.ok("machine", "list")
        self.assertEqual((len(got["machines"]), got["website"]["error"]), (3, "broken"))

    def test_machine_add_reads_the_token_and_never_prints_it(self):
        self.routes[("POST", "/api/machines")] = {"id": "box", "name": "box", "url": "https://box.x.ts.net"}
        self.routes[("POST", "/api/machines/test")] = {"status": "ready", "version": "2.0", "hostname": "box"}
        token_file = Path(self.tmp.name) / "token"
        token_file.write_text(self.TOKEN + "\n")
        for source, stdin in ((str(token_file), ""), ("-", self.TOKEN)):
            with self.subTest(source=source):
                got = self.ok("machine", "add", "--url", "https://box.x.ts.net", "--token-file", source, stdin=stdin)
                self.assertEqual(got["status"], "ready")
                self.assertNotIn(self.TOKEN, json.dumps(got))
                self.assertEqual(json.loads(self.calls[-1][2])["token"], self.TOKEN)

    def test_machine_add_does_not_take_or_echo_a_token_argument(self):
        for option in ("--token-file", "--token"):
            with self.subTest(option=option):
                err = self.refused("machine", "add", "--url", "https://box.x.ts.net", option, self.TOKEN)
                self.assertIn("could not read the token file", err)
                self.assertNotIn(self.TOKEN, err)
        self.assertIn("empty", self.refused("machine", "add", "--url", "https://x.ts.net", "--token-file", "-"))

    def test_machine_rename_and_remove(self):
        self.ok("machine", "rename", "pirc", "Work")
        self.assertEqual(json.loads(self.calls[1][2]), {"id": "pirc", "name": "Work"})
        for name in ("all", "This", "MINI", "laptop", " "):
            with self.subTest(name=name):
                self.refused("machine", "rename", "pirc", name)
        self.assertIn("--yes", self.refused("machine", "remove", "pirc"))
        self.assertIn("unknown machine", self.refused("machine", "remove", "mini", "--yes"))
        self.ok("machine", "remove", "Pi RC", "--yes")
        self.assertEqual(self.sent("DELETE", "/api/machines")[0][1].split("?")[1], "id=pirc")


class TestWebsiteMachines(MachinesTestCase):
    """--machine for a computer that is reached through the website."""

    OWN = "2027-01-01T00-00-00.000Z_0a1b2c3d-0000-0000-0000-000000000000.jsonl"

    def setUp(self):
        super().setUp()
        self.answers = {}  # (method, path without query) -> an answer, or a list of them
        self.news = []
        self.env["PI_WEB_TOKEN"] = ""
        self.routes[("GET", "/api/ui/control")] = {
            "computers": [{"id": "mini0", "name": "mini-pc"}, {"id": "lap0", "name": "laptop"}, {"id": "a0", "name": "Twin"}, {"id": "b0", "name": "twin"}],
            "off": [{"id": "work0", "name": "work-mac"}]}
        self.routes[("POST", "/api/ui/control")] = self.passed_on
        self.routes[("GET", "/api/ui/control/wait")] = lambda: self.news.pop(0)
        self.answers[("GET", "/api/machine-info")] = {"headless": False}

    def passed_on(self):
        head, _ = self.split(self.calls[-1][2])
        found = self.answers.get((head["method"], head["path"].split("?")[0]), {"ok": True})
        found = found.pop(0) if isinstance(found, list) else found
        if isinstance(found, Exception):
            raise found
        return found

    @staticmethod
    def split(data):
        head, _, body = data.partition(b"\n")
        return json.loads(head), body

    def asked(self):
        return [self.split(c[2]) for c in self.sent("POST", "/api/ui/control")]

    def paths_there(self):
        return [f"{head['method']} {head['path'].split('?')[0]}" for head, _ in self.asked()]

    def error(self, *argv):
        code, out, err = self.main(*argv)
        self.assertEqual((code, out), (1, ""))
        return err

    def refusal(self, status, code, text="words"):
        return urllib.error.HTTPError("u", status, "x", {}, io.BytesIO(json.dumps({"error": text, "code": code}).encode()))

    def test_an_added_machine_comes_first(self):
        self.ok("models", "list", "--machine", "pirc")
        self.assertEqual(self.sent("GET", "/api/ui/control"), [])
        self.assertIn("laptop", self.error("models", "list", "--machine", "laptop"))  # offline, but still that one
        self.assertEqual(self.sent("GET", "/api/ui/control"), [])

    def test_every_kind_of_command_goes_there_as_it_is(self):
        self.answers[("GET", "/api/themes")] = {"builtin": ["nord"], "themes": []}
        for argv, last in (
            (["session", "list"], "GET /api/sessions"),
            (["session", "rename", self.OWN, "New"], "POST /api/rename-session"),
            (["session", "delete", self.OWN, "--yes"], "POST /api/archive"),
            (["schedule", "list"], "GET /api/schedules"),
            (["notes", "read", "--project", "/w"], "GET /api/scratchpad"),
            (["settings", "set", "auto-title", "off"], "POST /api/settings"),
            (["theme", "use", "nord"], "POST /api/settings"),
            (["server", "version"], "GET /api/version"),
            (["api", "GET", "/api/projects"], "GET /api/projects"),
        ):
            with self.subTest(argv=argv):
                code, _, err = self.main(*argv, "--machine", "MINI-PC")
                self.assertEqual(code, 0, err)
                self.assertEqual(self.paths_there()[-1], last)
                self.assertEqual({head["to"] for head, _ in self.asked()}, {"mini0"})
                # Nothing of it is done here.
                here = [c for c in self.calls if not c[1].split("?")[0].endswith(("/api/machines", "/api/ui/control"))]
                self.assertEqual(here, [])

    def test_body_and_type_arrive_as_they_are(self):
        self.ok("settings", "set", "auto-title", "off", "--machine", "mini-pc")
        [(head, body)] = self.asked()
        self.assertEqual(head["headers"], {"Content-Type": "application/json"})
        self.assertEqual(json.loads(body), {"settings": {"pi-web:v1:auto-title:enabled": "false"}})
        self.ok("session", "send", self.OWN, "--machine", "mini-pc", "--message", "line one\nline two")
        head, body = self.asked()[-1]
        self.assertTrue(head["headers"]["Content-Type"].startswith("multipart/form-data; boundary="))
        self.assertIn(b"line one\nline two", body)

    def test_one_that_is_switched_off_is_named(self):
        self.assertIn("switched off", self.error("session", "list", "--machine", "Work-Mac"))
        self.assertIn("unknown machine", self.error("session", "list", "--machine", "elsewhere"))
        self.assertIn("use an id: a0, b0", self.error("session", "list", "--machine", "TWIN"))
        self.assertEqual(self.asked(), [])
        self.ok("session", "list", "--machine", "b0")
        self.assertEqual(self.asked()[0][0]["to"], "b0")

    def test_a_lost_answer_is_not_repeated_and_not_called_a_failure(self):
        for lost in (self.refusal(504, "machine_unconfirmed"), TimeoutError("timed out")):
            with self.subTest(lost=lost):
                self.answers[("POST", "/api/new-session")] = [lost]
                err = self.error("session", "new", "--machine", "mini-pc", "--project", "/w", "--message", "go")
                self.assertIn("not known whether this was done", err)
                self.assertIn("Do not repeat it", err)
                self.assertEqual(self.paths_there(), ["POST /api/new-session"])
        self.answers[("GET", "/api/sessions")] = [TimeoutError("timed out")]
        self.assertNotIn("not known whether", self.error("session", "list", "--machine", "mini-pc"))

    def test_a_refusal_says_why(self):
        self.answers[("GET", "/api/sessions")] = [self.refusal(403, "control_off", "its user switched this off")]
        self.assertIn("mini-pc: its user switched this off", self.error("session", "list", "--machine", "mini-pc"))

    def test_wait_asks_the_other_computer_only_when_something_happened(self):
        self.answers[("GET", "/api/session")] = [
            {"total": 1, "entries": []}, {"total": 3, "entries": []},
            {"total": 3, "entries": [{"message": {"role": "assistant", "content": [{"type": "text", "text": "all green"}], "stopReason": "stop"}}]},
        ]
        self.answers[("GET", "/api/worker-status")] = {"state": "idle"}
        self.news = [{"after": "e.1"}] * 15 + [{"after": "e.3", "state": "finished"}]
        out = self.ok("session", "send", self.OWN, "--machine", "mini-pc", "--message", "go", "--wait")
        self.assertEqual((out["status"], out["reply"], out["url"]), ("done", "all green", None))
        self.assertEqual(self.paths_there(), ["GET /api/session", "POST /api/chat", "GET /api/worker-status", "GET /api/session", "GET /api/session"])
        self.assertIn("computer=mini0", self.sent("GET", "/control/wait")[0][1])

    def test_the_end_of_the_run_before_is_not_ours(self):
        self.answers[("GET", "/api/session")] = [{"total": 1}, {"total": 1}, {"total": 2}, {"total": 2, "entries": []}]
        self.answers[("GET", "/api/worker-status")] = [{"state": "running"}, {"state": "idle"}]
        self.news = [{"after": "e.2", "state": "finished"}, {"after": "e.3", "state": "finished"}]
        self.ok("session", "send", self.OWN, "--machine", "mini-pc", "--message", "go", "--wait")
        self.assertEqual(self.news, [])

    def test_a_fault_while_it_waits_says_that_the_message_was_sent(self):
        self.answers[("GET", "/api/session")] = {"total": 1}
        self.news = [ConnectionRefusedError("own pi-web restarts")]
        self.routes[("GET", "/api/ui/control/wait")] = lambda: (_ for _ in ()).throw(self.news[0])
        err = self.error("session", "send", self.OWN, "--machine", "mini-pc", "--message", "go", "--wait")
        self.assertIn("do not send it again", err)

    def test_restart_names_what_it_ends(self):
        self.answers[("GET", "/api/version")] = {"canRestart": True}
        self.answers[("GET", "/api/metrics")] = {"terminals": ["t1"], "workers": [
            {"session_id": "a.jsonl", "state": "running"}, {"session_id": "b.jsonl", "state": "running", "survives_restart": True}, {"session_id": "c.jsonl", "state": "idle"}]}
        restart = ("server", "restart", "--machine", "mini-pc")
        self.assertIn("--yes", self.error(*restart))
        self.assertIn("--stop-sessions a.jsonl --end-terminals t1", self.error(*restart, "--yes"))
        self.assertNotIn("POST /api/restart", self.paths_there())
        self.ok(*restart, "--yes", "--stop-sessions", "a.jsonl", "--end-terminals", "t1")
        self.assertEqual(self.paths_there()[-1], "POST /api/restart")
        self.answers[("GET", "/api/version")] = {}
        self.assertIn("a service", self.error(*restart, "--yes", "--stop-sessions", "a.jsonl", "--end-terminals", "t1"))

    def self_update(self, **status):
        return {"version": "44", "latest": "45", "hasUpdate": True, "runningSessions": [], "openTerminals": [], **status}

    def test_an_update_as_the_button_on_the_website(self):
        runs = {"runningSessions": [{"id": "a.jsonl", "name": "Tests"}], "openTerminals": ["h1"]}
        self.answers[("GET", "/api/self-update")] = [
            self.self_update(**runs), self.self_update(**runs),
            self.self_update(job={"state": "installing"}),
            self.refusal(502, "machine_offline"),  # it restarts
            self.self_update(version="45", hasUpdate=False, refused="up_to_date", job={"state": "done", "result": "updated", "from": "44", "to": "45", "version": "45"}),
        ]
        self.answers[("POST", "/api/self-update")] = self.self_update(job={"state": "checking"})
        self.assertIn("--yes", self.error("server", "update", "--machine", "mini-pc"))
        err = self.error("server", "update", "--yes", "--machine", "mini-pc")
        self.assertIn("--stop-sessions a.jsonl --end-terminals h1", err)
        self.assertIn("a.jsonl (Tests)", err)
        self.assertNotIn("POST /api/self-update", self.paths_there())
        with patch.object(pi_web, "_sleep", lambda _s: None):
            out = self.ok("server", "update", "--yes", "--machine", "mini-pc", "--stop-sessions", "a.jsonl", "--end-terminals", "h1")
        self.assertEqual((out["machine"], out["result"], out["to"]), ("mini-pc", "updated", "45"))
        started = [body for head, body in self.asked() if head["method"] == "POST"]
        self.assertEqual([json.loads(b) for b in started], [{"when": "now", "stopSessions": ["a.jsonl"], "endTerminals": ["h1"]}])
        # Never the way without the checks: /api/update or /api/machines/update.
        self.assertEqual(self.sent("POST", "/api/machines/update"), [])
        self.assertNotIn("POST /api/update", self.paths_there())

    def test_an_update_there_is_refused_with_its_reason(self):
        self.answers[("GET", "/api/self-update")] = self.self_update(refused="no_service")
        self.assertIn("no service runs pi-web there", self.error("server", "update", "--yes", "--machine", "mini-pc"))
        self.answers[("GET", "/api/self-update")] = self.self_update(hasUpdate=False, refused="up_to_date")
        self.assertEqual(self.ok("server", "update", "--yes", "--machine", "mini-pc")["result"], "up_to_date")
        self.answers[("GET", "/api/self-update")] = self.self_update()
        self.answers[("POST", "/api/self-update")] = self.refusal(409, "too_often")
        self.assertIn("wait an hour", self.error("server", "update", "--yes", "--machine", "mini-pc"))
        self.answers[("GET", "/api/self-update")] = self.refusal(403, "machine_path_forbidden")
        self.assertIn("too old", self.error("server", "update", "--yes", "--machine", "mini-pc"))
        self.answers[("GET", "/api/self-update")] = self.refusal(403, "control_off")
        self.assertIn("words", self.error("server", "update", "--yes", "--machine", "mini-pc"))

    def test_a_lost_answer_to_an_update_is_not_asked_again(self):
        self.answers[("GET", "/api/self-update")] = [self.self_update(), self.self_update()]
        self.answers[("POST", "/api/self-update")] = self.refusal(504, "machine_unconfirmed")
        self.assertIn("not known whether", self.error("server", "update", "--yes", "--machine", "mini-pc"))
        self.assertEqual(self.paths_there().count("POST /api/self-update"), 1)

    def test_check_update_of_a_computer_of_the_website(self):
        self.answers[("GET", "/api/self-update")] = self.self_update(runningSessions=[{"id": "a.jsonl", "name": "x"}], backgroundJobs=2)
        got = self.ok("server", "check-update", "--machine", "mini-pc")["machines"][0]
        self.assertEqual((got["name"], got["current"], got["latest"], got["hasUpdate"], got["runningSessions"], got["backgroundJobs"]),
                         ("mini-pc", "44", "45", True, ["a.jsonl"], 2))
        self.assertEqual(self.sent("POST", "/api/machines/versions"), [])

    def test_what_stays_on_the_website(self):
        self.assertIn("drop --machine", self.error("machine", "remove", "x", "--yes", "--machine", "mini-pc"))
        self.assertIn("not on mini-pc", self.error("session", "read", "current", "--machine", "mini-pc"))

    PAUSED = "the user has paused this swarm; it goes on when he resumes it"

    def test_a_held_message_is_no_finished_run(self):
        self.routes[("POST", "/api/new-session")] = {"id": self.OWN}
        self.routes[("POST", "/api/chat")] = {"ok": True, "status": "queued", "held": self.PAUSED}
        # Its file grows although nothing runs, such as by a name.
        totals = iter(range(100))
        self.routes[("GET", "/api/session")] = lambda: {"total": next(totals), "entries": []}
        for argv in (("session", "new", "--project", "/w"), ("session", "send", self.OWN)):
            for wait in ((), ("--wait",)):
                with self.subTest(argv=argv, wait=wait):
                    out = self.ok(*argv, "--message", "go", *wait)
                    self.assertEqual(out["held"], self.PAUSED)  # as the server says it
                    self.assertNotIn("reply", out)
                    self.assertNotEqual(out.get("status"), "done")
                    self.assertEqual(self.sent("GET", "/api/worker-status"), [])

    def test_usage(self):
        self.answers[("GET", "/api/system-usage")] = {"cpuPercent": 5, "memoryPercent": 50, "memoryTotalBytes": 2**30}
        self.assertEqual(self.ok("machine", "usage", "mini-pc"),
                         {"machines": [{"machine": "mini-pc", "cpuPercent": 5, "memoryPercent": 50, "memoryTotalGiB": 1.0}]})


class TestMachineUpdate(MachinesTestCase):
    """`server update` and `check-update` with --machine."""

    def setUp(self):
        super().setUp()
        self.versions = [
            {"id": "", "name": "mini", "current": "44", "latest": "45", "hasUpdate": True, "canRestart": True, "runningSessions": []},
            {"id": "pirc", "name": "Pi RC", "current": "44", "latest": "45", "hasUpdate": True, "runningSessions": []},
            {"id": "laptop", "name": "laptop", "runningSessions": [], "error": "offline"},
        ]
        self.runs = []
        self.routes[("POST", "/api/machines/versions")] = lambda: {"machines": self.versions}
        self.routes[("POST", "/api/machines/update")] = lambda: {"update": self.runs.pop(0)}
        self.routes[("GET", "/api/machines/update")] = self.next_run
        sleeper = patch.object(pi_web, "_sleep", lambda _s: None)
        sleeper.start()
        self.addCleanup(sleeper.stop)

    def next_run(self):
        run = self.runs.pop(0)
        if isinstance(run, Exception):
            raise run
        return {"update": run}

    @staticmethod
    def run_of(finished=False, **results):
        machines = [
            {"id": id, "name": id, "stopSessions": ["x"], "endTerminals": ["y"], **({"state": "done", "result": result} if finished else {"state": result})}
            for id, result in results.items()
        ]
        return {"machines": machines, **({"finishedAt": "now"} if finished else {})}

    def body(self):
        return json.loads(self.sent("POST", "/api/machines/update")[0][2])

    def test_needs_yes(self):
        self.assertIn("--yes", self.refused("server", "update", "--machine", "pirc"))
        self.assertIn("--yes", self.refused("server", "restart", "--machine", "pirc"))

    def restart(self, *argv):
        self.routes[("POST", "/m/pirc/api/restart")] = {"status": "restarting"}
        code, out, err = self.main("server", "restart", "--machine", "pirc", "--yes", *argv)
        restarts = [path for path in self.paths() if path.endswith("/api/restart")]
        self.assertEqual(restarts, [] if code else ["/m/pirc/api/restart"])
        return out, err

    def test_restart_of_a_machine_needs_a_service_and_an_answer(self):
        for change, said in (
            ({}, "a service"), ({"canRestart": False}, "a service"),
            ({"canRestart": True, "error": "offline"}, "no answer"), ({"canRestart": True, "error": "unauthorized"}, "token"),
        ):
            with self.subTest(change=change):
                before = dict(self.versions[1])
                self.versions[1].update(change)
                out, err = self.restart()
                self.assertEqual(out, "")
                self.assertIn(said, err)
                self.versions[1] = before

    def test_restart_of_a_machine_names_what_it_ends(self):
        self.versions[1].update(canRestart=True, error="check_failed", runningSessions=["a.jsonl"], openTerminals=["t1"], backgroundJobs=2)
        for given in ([], ["--stop-sessions", "a.jsonl"], ["--end-terminals", "t1"]):
            with self.subTest(given=given):
                out, err = self.restart(*given)
                self.assertEqual(out, "")
                self.assertIn("--stop-sessions a.jsonl --end-terminals t1", err)
        out, _ = self.restart("--stop-sessions", "a.jsonl", "--end-terminals", "t1")
        self.assertEqual(json.loads(out), {"status": "restarting", "machine": "Pi RC", "backgroundJobs": 2})

    def test_machine_list_of_another_machine(self):
        self.routes[("GET", "/m/pirc/api/machines")] = {"self": {"name": "Pi RC"}, "machines": [{"id": "x", "name": "attic"}]}
        got = self.ok("machine", "list", "--machine", "pirc")
        self.assertEqual(got["of"], "Pi RC")
        self.assertEqual([(m["name"], m["this"]) for m in got["machines"]], [("Pi RC", True), ("attic", False)])

    def test_updates_one_machine_through_this_pi_web(self):
        self.runs = [self.run_of(pirc="waiting"), self.run_of(pirc="installing"), self.run_of(True, pirc="updated")]
        code, out, err = self.main("server", "update", "--machine", "PI RC", "--yes")
        self.assertEqual(code, 0, err)
        self.assertEqual(self.body(), {"machines": [{"id": "pirc", "stopSessions": [], "endTerminals": []}]})
        self.assertEqual(json.loads(out)["machines"], [{"id": "pirc", "name": "pirc", "state": "done", "result": "updated"}])
        self.assertIn("pirc: installing", err)
        self.assertEqual([p for p in self.paths() if p.startswith("/m/")], [])
        self.assertEqual(self.sent("POST", "/api/update"), [])

    def test_all_names_what_it_skips_and_survives_the_hub_restarting(self):
        down = urllib.error.URLError("refused")
        self.runs = [self.run_of(pirc="waiting"), down, down, self.run_of(True, pirc="updated", hub="updated")]
        code, out, err = self.main("server", "update", "--machine", "all", "--yes")
        self.assertEqual(code, 0, err)
        self.assertEqual([m["id"] for m in self.body()["machines"]], ["", "pirc"])
        self.assertIn("update-status", err)
        skipped = json.loads(out)["skipped"]
        self.assertEqual([m["name"] for m in skipped], ["laptop"])
        self.assertIn("no answer", skipped[0]["note"])

    def test_running_sessions_need_consent_by_id(self):
        self.versions[1]["runningSessions"] = ["a.jsonl", "b.jsonl"]
        for given in ([], ["--stop-sessions", "a.jsonl"]):
            with self.subTest(given=given):
                code, out, err = self.main("server", "update", "--machine", "pirc", "--yes", *given)
                self.assertEqual((code, out), (1, ""))
                self.assertIn("--stop-sessions a.jsonl,b.jsonl", err)
                self.assertEqual(self.sent("POST", "/api/machines/update"), [])
        self.runs = [self.run_of(True, pirc="updated")]
        self.ok("server", "update", "--machine", "pirc", "--yes", "--stop-sessions", "a.jsonl,b.jsonl")
        self.assertEqual(self.body(), {"machines": [{"id": "pirc", "stopSessions": ["a.jsonl", "b.jsonl"], "endTerminals": []}]})

    def test_consent_is_per_machine_and_only_for_named_sessions(self):
        self.versions[0].update(canRestart=False, runningSessions=["hidden.jsonl"])
        self.versions[1]["runningSessions"] = ["a.jsonl"]
        err = self.main("server", "update", "--machine", "all", "--yes")[2]
        self.assertIn("--stop-sessions a.jsonl\n", err)
        self.assertNotIn("hidden.jsonl", err)
        self.runs = [self.run_of(True, pirc="updated")]
        self.ok("server", "update", "--machine", "all", "--yes", "--stop-sessions", "a.jsonl")
        self.assertEqual([m["stopSessions"] for m in self.body()["machines"]], [[], ["a.jsonl"]])

    def test_open_terminals_need_consent_by_id(self):
        self.versions[1].update(runningSessions=["a.jsonl"], openTerminals=["T1", "T2"])
        for given in ([], ["--stop-sessions", "a.jsonl"], ["--stop-sessions", "a.jsonl", "--end-terminals", "T1"]):
            with self.subTest(given=given):
                code, out, err = self.main("server", "update", "--machine", "pirc", "--yes", *given)
                self.assertEqual((code, out), (1, ""))
                self.assertIn("ends these open terminals: Pi RC: ", err)
                self.assertIn("add --stop-sessions a.jsonl --end-terminals T1,T2\n", err)
                self.assertEqual(self.sent("POST", "/api/machines/update"), [])
        self.runs = [self.run_of(True, pirc="updated")]
        self.ok("server", "update", "--machine", "pirc", "--yes", "--stop-sessions", "a.jsonl", "--end-terminals", "T1,T2")
        self.assertEqual(
            self.body(), {"machines": [{"id": "pirc", "stopSessions": ["a.jsonl"], "endTerminals": ["T1", "T2"]}]}
        )

    def test_terminals_where_nothing_restarts_are_not_ended(self):
        self.versions[0].update(canRestart=False, openTerminals=["T1"])
        self.runs = [self.run_of(True, hub="restart_needed")]
        self.ok("server", "update", "--machine", "this", "--yes")
        self.assertEqual(self.body()["machines"][0]["endTerminals"], [])

    def test_lost_record(self):
        self.runs = [self.run_of(pirc="waiting"), None]
        code, _, err = self.main("server", "update", "--machine", "pirc", "--yes")
        self.assertEqual(code, 1)
        self.assertIn("no record", err)

    def test_a_failure_is_an_error_that_still_prints_every_result(self):
        self.runs = [self.run_of(True, pirc="no_return", hub="not_started")]
        code, out, err = self.main("server", "update", "--machine", "all", "--yes")
        self.assertEqual(code, 1)
        self.assertIn("did not come back", json.loads(out)["machines"][0]["note"])
        self.assertIn("not updated: pirc, hub", err)

    def test_nothing_to_update(self):
        self.versions[1].update(current="45", hasUpdate=False)
        self.assertEqual(self.ok("server", "update", "--machine", "pirc", "--yes")["machines"], [])
        code, _, err = self.main("server", "update", "--machine", "laptop", "--yes")
        self.assertEqual(code, 1)
        self.assertIn("laptop: not updated: no answer", err)
        self.assertEqual(self.sent("POST", "/api/machines/update"), [])

    def test_check_update(self):
        got = self.ok("server", "check-update", "--machine", "all")["machines"]
        self.assertEqual([m["name"] for m in got], ["mini", "Pi RC", "laptop"])
        self.assertNotIn("note", got[0])
        self.assertIn("cannot tell whether a service", got[1]["note"])

    def test_update_status(self):
        self.runs = [None, self.run_of(True, pirc="old_version")]
        self.assertEqual(self.ok("server", "update-status"), {"update": None})
        self.assertIn("still runs the old version", self.ok("server", "update-status")["update"]["machines"][0]["note"])

    def test_already_running_and_older_pi_web(self):
        def fail(status, message):
            def answer():
                raise FakeHTTPError(status, json.dumps({"error": message}))
            return answer

        self.routes[("POST", "/api/machines/update")] = fail(409, "an update is already running")
        self.assertIn("update-status", self.main("server", "update", "--machine", "pirc", "--yes")[2])
        self.routes[("POST", "/api/machines/versions")] = fail(404, "not found")
        self.assertIn("update this one first", self.main("server", "update", "--machine", "pirc", "--yes")[2])


class TestMain(unittest.TestCase):
    def test_ctl_error_exits_1(self):
        class Boom:
            def request(self, *args, **kwargs):
                raise pi_web.CtlError("nope")

        with patch("sys.stderr", io.StringIO()):
            code = pi_web.main(["schedule", "list"], client=Boom())
        self.assertEqual(code, 1)


class TestSkillFiles(unittest.TestCase):
    def test_every_topic_file_is_named_in_the_skill_and_every_link_works(self):
        folder = Path(__file__).resolve().parents[1]
        topics = sorted((folder / "references").glob("*.md"))
        skill = (folder / "SKILL.md").read_text()
        for topic in topics:
            self.assertIn(f"(references/{topic.name}", skill)
        for file in [folder / "SKILL.md", *topics]:
            for link in re.findall(r"\]\(([^)]+)\)", file.read_text()):
                if link == "url":
                    continue
                with self.subTest(file=file.name, link=link):
                    path, _, anchor = link.partition("#")
                    target = (file.parent / path).resolve() if path else file
                    headings = re.findall(r"(?m)^#+ (.*)$", target.read_text())
                    if anchor:
                        self.assertIn(anchor, [re.sub(r"[^\w\- ]", "", h.lower()).replace(" ", "-") for h in headings])


if __name__ == "__main__":
    unittest.main()
