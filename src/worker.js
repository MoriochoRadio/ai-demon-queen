/* global importScripts */
importScripts('battle.js','mind.js','nights.js','raise.js','brain.js');
self.onmessage=e=>self.Brain.handle(e.data,x=>self.postMessage(x));
