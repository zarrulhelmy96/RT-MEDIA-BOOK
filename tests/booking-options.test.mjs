import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingOptions,VENUES,PACKAGES} from '../lib/booking-options.ts';
test('all named venues and packages resolve canonical names',()=>{for(const venueChoice of VENUES.filter(v=>v!=='LAIN-LAIN'))for(const p of PACKAGES)assert.deepEqual(bookingOptions({venueChoice,package:p,customVenue:'ignored'}),{venue:venueChoice,venueChoice,package:p});});
test('other requires trimmed non-empty bounded field name',()=>{assert.equal(bookingOptions({venueChoice:'LAIN-LAIN',customVenue:' Padang Baru ',package:PACKAGES[0]}).venue,'Padang Baru');for(const customVenue of ['', '   ', 'x'.repeat(151)])assert.throws(()=>bookingOptions({venueChoice:'LAIN-LAIN',customVenue,package:PACKAGES[0]}));});
test('tampered and missing choices are rejected',()=>{assert.throws(()=>bookingOptions({venueChoice:'fake',package:PACKAGES[0]}));assert.throws(()=>bookingOptions({venueChoice:VENUES[0],package:'fake'}));assert.throws(()=>bookingOptions({}));});
