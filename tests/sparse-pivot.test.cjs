const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("a missing CSV pivot combination gets a renderable default cell", () => {
    const context = vm.createContext({});
    for (const file of ["constant.js", "table_v2.library.js"]) {
        vm.runInContext(readFileSync(path.join(__dirname, "../js", file), "utf8"), context);
    }
    const widget = context.pxWidget;
    widget.jQuery = {
        extend: (_, target, source) => Object.assign(target, structuredClone(source)),
        each: (items, fn) => items.forEach((item, index) => fn(index, item)),
    };
    widget.draw = { params: { demo: {
        rowFields: ["Area"], columnFields: ["Year"], defaultContent: "..",
        data: [
            { Area: "A", Year: "2024", VALUE: { VALUE: "1", DECIMAL: 0 } },
            { Area: "A", Year: "2025", VALUE: { VALUE: "2", DECIMAL: 0 } },
            { Area: "B", Year: "2024", VALUE: { VALUE: "0", DECIMAL: 0 } },
        ],
    } } };
    let output;
    widget.table_v2.renderPivotedTableCsv = result => { output = result.data; };
    widget.table_v2.pivotDataCsv("demo");
    assert.equal(output[2][0], "B");
    assert.equal(output[2][1].VALUE, "0");
    assert.equal(output[2][2].VALUE, "..");
});
