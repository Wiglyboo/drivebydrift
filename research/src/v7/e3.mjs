import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.sim(1);await p.shot('s2');await b.close();
