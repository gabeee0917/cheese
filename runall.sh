cd "$(dirname "$0")"
node harm/research/prepare-native-tests.cjs || echo "ERRORS: native microphone fixture setup failed"
node --test hz26.js hz27.js hz29.js hz30.js hz31.js hz32.js hz33.js hz34.js hz35.js hz36.js hz37.js hz39.js hz41.js hz47.js hz49.js hz51.js hz53.js hz55.js || echo "ERRORS: harmonizer unit tests failed"
node hz28.js || echo "ERRORS: hz28 failed"
node hz38.js || echo "ERRORS: hz38 failed"
node hz40.js || echo "ERRORS: hz40 failed"
node hz42.js || echo "ERRORS: hz42 failed"
node hz43.js || echo "ERRORS: hz43 failed"
node hz44.js || echo "ERRORS: hz44 failed"
node hz45.js || echo "ERRORS: hz45 failed"
node hz46.js || echo "ERRORS: hz46 failed"
node hz48.js || echo "ERRORS: hz48 failed"
node hz50.js || echo "ERRORS: hz50 failed"
node hz52.js || echo "ERRORS: hz52 failed"
node hz54.js || echo "ERRORS: hz54 failed"
for t in ds1 nk1 wr1 ch1 bk1 bz1 sc1 hn1 rk1 tk1 md1 pt1 dz1 pf1 sg1 qm1 fr1 ds2 fc1 cn1 mn1 wo1 rv1 rs1 dv2 dv3 rz1 rf2 op1 sm1 pk1 pk2 sf3 sf2 pg4 pg3 sf1 ap1 ap2 gv1 lk1 mt1 sk1 ec1 er1 ek1 nr1 ev1 nt1 pw1 pg2 hz24 hz25 port1 fontui hz23 hz22 hz21 hz20 hz19 hz18 hz17 hz16 hz15 hz14 hz13 hz12 hz11 hz10 hz9 hz8 hz7 hz6 hz5 hz4 hz3 hz2 hz1 tour tv5 neon13 fontchk; do echo "== $t"; timeout 600 node $t.js 2>&1 | grep -Ev '^PASS' | grep -iE 'fail|error|err |PAGEERR|console|SYSTEM|fonts used|elements checked|over|true|false|DATA SAFETY' | head -14; done
(cd writing && node --test tests/*.test.cjs)
echo FIN
