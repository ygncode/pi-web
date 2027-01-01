"""Types a line into a real terminal window and answers its questions.

    python type.py END [QUESTION=ANSWER ...] -- SHELL [ARGUMENT ...]

The line is in TYPE_LINE. QUESTION and END are regular expressions. An answer is followed
by Enter, unless it ends with "!". Prints what the window showed. Exit status 1 when END
did not come within TYPE_LIMIT seconds (600), or the window was closed. On Windows it needs pywinpty.
"""
import os
import queue
import re
import signal
import sys
import threading
import time

split = sys.argv.index("--")
end, *pairs = sys.argv[1:split]
shell = sys.argv[split + 1 :]
line = os.environ.pop("TYPE_LINE")
answers = [pair.split("=", 1) for pair in pairs]
ESCAPES = re.compile(r"\x1b(\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(\x07|\x1b\\)|[()][0-9A-B]|[=>78])")
LIMIT = float(os.environ.pop("TYPE_LIMIT", 600))

if os.name == "nt":
    from winpty import PtyProcess

    window = PtyProcess.spawn(shell, dimensions=(50, 200))
    read, write = (lambda: window.read(4096)), window.write
else:
    import pty

    pid, terminal = pty.fork()
    if pid == 0:
        os.execvp(shell[0], shell)

    def read():
        try:
            data = os.read(terminal, 4096)
        except OSError:
            data = b""
        if not data:
            raise EOFError
        return data.decode("utf-8", "replace")

    def write(text):
        os.write(terminal, text.encode())

output = queue.Queue()


def read_all():
    # In a thread: a read has no limit of its own, and waits for ever at a question that
    # nobody answers.
    while True:
        try:
            output.put(read())
        except (EOFError, OSError):
            output.put(None)
            return


threading.Thread(target=read_all, daemon=True).start()
shown = ""
deadline = time.time() + LIMIT


def plain():
    # Windows writes several spaces as a move of the cursor.
    return ESCAPES.sub("", re.sub(r"\x1b\[(\d*)C", lambda move: " " * int(move[1] or 1), shown))


def read_until(pattern, since):
    """The end of the first match after `since`, or of a question, and that one's answer."""
    global shown
    while time.time() < deadline:
        try:
            new = output.get(timeout=max(0.1, deadline - time.time()))
        except queue.Empty:
            break
        if new is None:
            return None
        shown += new
        text = plain()[since:]
        found = []
        for question, answer in [(pattern, None), *answers]:
            match = re.search(question, text)
            if match:
                found.append((match.end(), answer))
        if found:
            first, answer = min(found, key=lambda item: item[0])
            return since + first, answer
    print(f"!! nothing more came within {LIMIT:.0f} seconds; the window showed:")
    return None


done = False
at = read_until(r"[>$%#] ?$", 0)
if at:
    time.sleep(1)
    write(line + "\r")
    position = at[0]
    while result := read_until(end, position):
        position, answer = result
        if answer is None:
            done = True
            break
        time.sleep(0.5)
        write(answer[:-1] if answer.endswith("!") else answer + "\r")
if done:
    # The prompt comes back: the window was not closed.
    answers = []
    write("echo still-$(echo here)\r")
    done = bool(read_until("still-here", position))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
print(plain(), flush=True)
if os.name == "nt":
    window.close(force=True)
else:
    os.kill(pid, signal.SIGHUP)
    os.close(terminal)
os._exit(0 if done else 1)
