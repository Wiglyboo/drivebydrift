import {open} from './t.mjs';import fs from 'fs';
let h=fs.readFileSync('base.html','utf8').replace('size: 300,','size: 800,');fs.writeFileSync('probe.html',h);
