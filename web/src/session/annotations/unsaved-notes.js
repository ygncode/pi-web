// Notes the server has not confirmed yet, kept in this tab so that a reload or a look
// at another session does not lose them. Every change reads the list again: a session
// that was left may still be saving while it is open a second time.
export function createUnsavedNotes(key) {
  function read() {
    try {
      const notes = JSON.parse(sessionStorage.getItem(key));
      return Array.isArray(notes) ? notes : [];
    } catch {
      return [];
    }
  }

  function write(notes) {
    try {
      if (notes.length) sessionStorage.setItem(key, JSON.stringify(notes));
      else sessionStorage.removeItem(key);
    } catch {
      // Without storage the note stays only for as long as its page.
    }
  }

  return {
    read,
    keep: (note) => write([...read().filter(({ id }) => id !== note.id), note]),
    forget: (ids) => write(read().filter(({ id }) => !ids.includes(id))),
  };
}
