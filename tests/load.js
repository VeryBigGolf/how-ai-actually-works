/* Runs the site's plain browser scripts in Node, so the maths can be tested without a page. */
const fs = require('fs'), path = require('path'), vm = require('vm');
exports.load = (files, names) => {
  const src = files.map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
  return vm.runInNewContext(`${src}\n;({${names.join(',')}})`, { Math, console });
};
/* arrays made in the other context fail deepStrictEqual, so compare plain copies */
exports.plain = x => JSON.parse(JSON.stringify(x));
