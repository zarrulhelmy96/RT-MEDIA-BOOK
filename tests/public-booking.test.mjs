import test from 'node:test';
import assert from 'node:assert/strict';
import {publicBooking} from '../lib/public-booking.ts';
test('public calendar exposes availability only, including when new private fields are added',()=>{const record={id:'private-id',date:'2026-12-10',slot:'20:00',status:'confirmed',team:'Private team',opponent:'Private opponent',name:'Customer',phone:'+60123456789',venue:'KEMPAS AWANA',package:'LIVE DRONE',reason:'Internal note',actor:'manager@example.com',futureSecret:'must not leak'};assert.deepEqual(publicBooking(record),{date:'2026-12-10',slot:'20:00',status:'confirmed'});});
