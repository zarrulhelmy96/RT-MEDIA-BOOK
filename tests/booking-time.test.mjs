import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSlot,overlaps} from '../lib/booking-time.ts';
test('custom time input validation',()=>{assert.equal(resolveSlot('LAIN-LAIN',' 15:00 - 17:30 '),'15:00-17:30');for(const v of ['', 'petang','24:00-25:00','12:60-15:00','12:00-12:00'])assert.throws(()=>resolveSlot('LAIN-LAIN',v));});
test('overlaps with standard slots but permits adjacent slots',()=>{const date='2026-12-10';assert.equal(overlaps({date,slot:'08:00'},{date,slot:'09:30-11:00'}),true);assert.equal(overlaps({date,slot:'08:00'},{date,slot:'10:00-11:00'}),false);});
test('overnight conflicts across dates',()=>{assert.equal(overlaps({date:'2026-12-10',slot:'23:00-01:00'},{date:'2026-12-11',slot:'00:00'}),true);assert.equal(overlaps({date:'2026-12-10',slot:'22:00'},{date:'2026-12-11',slot:'00:00'}),false);});
