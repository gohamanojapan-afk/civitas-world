import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/cultural-society.mjs';
test('ten cultural kinds and independent ownership',()=>{assert.equal(m.cultureKinds.length,10);assert.equal(m.describeCulture({cultureId:'c',kind:'music',originId:'a',continuationRegionId:'b',affiliationId:'e',legalOwnerId:null}).legalOwnerId,null)});
test('hardship not automatic bonus',()=>assert.equal(m.assessCreativeEnvironment({regionId:'r',factors:{population:1,education:1,resources:0,diversity:1,expression:1,patronage:0,historicalExperience:1,existingCulture:1}}).automaticHardshipBonus,false));
test('patronage bounded',()=>assert.throws(()=>m.proposeCulturalPatronage({kind:'royal',patronId:'p',artistId:'a',available:1,funding:2,accepted:true})));
test('exile referral',()=>assert.deepEqual(m.proposeArtistExile({artistId:'a',from:'x',to:'y',reason:'political',accepted:true}).effects,['refer-to-SM03','refer-to-SM10']));
test('transmission non rival',()=>{assert.equal(m.cultureChannels.length,10);assert.equal(m.proposeCultureTransmission({cultureId:'c',from:'a',to:'b',channel:'trade',accepted:true}).automaticProviderLoss,false)});
test('multiple cultures may exceed total one',()=>assert.equal(m.validateCultureAcceptance({regionId:'r',cultures:[{cultureId:'a',prevalence:.9},{cultureId:'b',prevalence:.8}]}).cultures.length,2));
test('reverse transmission allowed',()=>assert.equal(m.proposeDiasporaCulture({cultureId:'c',communityId:'d',originId:'o',kind:'reverse-transmission',accepted:true}).effects.length,1));
test('assimilation not automatic',()=>assert.equal(m.proposeCulturalOutcome({regionId:'r',kind:'assimilation',accepted:false}).effects.length,0));
