// Runs every test file in order and exits with a failure code if anything fails.   Use:  node tests/run.js
import { report } from './harness.js';
const files=['logic','storage','settings','security','friends','mine','rest','extras','retake','paths','refresh','soak','a11y','architecture'];
for(const f of files){console.log('\n=== '+f+' ===');await import(`./${f}.test.js`)}
const {fails,passes}=report();
console.log(fails?`\n${fails} FAILED, ${passes} passed`:`\nALL PASSED (${passes} checks)`);
process.exit(fails?1:0);
