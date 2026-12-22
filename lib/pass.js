/* Regler för pass och streak, samma som i databasfunktionerna (supabase/migrations). */
'use strict';
const { gratislage } = require('./installningar');

// Ett pass gäller om has_premium är sant och slutdatumet ligger i framtiden.
function harPass(profil, nu) {
  if (!profil || profil.has_premium !== true || !profil.premium_expires_at) return false;
  return new Date(profil.premium_expires_at).getTime() > (nu || new Date()).getTime();
}

/* Får eleven öva på momentet? Den enda regeln för studierättigheter; används av alla API-routrar.
 * Betalningsstatusen (harPass) är en sak och rättigheten en annan: gratisläget skriver aldrig något i databasen,
 * så när det stängs av gäller precis de pass som fanns förut. profil = null för den som inte är inloggad. */
function harStudieatkomst(profil, momentetGratis) { return gratislage() || momentetGratis === true || harPass(profil); }

// Dagens datum i Sverige som 'YYYY-MM-DD' (streaken räknas i svensk tid, inte UTC).
function idag(nu) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit' }).format(nu || new Date());
}
function dagarMellan(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }

// Ny streak när eleven löser en uppgift: samma dag = oförändrad, dagen efter = +1, annars börja om på 1.
function nyStreak(streak, senast, dag) {
  if (!senast) return 1;
  const d = dagarMellan(senast, dag);
  if (d <= 0) return Math.max(streak || 0, 1);
  if (d === 1) return (streak || 0) + 1;
  return 1;
}

module.exports = { harPass, harStudieatkomst, idag, nyStreak, dagarMellan };
