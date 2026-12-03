import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/frontier-local-development.mjs';
test('enterprise referral only',()=>assert.equal(m.describeLocalEnterprise({regionId:'r',organizationId:'o',kind:'cooperative',formationRef:'f'}).committed,false));
test('labor preserves population',()=>assert.equal(m.describeLocalLabor({regionId:'r',personId:'p',occupationRef:'o',employmentRef:'e',skillRef:'s'}).populationCreated,0));
test('culture not forced',()=>assert.equal(m.describeLocalCulture({regionId:'r',kind:'religion',formationRef:'f'}).automaticFormation,false));
