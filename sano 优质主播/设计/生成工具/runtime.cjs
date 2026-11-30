'use strict';
const path=require('node:path'),os=require('node:os');
let playwright;
if(process.env.SANO_NODE_MODULES)playwright=require(path.join(process.env.SANO_NODE_MODULES,'playwright'));
else {try{playwright=require('playwright');}catch{playwright=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));}}
module.exports={chromium:playwright.chromium,chrome:process.env.SANO_CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)};
