import Jasmine from 'jasmine';

const runner = new Jasmine();

runner.exitOnCompletion = false;

await runner.loadConfigFile('spec/support/jasmine.mjs');

const resultado = await runner.execute();

process.exitCode = resultado.overallStatus === 'passed' ? 0 : 1;