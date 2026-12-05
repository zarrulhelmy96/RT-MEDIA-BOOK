export const VENUES = ['KEMPAS AWANA','DAIMAN AG','DAIMAN NATURAL GRASS','ARENA KPJ A','ARENA KPJ B','ARENA TEBING A','ARENA TEBING B','M&M EKOFLORA','J ARENA','LAIN-LAIN'];
export const PACKAGES = ['LIVE KAMERA','LIVE DRONE','COMBO KAMERA+LIVE KAMERA','COMBO KAMERA+LIVE DRONE','COMBO KAMERA+LIVE KAMERA+ LIVE DRONE'];
export function bookingOptions(input:{venueChoice?:unknown;customVenue?:unknown;package?:unknown}){
 if(typeof input.package!=='string'||!PACKAGES.includes(input.package))throw Error('Sila pilih pakej live yang sah.');
 if(typeof input.venueChoice!=='string'||!VENUES.includes(input.venueChoice))throw Error('Sila pilih padang yang sah.');
 const venue=input.venueChoice==='LAIN-LAIN'?(typeof input.customVenue==='string'?input.customVenue.trim():''):input.venueChoice;
 if(!venue||venue.length>150)throw Error('Sila isi nama padang lain (maksimum 150 aksara).');
 return {venue,venueChoice:input.venueChoice,package:input.package};
}
