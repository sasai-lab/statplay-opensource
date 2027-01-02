// Translate a complete message with named fields. Language order comes from the build.
export function translator(tags, messages) {
  return function message(id, fields = {}) {
    const tag = typeof document === 'undefined' ? 'ja' : document.documentElement.lang;
    const index = tags.indexOf(tag);
    const row = messages[id];
    if (!row) throw new Error('Unknown message ' + id);
    return row[index < 0 ? 0 : index].replace(/\{(\w+)\}/g, (_, key) => {
      if (!Object.prototype.hasOwnProperty.call(fields, key)) {
        throw new Error('Missing field ' + id + '.' + key);
      }
      return String(fields[key]);
    });
  };
}
