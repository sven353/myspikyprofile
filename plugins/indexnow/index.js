"use strict";
// Netlify build plugin: submits new, changed and deleted URLs to IndexNow after a successful production deploy.
// onPostBuild runs before the deploy is published and only reads. onSuccess runs after the deploy is live and
// cannot stop or fail it. All logic is in lib.js, which never throws.
const path = require("node:path");
const lib = require("./lib.js");

module.exports = {
  async onPostBuild({ constants }) {
    const root = constants.CONFIG_PATH ? path.dirname(constants.CONFIG_PATH) : process.cwd();
    await lib.runPostBuild({ root, publishDir: constants.PUBLISH_DIR, env: process.env });
  },
  async onSuccess({ utils }) {
    const r = await lib.runSuccess({ env: process.env });
    try { if (r && r.summary) utils.status.show({ title: "IndexNow", summary: r.summary }); } catch { /* the summary is optional */ }
  },
};
