const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const path = require("node:path");

const library = fs.readFileSync(path.join(__dirname, "../js/library.js"), "utf8");
for (const locale of ["en-IE", "es-ES", "en-IN"]) {
  test(locale, () => {
    const context = vm.createContext({ locale });
    vm.runInContext(`const NativeFormat = Intl.NumberFormat;
      Intl.NumberFormat = function (_, options) { return new NativeFormat(locale, options); };
      Number.prototype.toLocaleString = function () { return new NativeFormat(locale).format(this); };`, context);
    vm.runInContext(library, context);
    const widget = context.pxWidget;
    for (const value of [1000, 12345, 1234567]) {
      assert.equal(widget.formatNumber(value), value.toLocaleString(locale));
    }
    const formatted = widget.formatNumber("-12345.50", 2);
    assert.equal(formatted, (-12345.5).toLocaleString(locale, { minimumFractionDigits: 2 }));
    assert.equal(formatted.replaceAll(widget.thousandSeparator(), "").replaceAll(widget.decimalSeparator(), "."), "-12345.50");
    assert.equal(widget.formatNumber(0.123456789), "0" + widget.decimalSeparator() + "123456789");
    assert.equal(widget.formatNumber(null), null);
    assert.equal(widget.formatNumber("<missing>"), "&lt;missing&gt;");
  });
}
