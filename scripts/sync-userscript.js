'use strict';

/**
 * Synchronizes userscript/course-grabber-ui.js inline into userscript/course-grabber.user.js
 * so that users installing or auto-updating directly from GitHub Raw / jsDelivr or local server
 * always receive a zero-dependency, self-contained userscript.
 */

const fs = require('node:fs');
const path = require('node:path');
const { injectUiIntoUserscript } = require('../server/server');

const ROOT_DIR = path.resolve(__dirname, '..');
const USER_SCRIPT_PATH = path.join(ROOT_DIR, 'userscript', 'course-grabber.user.js');
const UI_ASSETS_PATH = path.join(ROOT_DIR, 'userscript', 'course-grabber-ui.js');

const userScript = fs.readFileSync(USER_SCRIPT_PATH, 'utf8');
const uiAssets = fs.readFileSync(UI_ASSETS_PATH, 'utf8');
const synced = injectUiIntoUserscript(userScript, uiAssets);

fs.writeFileSync(USER_SCRIPT_PATH, synced, 'utf8');
console.log('[sync] Inline UI assets synchronized into userscript/course-grabber.user.js');
