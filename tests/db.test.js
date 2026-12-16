// Kör: PGHOST=... PGPORT=... PGUSER=postgres node tests/db.test.js
// Testar SQL-schemat, RLS och databasfunktionerna mot en riktig, lokal Postgres (16+).
// Utan PGHOST hoppas testet över, eftersom det kräver en databas.
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');

if (!process.env.PGHOST) { console.log('Hoppar över databastestet (sätt PGHOST, PGPORT och PGUSER till en lokal Postgres).'); process.exit(0); }

const DB = 'studycoach_test_' + process.pid;
let errors = 0;
function psql(sql, db, file) {
  const args = ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', db || DB];
  if (file) args.push('-f', file); else args.push('-c', sql);
  return execFileSync('psql', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
function ok(name, cond, extra) { if (!cond) { errors++; console.log('FEL', name, extra === undefined ? '' : '→ ' + extra); } }
function fails(name, sql) {
  try { psql(sql); errors++; console.log('FEL', name, '→ gick igenom men skulle stoppas'); } catch (e) { /* väntat */ }
}
// kör SQL som en inloggad elev (rollen authenticated med elevens id i JWT:n)
function asUser(id, sql) { return psql(`begin; set local role authenticated; set local request.jwt.claim.sub = '${id}'; ${sql}; commit;`); }
function asAnon(sql) { return psql(`begin; set local role anon; ${sql}; commit;`); }
function asServer(sql) { return psql(`begin; set local role service_role; ${sql}; commit;`); }

const A = '11111111-1111-1111-1111-111111111111', B = '22222222-2222-2222-2222-222222222222';
psql(`create database ${DB}`, 'postgres');
try {
  psql(null, DB, path.join(__dirname, 'supabase-stub.sql'));
  psql(null, DB, path.join(__dirname, '..', 'supabase', 'migrations', '20261215000000_grund.sql'));

  // profil skapas automatiskt med standardvärden
  psql(`insert into auth.users (id, email) values ('${A}', 'a@exempel.se'), ('${B}', 'b@exempel.se')`);
  ok('profiler skapas', psql('select count(*) from public.profiles') === '2');
  ok('standardvärden', psql(`select has_premium, current_streak, renewal_reminder_sent from public.profiles where id = '${A}'`) === 'f|0|f');

  // RLS: elev A ser bara sin egen profil och kan inte ändra den
  ok('A ser bara sig själv', asUser(A, 'select count(*) from public.profiles') === '1');
  ok('A ser rätt rad', asUser(A, 'select email from public.profiles') === 'a@exempel.se');
  ok('anon ser inget', asAnon('select count(*) from public.profiles') === '0');
  fails('A ger sig själv premium', `begin; set local role authenticated; set local request.jwt.claim.sub = '${A}'; update public.profiles set has_premium = true; commit;`);
  ok('premium oförändrad', psql(`select has_premium from public.profiles where id = '${A}'`) === 'f');
  fails('A skriver framsteg själv', `begin; set local role authenticated; set local request.jwt.claim.sub = '${A}'; insert into public.user_progress (user_id, course_id, topic_id, difficulty) values ('${A}', 'ak9', 'algebra/monster', 'E'); commit;`);
  fails('A läser elevkoder', `begin; set local role authenticated; select * from public.student_codes; commit;`);
  fails('A anropar record_progress direkt', `begin; set local role authenticated; select public.record_progress('${A}', 'ak9', 'algebra/monster', 'E'); commit;`);
  fails('anon anropar redeem direkt', `begin; set local role anon; select public.redeem_student_code('${A}', 'X'); commit;`);

  // record_progress: räknar upp och sätter streak
  let r = JSON.parse(asServer(`select public.record_progress('${A}', 'ak9', 'algebra/monster', 'E')`));
  ok('första rätt', r.solved_count === 1 && r.current_streak === 1, JSON.stringify(r));
  r = JSON.parse(asServer(`select public.record_progress('${A}', 'ak9', 'algebra/monster', 'E')`));
  ok('andra rätt samma dag', r.solved_count === 2 && r.current_streak === 1, JSON.stringify(r));
  asServer(`select public.record_progress('${A}', 'ak9', 'algebra/monster', 'A')`);
  ok('nivåer räknas var för sig', psql(`select string_agg(difficulty || solved_count, ',' order by difficulty) from public.user_progress where user_id = '${A}'`) === 'A1,E2');
  fails('ogiltig nivå', `select public.record_progress('${A}', 'ak9', 'algebra/monster', 'X')`);
  const today = "(now() at time zone 'Europe/Stockholm')::date";
  psql(`update public.profiles set last_active_date = ${today} - 1, current_streak = 4 where id = '${A}'`);
  r = JSON.parse(asServer(`select public.record_progress('${A}', 'ak9', 'algebra/monster', 'E')`));
  ok('igår -> streak +1', r.current_streak === 5, JSON.stringify(r));
  psql(`update public.profiles set last_active_date = ${today} - 3, current_streak = 9 where id = '${A}'`);
  r = JSON.parse(asServer(`select public.record_progress('${A}', 'ak9', 'algebra/monster', 'E')`));
  ok('uppehåll -> streak 1', r.current_streak === 1, JSON.stringify(r));
  ok('A ser sina framsteg', asUser(A, 'select count(*) from public.user_progress') === '2');
  ok('B ser inte A:s framsteg', asUser(B, 'select count(*) from public.user_progress') === '0');

  // elevkoder
  psql(`insert into public.student_codes (code, max_uses, valid_months) values ('SIMON-VT27', 1, 3), ('AVSTANGD', null, 3)`);
  psql(`update public.student_codes set is_active = false where code = 'AVSTANGD'`);
  r = JSON.parse(asServer(`select public.redeem_student_code('${A}', '  simon-vt27 ')`));
  ok('kod inlöst', r.ok === true, JSON.stringify(r));
  ok('pass ca 3 månader', psql(`select has_premium and premium_expires_at between now() + interval '89 days' and now() + interval '93 days' and unlocked_via_code = 'SIMON-VT27' from public.profiles where id = '${A}'`) === 't');
  ok('used_count +1', psql(`select used_count from public.student_codes where code = 'SIMON-VT27'`) === '1');
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'SIMON-VT27')`));
  ok('förbrukad kod', r.ok === false && r.fel === 'forbrukad', JSON.stringify(r));
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'AVSTANGD')`));
  ok('inaktiv kod', r.ok === false && r.fel === 'ogiltig', JSON.stringify(r));
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'FINNS-INTE')`));
  ok('okänd kod', r.ok === false && r.fel === 'ogiltig', JSON.stringify(r));
  psql(`insert into public.student_codes (code, max_uses, valid_months) values ('KLASS-9B', null, 6)`);
  psql(`update public.profiles set has_premium = true, premium_expires_at = now() + interval '12 months' where id = '${B}'`);
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'KLASS-9B')`));
  ok('längre pass behålls', r.ok && psql(`select premium_expires_at > now() + interval '11 months' from public.profiles where id = '${B}'`) === 't', JSON.stringify(r));
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'KLASS-9B')`));
  ok('samma kod två gånger', r.ok === false && r.fel === 'redan-inlost', JSON.stringify(r));
  psql(`insert into public.student_codes (code, valid_months) values ('KOD-A', 3), ('KOD-B', 3)`);
  asServer(`select public.redeem_student_code('${B}', 'KOD-A')`); asServer(`select public.redeem_student_code('${B}', 'KOD-B')`);
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'KOD-A')`));
  ok('växla mellan koder ger inte nytt pass', r.ok === false && r.fel === 'redan-inlost', JSON.stringify(r));
  ok('inlösningar sparas', psql(`select count(*) from public.code_redemptions where user_id = '${B}'`) === '3');
  ok('B ser inte inlösningarna', (() => { try { asUser(B, 'select count(*) from public.code_redemptions'); return false; } catch (e) { return true; } })());
  ok('B ser fortfarande inte koderna', (() => { try { asUser(B, 'select count(*) from public.student_codes'); return false; } catch (e) { return true; } })());

  // ---- gräns för felaktiga kodförsök ----
  psql(null, DB, path.join(__dirname, '..', 'supabase', 'migrations', '20261215190000_kodforsok.sql'));
  for (let i = 0; i < 5; i++) {
    r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'GISSNING-${i}')`));
    ok('felförsök ' + (i + 1) + ' = ogiltig', r.ok === false && r.fel === 'ogiltig', JSON.stringify(r));
  }
  ok('fem försök sparade', psql(`select count(*) from public.code_attempts where user_id = '${B}'`) === '5');
  psql(`insert into public.student_codes (code, valid_months) values ('EFTER-SPARR', 3)`);
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'EFTER-SPARR')`));
  ok('sjätte försöket spärras, även med giltig kod', r.ok === false && r.fel === 'for-manga-forsok', JSON.stringify(r));
  ok('koden räknades inte upp under spärren', psql(`select used_count from public.student_codes where code = 'EFTER-SPARR'`) === '0');
  psql(`update public.code_attempts set attempted_at = now() - interval '16 minutes' where user_id = '${B}'`);
  r = JSON.parse(asServer(`select public.redeem_student_code('${B}', 'EFTER-SPARR')`));
  ok('efter 15 minuter går det igen', r.ok === true, JSON.stringify(r));
  fails('elev läser kodförsök', `begin; set local role authenticated; select count(*) from public.code_attempts; commit;`);
  fails('inre funktionen går inte att anropa direkt', `begin; set local role authenticated; select public.redeem_student_code_inner('${B}', 'X'); commit;`);
  fails('service_role anropar inte heller inre funktionen', `begin; set local role service_role; select public.redeem_student_code_inner('${B}', 'X'); commit;`);

  // ---- betalningar: grant_premium ----
  psql(null, DB, path.join(__dirname, '..', 'supabase', 'migrations', '20261215120000_betalningar.sql'));
  const C = '33333333-3333-3333-3333-333333333333', D = '44444444-4444-4444-4444-444444444444';
  psql(`insert into auth.users (id, email) values ('${C}', 'c@exempel.se'), ('${D}', 'd@exempel.se')`);
  const gp = (id, sess, kund) => JSON.parse(asServer(`select public.grant_premium('${id}', '${sess}', ${kund ? "'" + kund + "'" : 'null'}, 14900, 'sek', 3)`));
  const manFran = (id, expr) => psql(`select (premium_expires_at between ${expr} - interval '1 minute' and ${expr} + interval '1 minute') from public.profiles where id = '${id}'`);
  r = gp(C, 'cs_1', 'cus_C');
  ok('ny betalning: ok', r.ok === true && r.dubblett === false, JSON.stringify(r));
  ok('ny betalning: pass = nu + 3 mån', manFran(C, "now() + interval '3 months'") === 't');
  ok('ny betalning: has_premium och kund-id', psql(`select has_premium::text || stripe_customer_id from public.profiles where id = '${C}'`) === 'truecus_C');
  r = gp(C, 'cs_1', 'cus_C');
  ok('samma session igen = dubblett', r.ok === true && r.dubblett === true, JSON.stringify(r));
  ok('dubblett förlänger inte', manFran(C, "now() + interval '3 months'") === 't');
  ok('ett kvitto sparat', psql(`select count(*) from public.payments where user_id = '${C}'`) === '1');
  // påfyllning före utgång: gammalt slutdatum + 3 månader
  psql(`update public.profiles set premium_expires_at = now() + interval '10 days', renewal_reminder_sent = true where id = '${C}'`);
  r = gp(C, 'cs_2', null);
  ok('påfyllning: gammalt slut + 3 mån', manFran(C, "now() + interval '10 days' + interval '3 months'") === 't', JSON.stringify(r));
  ok('påfyllning nollställer påminnelse', psql(`select renewal_reminder_sent from public.profiles where id = '${C}'`) === 'f');
  ok('kund-id behålls när nytt saknas', psql(`select stripe_customer_id from public.profiles where id = '${C}'`) === 'cus_C');
  // utgånget pass räknas från nu
  psql(`update public.profiles set has_premium = true, premium_expires_at = now() - interval '40 days' where id = '${D}'`);
  gp(D, 'cs_3', 'cus_D');
  ok('utgånget: nu + 3 mån', manFran(D, "now() + interval '3 months'") === 't');
  r = JSON.parse(asServer(`select public.grant_premium('99999999-9999-9999-9999-999999999999', 'cs_4', null, 14900, 'sek', 3)`));
  ok('okänd elev', r.ok === false && r.fel === 'profil-saknas', JSON.stringify(r));
  ok('okänd elev: inget kvitto', psql(`select count(*) from public.payments where stripe_session_id = 'cs_4'`) === '0');
  fails('elev anropar grant_premium direkt', `begin; set local role authenticated; select public.grant_premium('${C}', 'cs_x', null, 1, 'sek', 3); commit;`);
  fails('anon anropar grant_premium direkt', `begin; set local role anon; select public.grant_premium('${C}', 'cs_x', null, 1, 'sek', 3); commit;`);
  fails('elev läser payments', `begin; set local role authenticated; select count(*) from public.payments; commit;`);
  fails('elev skriver payments', `begin; set local role authenticated; insert into public.payments values ('cs_y', '${C}', 1, 'sek', 3); commit;`);
  psql(`delete from auth.users where id = '${C}'`);
  ok('kvitto finns kvar när kontot raderas', psql(`select count(*) from public.payments where stripe_session_id = 'cs_1' and user_id is null`) === '1');

  // ---- lektionsbokningar ----
  psql(null, DB, path.join(__dirname, '..', 'supabase', 'migrations', '20261215150000_lektioner.sql'));
  const E = '55555555-5555-5555-5555-555555555555';
  psql(`insert into auth.users (id, email) values ('${E}', 'e@exempel.se')`);
  const ny = (uid, extra) => asServer(`insert into public.lesson_bookings (user_id, customer_name, customer_email, customer_phone, course_level, package_type, lessons_total, preferred_time, amount_sek${extra ? ', ' + extra[0] : ''})
    values (${uid ? "'" + uid + "'" : 'null'}, 'Elev E', 'e@exempel.se', '0701234567', 'Matte 2c', 'pack_6', 6, 'Tisdagar', 2040${extra ? ', ' + extra[1] : ''}) returning id`);
  const bE = ny(E), bGast = ny(null);
  ok('bokning: standardvärden', psql(`select payment_status || meeting_place || customer_email_sent::text from public.lesson_bookings where id = '${bE}'`) === 'pendingdigitaltfalse');
  ok('elev ser sin egen bokning', asUser(E, 'select count(*) from public.lesson_bookings') === '1');
  ok('elev ser inte gästens bokning', asUser(E, `select count(*) from public.lesson_bookings where id = '${bGast}'`) === '0');
  ok('annan elev ser inget', asUser(B, 'select count(*) from public.lesson_bookings') === '0');
  ok('anon ser inget', asAnon('select count(*) from public.lesson_bookings') === '0');
  fails('anon skapar bokning', `begin; set local role anon; insert into public.lesson_bookings (customer_name, customer_email, customer_phone, course_level, package_type, lessons_total, preferred_time, amount_sek) values ('X Y', 'x@y.se', '0701234567', 'Ak 9', 'single', 1, 'snart', 1); commit;`);
  fails('elev markerar sin bokning betald', `begin; set local role authenticated; set local request.jwt.claim.sub = '${E}'; update public.lesson_bookings set payment_status = 'paid'; commit;`);
  ok('fortfarande pending', psql(`select payment_status from public.lesson_bookings where id = '${bE}'`) === 'pending');
  fails('ogiltig status', `update public.lesson_bookings set payment_status = 'gratis' where id = '${bE}'`);
  fails('ogiltigt paket-id', `update public.lesson_bookings set package_type = 'DROP TABLE' where id = '${bE}'`);
  fails('pris 0', `update public.lesson_bookings set amount_sek = 0 where id = '${bE}'`);
  fails('ogiltig plats', `update public.lesson_bookings set meeting_place = 'manen' where id = '${bE}'`);
  asServer(`update public.lesson_bookings set stripe_session_id = 'cs_1x' where id = '${bE}'`);
  fails('samma Stripe-session på två bokningar', `update public.lesson_bookings set stripe_session_id = 'cs_1x' where id = '${bGast}'`);
  // villkorad uppdatering pending -> paid (som servern gör): andra gången ändras ingen rad
  ok('pending -> paid', asServer(`with u as (update public.lesson_bookings set payment_status = 'paid', paid_at = now() where id = '${bE}' and payment_status = 'pending' returning 1) select count(*) from u`) === '1');
  ok('andra gången: ingen ändring', asServer(`with u as (update public.lesson_bookings set payment_status = 'paid' where id = '${bE}' and payment_status = 'pending' returning 1) select count(*) from u`) === '0');
  psql(`delete from auth.users where id = '${E}'`);
  ok('konto raderat: bokningen finns kvar utan user_id', psql(`select count(*) from public.lesson_bookings where id = '${bE}' and user_id is null`) === '1');

  // ---- granskningen 16 dec: hastighetsgräns, passets källa, återbetalning ----
  psql(null, DB, path.join(__dirname, '..', 'supabase', 'migrations', '20261216120000_granskning.sql'));
  const hit = k => asServer(`select public.rate_limit_hit('${k}', 600, 3)`);
  ok('rate_limit_hit: tre tillåtna, fjärde nej', [hit('ip:a'), hit('ip:a'), hit('ip:a'), hit('ip:a')].join() === 't,t,t,f');
  ok('rate_limit_hit: annan nyckel opåverkad', hit('ip:b') === 't');
  fails('anon anropar rate_limit_hit', `begin; set local role anon; select public.rate_limit_hit('x', 60, 1); commit;`);
  fails('elev anropar rate_limit_hit', `begin; set local role authenticated; select public.rate_limit_hit('x', 60, 1); commit;`);
  fails('anon läser rate_limits', `begin; set local role anon; select count(*) from public.rate_limits; commit;`);
  fails('anon anropar refund_premium', `begin; set local role anon; select public.refund_premium('pi_x'); commit;`);
  fails('elev anropar grant_premium (ny signatur)', `begin; set local role authenticated; select public.grant_premium('${B}', 'cs_z', null, 1, 'sek', 3, 'pi_z'); commit;`);
  const F = '66666666-6666-6666-6666-666666666666';
  psql(`insert into auth.users (id, email) values ('${F}', 'f@exempel.se')`);
  const kalla = () => psql(`select coalesce(premium_source, '-') from public.profiles where id = '${F}'`);
  const slut = () => psql(`select extract(epoch from premium_expires_at)::bigint from public.profiles where id = '${F}'`);
  asServer(`insert into public.student_codes (code, valid_months) values ('KORT-1', 1), ('LANG-6', 6)`);
  JSON.parse(asServer(`select public.redeem_student_code('${F}', 'kort-1')`));
  ok('elevkod: källa code', kalla() === 'code');
  const gp2 = (sess, pi) => JSON.parse(asServer(`select public.grant_premium('${F}', '${sess}', null, 14900, 'sek', 3, ${pi ? "'" + pi + "'" : 'null'})`));
  const fore = +slut();
  ok('köp: ok', gp2('cs_f1', 'pi_f1').ok === true);
  ok('köp: källa stripe', kalla() === 'stripe');
  const efterKop = +slut();
  ok('köp: +3 månader på slutdatumet', efterKop - fore > 88 * 86400 && efterKop - fore < 93 * 86400, [fore, efterKop]);
  JSON.parse(asServer(`select public.redeem_student_code('${F}', 'LANG-6')`));
  ok('längre elevkod: källa code', kalla() === 'code');
  const efterKod = +slut();
  let rr = JSON.parse(asServer(`select public.refund_premium('pi_f1')`));
  ok('återbetalning: ok och 3 månader avdragna', rr.ok === true && rr.dubblett === false && efterKod - +slut() > 88 * 86400 && efterKod - +slut() < 93 * 86400, [rr, efterKod, slut()]);
  ok('återbetalning: kvitto markerat', psql(`select refunded_at is not null from public.payments where payment_intent = 'pi_f1'`) === 't');
  const efterRefund = slut();
  rr = JSON.parse(asServer(`select public.refund_premium('pi_f1')`));
  ok('återbetalning igen: dubblett, inget mer avdraget', rr.dubblett === true && slut() === efterRefund, rr);
  ok('okänd återbetalning', JSON.parse(asServer(`select public.refund_premium('pi_finns_inte')`)).fel === 'okand-betalning');
  const G = '77777777-7777-7777-7777-777777777777';
  psql(`insert into auth.users (id, email) values ('${G}', 'g@exempel.se')`);
  JSON.parse(asServer(`select public.grant_premium('${G}', 'cs_g1', null, 14900, 'sek', 3, 'pi_g1')`));
  JSON.parse(asServer(`select public.refund_premium('pi_g1')`));
  ok('enda passet återbetalt: inget aktivt pass', psql(`select has_premium from public.profiles where id = '${G}'`) === 'f');
  fails('samma payment_intent två gånger', `insert into public.payments (stripe_session_id, user_id, amount, currency, months, payment_intent) values ('cs_dup', '${G}', 1, 'sek', 3, 'pi_g1')`);
  // lektionsbokning kan bli återbetald
  const bR = ny(null);
  asServer(`update public.lesson_bookings set payment_status = 'paid', stripe_payment_intent = 'pi_l1' where id = '${bR}'`);
  ok('bokning: paid -> refunded', asServer(`with u as (update public.lesson_bookings set payment_status = 'refunded', refunded_at = now() where stripe_payment_intent = 'pi_l1' and payment_status = 'paid' returning 1) select count(*) from u`) === '1');
  fails('elev ändrar refunded', `begin; set local role authenticated; update public.lesson_bookings set payment_status = 'paid'; commit;`);

  // kontot raderas -> allt försvinner
  psql(`delete from auth.users where id = '${A}'`);
  ok('kaskad', psql(`select count(*) from public.user_progress where user_id = '${A}'`) === '0');
} finally {
  psql(`drop database ${DB}`, 'postgres');
}
if (errors) { console.log(errors + ' fel.'); process.exit(1); }
console.log('Databastestet: allt OK (schema, RLS, record_progress, redeem_student_code, grant_premium, lesson_bookings, kodförsök, hastighetsgräns, passets källa, återbetalning).');
