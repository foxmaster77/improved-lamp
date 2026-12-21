function fallbackEngine(){

  var bufferView;
  var base64ReverseLookup = new Uint8Array(123/*'z'+1*/);
  for (var i = 25; i >= 0; --i) {
    base64ReverseLookup[48+i] = 52+i; // '0-9'
    base64ReverseLookup[65+i] = i; // 'A-Z'
    base64ReverseLookup[97+i] = 26+i; // 'a-z'
  }
  base64ReverseLookup[43] = 62; // '+'
  base64ReverseLookup[47] = 63; // '/'
  /** @noinline Inlining this function would mean expanding the base64 string 4x times in the source code, which Closure seems to be happy to do. */
  function base64DecodeToExistingUint8Array(uint8Array, offset, b64) {
    var b1, b2, i = 0, j = offset, bLength = b64.length, end = offset + (bLength*3>>2) - (b64[bLength-2] == '=') - (b64[bLength-1] == '=');
    for (; i < bLength; i += 4) {
      b1 = base64ReverseLookup[b64.charCodeAt(i+1)];
      b2 = base64ReverseLookup[b64.charCodeAt(i+2)];
      uint8Array[j++] = base64ReverseLookup[b64.charCodeAt(i)] << 2 | b1 >> 4;
      if (j < end) uint8Array[j++] = b1 << 4 | b2 >> 2;
      if (j < end) uint8Array[j++] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i+3)];
    }
    return uint8Array;
  }
function initActiveSegments(imports) {
  base64DecodeToExistingUint8Array(bufferView, 1048576, "j8J1Ph+F6z4fhes+H4XrPh+F6z72KNw+H4XrPh+F6z4fhes+j8J1Pg==");
  base64DecodeToExistingUint8Array(bufferView, 1048624, "DKr/ABsZFwAqJiIACQYFACYZCQC6sKoAQyD/ACMRkADp8vIAMxL/AAiv8gCFNAoAdnFoACGs/w==");
}

  function wasm2js_memory_fill(dest, value, size) {
    dest = dest >>> 0;
    size = size >>> 0;
    if (dest + size > bufferView.length) throw "trap: invalid memory.fill";
    bufferView.fill(value, dest, dest + size);
  }

function asmFunc(imports) {
 var buffer = new ArrayBuffer(12320768);
 var HEAP8 = new Int8Array(buffer);
 var HEAP16 = new Int16Array(buffer);
 var HEAP32 = new Int32Array(buffer);
 var HEAPU8 = new Uint8Array(buffer);
 var HEAPU16 = new Uint16Array(buffer);
 var HEAPU32 = new Uint32Array(buffer);
 var HEAPF32 = new Float32Array(buffer);
 var HEAPF64 = new Float64Array(buffer);
 var Math_imul = Math.imul;
 var Math_fround = Math.fround;
 var Math_abs = Math.abs;
 var Math_clz32 = Math.clz32;
 var Math_min = Math.min;
 var Math_max = Math.max;
 var Math_floor = Math.floor;
 var Math_ceil = Math.ceil;
 var Math_trunc = Math.trunc;
 var Math_sqrt = Math.sqrt;
 function $0() {
  return 1048688;
 }

 function $1() {
  return 4735088;
 }

 function $2($0_1) {
  $0_1 = $0_1 | 0;
  return Math_imul($0_1, 75e4) + 4866160 | 0;
 }

 function $3($0_1, $1_1, $2_1, $3_1, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = Math_fround($3_1);
  $4 = Math_fround($4);
  $5 = Math_fround($5);
  $6 = Math_fround($6);
  $7 = Math_fround($7);
  $8 = Math_fround($8);
  $9 = Math_fround($9);
  $10 = Math_fround($10);
  $11 = Math_fround($11);
  $12 = Math_fround($12);
  $13 = Math_fround($13);
  $14 = Math_fround($14);
  $15 = $15 | 0;
  $16 = Math_fround($16);
  $17 = Math_fround($17);
  $18 = Math_fround($18);
  $19 = Math_fround($19);
  $20 = Math_fround($20);
  $21 = Math_fround($21);
  $22 = Math_fround($22);
  var $23 = Math_fround(0), $24 = Math_fround(0), $25 = 0, $26 = Math_fround(0), $27 = 0, $28 = Math_fround(0), $29 = Math_fround(0), $30 = Math_fround(0), $31 = Math_fround(0), $32 = 0, $33 = Math_fround(0), $34 = 0, $35 = 0, $36 = Math_fround(0), $37 = Math_fround(0), $38 = 0, $39 = 0, $40 = 0, $41 = Math_fround(0), $42 = 0, $43 = Math_fround(0), $44 = Math_fround(0), $45 = Math_fround(0), $46 = Math_fround(0), $47 = Math_fround(0), $48 = Math_fround(0), $49 = Math_fround(0), $50 = Math_fround(0), $51 = Math_fround(0), $52 = Math_fround(0), $53 = Math_fround(0), $54 = Math_fround(0), $55 = Math_fround(0), $56 = Math_fround(0), $57 = 0, $58 = 0;
  $25 = Math_imul($1_1, $2_1) << 2;
  wasm2js_memory_fill(1048688, 0, $25);
  wasm2js_memory_fill(7866160, 0, $25);
  $25 = Math_imul($0_1, 75e4);
  $27 = $25 + 4866160 | 0;
  $32 = HEAP32[$27 >> 2];
  block : {
   if (($32 | 0) > 32e3) {
    break block
   }
   $40 = Math_imul($32, 12);
   $42 = HEAP32[$25 + 4866164 >> 2];
   if (($40 + ($42 << 1) | 0) > 749990) {
    break block
   }
   HEAP32[262156] = $15;
   $25 = ($0_1 | 0) == 1;
   HEAP32[262165] = $25 ? 15262681 : 13504796;
   $15 = $27 + 8 | 0;
   if (($32 | 0) > 0) {
    $45 = $0_1 ? Math_fround(-1.3300000429153442) : Math_fround(-1.3600000143051147);
    $46 = $0_1 ? Math_fround(1.3200000524520874) : Math_fround(1.340000033378601);
    $41 = $25 ? Math_fround(.41200000047683716) : ($0_1 | 0) == 2 ? Math_fround(.35499998927116394) : Math_fround(.36399999260902405);
    $43 = $0_1 ? Math_fround(.8799999952316284) : Math_fround(.9359999895095825);
    $47 = Math_fround(-$43);
    $48 = $25 ? Math_fround(.8899999856948853) : Math_fround(.7649999856948853);
    $49 = Math_fround($19 * Math_fround(9.0));
    $50 = Math_fround($21 * Math_fround(.1459999978542328));
    $51 = Math_fround(Math_fround($19 * Math_fround(100.0)) + Math_fround(65.0));
    $52 = Math_fround(Math_fround($19 * Math_fround(85.0)) + Math_fround(34.0));
    $53 = Math_fround(Math_fround($19 * Math_fround(110.0)) + Math_fround(34.0));
    $54 = Math_fround(Math_fround($17 * Math_fround(40.0)) + Math_fround(128.0));
    $55 = Math_fround(Math_fround($2_1 | 0) * Math_fround(.5));
    $56 = Math_fround(Math_fround($1_1 | 0) * Math_fround(.5));
    $25 = 11552560;
    $0_1 = $15;
    while (1) {
     $24 = Math_fround(Math_fround(HEAP16[$0_1 >> 1]) * Math_fround(1.250000059371814e-04));
     $29 = Math_fround(Math_fround(HEAP8[$0_1 + 8 | 0]) * Math_fround(.007874015718698502));
     $23 = Math_fround(Math_fround(HEAP8[$0_1 + 7 | 0]) * Math_fround(.007874015718698502));
     $19 = Math_fround(Math_fround(HEAP8[$0_1 + 6 | 0]) * Math_fround(.007874015718698502));
     $26 = Math_fround(HEAP16[$0_1 + 4 >> 1]);
     $30 = Math_fround($26 * Math_fround(1.250000059371814e-04));
     $28 = Math_fround(Math_fround(HEAP16[$0_1 + 2 >> 1]) * Math_fround(1.250000059371814e-04));
     $27 = HEAPU8[$0_1 + 10 | 0];
     block5 : {
      if ($27) {
       $26 = Math_fround(Math_fround($29 * $9) + Math_fround($23 * $10));
       $31 = Math_fround($29 * $10);
       $33 = Math_fround($23 * $9);
       $23 = $30;
       $30 = $27 >>> 0 > 2 ? $46 : $45;
       $36 = Math_fround($23 - $30);
       $23 = Math_fround($28 - $41);
       $28 = Math_fround(Math_fround($36 * $9) + Math_fround($23 * $10));
       $37 = Math_fround($23 * $9);
       $44 = $27 & 1 ? $47 : $43;
       $23 = Math_fround($24 - $44);
       block4 : {
        if ($27 >>> 0 < 3) {
         $24 = $28;
         $29 = $26;
         break block4;
        }
        $29 = Math_fround(Math_fround($26 * $11) - Math_fround($19 * $12));
        $19 = Math_fround(Math_fround($26 * $12) + Math_fround($19 * $11));
        $24 = Math_fround(Math_fround($28 * $11) - Math_fround($23 * $12));
        $23 = Math_fround(Math_fround($28 * $12) + Math_fround($23 * $11));
       }
       $26 = Math_fround($33 - $31);
       $30 = Math_fround($24 + $30);
       $31 = Math_fround($23 + $44);
       $28 = Math_fround(Math_fround($37 + $41) - Math_fround($36 * $10));
       break block5;
      }
      block6 : {
       if ($22 <= Math_fround(0.0)) {
        break block6
       }
       $31 = Math_fround($24 * $21);
       if ($31 <= Math_fround(.5199999809265137)) {
        break block6
       }
       if ($28 >= Math_fround(1.0299999713897705)) {
        break block6
       }
       $33 = Math_fround(Math_fround($26 * Math_fround(7.125000138330506e-06)) + Math_fround(.05700000002980232));
       $26 = Math_fround(Math_fround(Math_min(Math_fround(Math_fround($31 * Math_fround(2.200000047683716)) + Math_fround(-1.1439999341964722)), Math_fround(1.0))) * $22);
       $28 = Math_fround(Math_fround($33 * $26) + $28);
       $24 = Math_fround($24 - Math_fround($50 * $26));
      }
      $26 = Math_fround(Math_fround($23 * $13) + Math_fround($19 * $14));
      $19 = Math_fround(Math_fround($19 * $13) - Math_fround($23 * $14));
      $23 = Math_fround($28 + Math_fround(-.46000000834465027));
      $31 = Math_fround(Math_fround($24 * $13) - Math_fround($23 * $14));
      $28 = Math_fround(Math_fround(Math_fround(Math_fround(.46000000834465027) - Math_fround($30 * $20)) + Math_fround($24 * $14)) + Math_fround($23 * $13));
     }
     $27 = HEAPU8[$0_1 + 9 | 0];
     $23 = Math_fround(Math_fround($30 * $7) - Math_fround($31 * $8));
     $24 = Math_fround($28 - $48);
     $33 = Math_fround(Math_fround(Math_fround($23 * $5) - Math_fround($24 * $6)) + $4);
     $36 = Math_fround(Math_fround(1.0) / Math_fround(Math_max($33, Math_fround(.11999999731779099))));
     HEAPF32[$25 + 8 >> 2] = $36;
     $37 = Math_fround($36 * $3_1);
     $23 = Math_fround(Math_fround($23 * $6) + Math_fround($24 * $5));
     HEAPF32[$25 + 4 >> 2] = $55 - Math_fround($37 * $23);
     $24 = Math_fround(Math_fround($30 * $8) + Math_fround($31 * $7));
     HEAPF32[$25 >> 2] = Math_fround($37 * $24) + $56;
     $37 = Math_fround($36 * $24);
     $31 = Math_fround(Math_fround($29 * $7) - Math_fround($19 * $8));
     $30 = Math_fround(Math_fround($31 * $5) - Math_fround($26 * $6));
     $29 = Math_fround(Math_fround($29 * $8) + Math_fround($19 * $7));
     $19 = Math_fround(Math_fround($31 * $6) + Math_fround($26 * $5));
     $24 = Math_fround(Math_max(Math_fround(Math_fround(-Math_fround(Math_fround(Math_fround($30 * $33) + Math_fround($29 * $24)) + Math_fround($19 * $23))) / Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround($23 * $23) + Math_fround($24 * $24)) + Math_fround($33 * $33))))), Math_fround(0.0)));
     $26 = Math_fround($24 + $24);
     $31 = Math_fround($37 + Math_fround($26 * $29));
     $33 = Math_fround(Math_fround($26 * $30) + Math_fround(1.0));
     $37 = Math_fround(Math_fround($54 + Math_fround($31 * Math_fround(92.0))) + Math_fround($33 * Math_fround(47.0)));
     block8 : {
      if (Math_fround(Math_abs($37)) < Math_fround(2147483648.0)) {
       $34 = ~~$37;
       break block8;
      }
      $34 = -2147483648;
     }
     $34 = ($34 & 255) << 2;
     $23 = Math_fround(Math_fround($26 * $19) + Math_fround($36 * $23));
     $26 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround($23 * Math_fround(-95.0)) + Math_fround(65.0)), Math_fround(127.0))), Math_fround(0.0)));
     block10 : {
      if (Math_fround(Math_abs($26)) < Math_fround(2147483648.0)) {
       $35 = ~~$26;
       break block10;
      }
      $35 = -2147483648;
     }
     $38 = HEAP32[($34 | $35 << 10) + 4735088 >> 2];
     $26 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround($19 * Math_fround(.800000011920929)) + Math_fround($29 * $17)) + Math_fround($30 * $18)), Math_fround(0.0)));
     $39 = $25 + 20 | 0;
     $23 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround($23 * Math_fround(.800000011920929)) + Math_fround($31 * $17)) + Math_fround($33 * $18)), Math_fround(1.0))), Math_fround(0.0)));
     $23 = Math_fround($23 * $23);
     $23 = Math_fround($23 * $23);
     $23 = Math_fround($23 * $23);
     $23 = Math_fround($23 * $23);
     $30 = Math_fround(Math_fround($23 * $23) * Math_fround(750.0));
     $24 = Math_fround(Math_fround(1.0) - $24);
     $24 = Math_fround($24 * $24);
     $29 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround($28 * Math_fround(1.5499999523162842)) + Math_fround(.3199999928474426)), Math_fround(1.0))), Math_fround(.3499999940395355)));
     $28 = Math_fround(Math_fround(Math_fround(Math_fround($24 * $24) * Math_fround(2.5999999046325684)) + Math_fround(.6800000071525574)) * $29);
     block12 : {
      block11 : {
       if ($27 >>> 0 >= 10) {
        break block11
       }
       if (!(561 >>> $27 & 1)) {
        break block11
       }
       $23 = HEAPF32[($27 << 2) - -1048576 >> 2];
       break block12;
      }
      $23 = ($27 | 0) == 2 ? Math_fround(.1599999964237213) : Math_fround(.024000000208616257);
     }
     $23 = Math_fround($28 * $23);
     $24 = Math_fround($30 * $23);
     $19 = Math_fround(Math_fround($29 * $16) * Math_fround(Math_fround(Math_fround(Math_fround(Math_max($19, Math_fround(0.0))) * Math_fround(.30000001192092896)) + Math_fround(.5299999713897705)) + Math_fround($26 * Math_fround(.47999998927116394))));
     $34 = HEAP32[($27 << 2) + 1048624 >> 2];
     $35 = ($27 | 0) == 6;
     HEAPF32[$39 >> 2] = $35 ? $52 : Math_fround(Math_fround($24 + Math_fround($23 * Math_fround(($38 >>> 16 & 255) >>> 0))) + Math_fround($19 * Math_fround(($34 & 255) >>> 0)));
     $29 = Math_fround(Math_fround($24 + Math_fround($23 * Math_fround(($38 >>> 8 & 255) >>> 0))) + Math_fround($19 * Math_fround(($34 >>> 8 & 255) >>> 0)));
     $27 = ($27 | 0) == 7;
     HEAPF32[$25 + 16 >> 2] = $27 ? Math_fround($29 + $49) : $35 ? $53 : $29;
     $19 = Math_fround(Math_fround($24 + Math_fround($23 * Math_fround(($38 & 255) >>> 0))) + Math_fround($19 * Math_fround(($34 >>> 16 & 255) >>> 0)));
     HEAPF32[$25 + 12 >> 2] = $27 ? Math_fround($51 + $19) : $35 ? Math_fround(255.0) : $19;
     $0_1 = $0_1 + 12 | 0;
     $25 = $25 + 24 | 0;
     $32 = $32 - 1 | 0;
     if ($32) {
      continue
     }
     break;
    };
   }
   if (($42 | 0) <= 0) {
    break block
   }
   $57 = $15 + $40 | 0;
   $11 = Math_fround($2_1 - 1 | 0);
   $12 = Math_fround($1_1 - 1 | 0);
   $34 = 0;
   while (1) {
    $0_1 = ($34 << 1) + $57 | 0;
    $15 = Math_imul(HEAPU16[$0_1 + 4 >> 1], 24);
    $4 = HEAPF32[$15 + 11552564 >> 2];
    $25 = Math_imul(HEAPU16[$0_1 >> 1], 24);
    $3_1 = HEAPF32[$25 + 11552564 >> 2];
    $9 = Math_fround($4 - $3_1);
    $27 = Math_imul(HEAPU16[$0_1 + 2 >> 1], 24);
    $6 = HEAPF32[$27 + 11552560 >> 2];
    $5 = HEAPF32[$25 + 11552560 >> 2];
    $10 = Math_fround($6 - $5);
    $7 = HEAPF32[$27 + 11552564 >> 2];
    $13 = Math_fround($7 - $3_1);
    $8 = HEAPF32[$15 + 11552560 >> 2];
    $14 = Math_fround($8 - $5);
    $16 = Math_fround(Math_fround($9 * $10) - Math_fround($13 * $14));
    block13 : {
     if (Math_fround(Math_abs($16)) < Math_fround(.013000000268220901)) {
      break block13
     }
     $17 = Math_fround(Math_max(Math_fround(Math_min($5, Math_fround(Math_min($6, $8)))), Math_fround(0.0)));
     block15 : {
      if (Math_fround(Math_abs($17)) < Math_fround(2147483648.0)) {
       $32 = ~~$17;
       break block15;
      }
      $32 = -2147483648;
     }
     $6 = Math_fround(Math_min($12, Math_fround(Math_max($5, Math_fround(Math_max($6, $8))))));
     block17 : {
      if (Math_fround(Math_abs($6)) < Math_fround(2147483648.0)) {
       $2_1 = ~~$6;
       break block17;
      }
      $2_1 = -2147483648;
     }
     $6 = Math_fround(Math_min($11, Math_fround(Math_max($3_1, Math_fround(Math_max($4, $7))))));
     block19 : {
      if (Math_fround(Math_abs($6)) < Math_fround(2147483648.0)) {
       $35 = ~~$6;
       break block19;
      }
      $35 = -2147483648;
     }
     $38 = ($2_1 | 0) < ($32 | 0);
     $4 = Math_fround(Math_max(Math_fround(Math_min($3_1, Math_fround(Math_min($4, $7)))), Math_fround(0.0)));
     block21 : {
      if (Math_fround(Math_abs($4)) < Math_fround(2147483648.0)) {
       $0_1 = ~~$4;
       break block21;
      }
      $0_1 = -2147483648;
     }
     if ($38) {
      break block13
     }
     if (($0_1 | 0) > ($35 | 0)) {
      break block13
     }
     $17 = HEAPF32[$25 + 11552580 >> 2];
     $18 = HEAPF32[$25 + 11552576 >> 2];
     $20 = HEAPF32[$25 + 11552572 >> 2];
     $21 = HEAPF32[$25 + 11552568 >> 2];
     $22 = HEAPF32[$27 + 11552580 >> 2];
     $24 = HEAPF32[$27 + 11552576 >> 2];
     $29 = HEAPF32[$27 + 11552572 >> 2];
     $30 = HEAPF32[$27 + 11552568 >> 2];
     $31 = HEAPF32[$15 + 11552580 >> 2];
     $33 = HEAPF32[$15 + 11552576 >> 2];
     $36 = HEAPF32[$15 + 11552572 >> 2];
     $41 = HEAPF32[$15 + 11552568 >> 2];
     $6 = Math_fround(Math_fround(Math_fround($0_1 | 0) - $3_1) + Math_fround(.5));
     $3_1 = Math_fround(Math_fround(1.0) / $16);
     $16 = Math_fround($3_1 * $10);
     $4 = Math_fround($3_1 * Math_fround(-$13));
     $7 = Math_fround(Math_fround(Math_fround($32 | 0) - $5) + Math_fround(.5));
     $26 = Math_fround(Math_fround($6 * $16) + Math_fround($4 * $7));
     $5 = Math_fround($3_1 * $9);
     $13 = Math_fround($3_1 * $14);
     $28 = Math_fround(Math_fround($5 * $7) - Math_fround($6 * $13));
     $7 = Math_fround($5 + $4);
     $8 = Math_fround(Math_fround(1.0) / $7);
     $40 = Math_imul($0_1, $1_1);
     $9 = Math_fround(Math_fround(1.0) / $4);
     $10 = Math_fround(Math_fround(1.0) / $5);
     $15 = $2_1 - $32 | 0;
     $3_1 = Math_fround($15 | 0);
     $38 = ($15 | 0) < 12;
     while (1) {
      $27 = $0_1;
      $15 = $32;
      $25 = $2_1;
      block26 : {
       if (!$38) {
        block24 : {
         if (!($5 <= Math_fround(0.0))) {
          $19 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround(-3.000000142492354e-04) - $28) * $10), Math_fround(0.0)));
          $23 = $3_1;
          break block24;
         }
         if (!($5 >= Math_fround(0.0))) {
          $23 = Math_fround(Math_min($3_1, Math_fround(Math_fround(Math_fround(-3.000000142492354e-04) - $28) * $10)));
          $19 = Math_fround(0.0);
          break block24;
         }
         $19 = Math_fround(0.0);
         $23 = $3_1;
         if ($28 < Math_fround(-3.000000142492354e-04)) {
          break block26
         }
        }
        block28 : {
         if (!($4 <= Math_fround(0.0))) {
          $19 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround(-3.000000142492354e-04) - $26) * $9), $19));
          break block28;
         }
         if (!($4 >= Math_fround(0.0))) {
          $23 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(-3.000000142492354e-04) - $26) * $9), $23));
          break block28;
         }
         if ($26 < Math_fround(-3.000000142492354e-04)) {
          break block26
         }
        }
        $6 = Math_fround($28 + $26);
        block31 : {
         if (!($7 >= Math_fround(0.0))) {
          $19 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround(1.0003000497817993) - $6) * $8), $19));
          break block31;
         }
         if (!($7 <= Math_fround(0.0))) {
          $23 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(1.0003000497817993) - $6) * $8), $23));
          break block31;
         }
         if (Math_fround(Math_fround(1.0) - $6) < Math_fround(-3.000000142492354e-04)) {
          break block26
         }
        }
        if ($19 > $23) {
         break block26
        }
        if (Math_fround(Math_abs($23)) < Math_fround(2147483648.0)) {
         $0_1 = ~~$23
        } else {
         $0_1 = -2147483648
        }
        $25 = $0_1 + $32 | 0;
        $6 = Math_fround(Math_ceil($19));
        block36 : {
         if (Math_fround(Math_abs($6)) < Math_fround(2147483648.0)) {
          $0_1 = ~~$6;
          break block36;
         }
         $0_1 = -2147483648;
        }
        $15 = $0_1 + $32 | 0;
       }
       if (($15 | 0) > ($25 | 0)) {
        break block26
       }
       $0_1 = $15 + $40 << 2;
       $25 = ($25 - $15 | 0) + 1 | 0;
       $6 = Math_fround($15 - $32 | 0);
       $19 = Math_fround(Math_fround($5 * $6) + $28);
       $23 = Math_fround(Math_fround($4 * $6) + $26);
       while (1) {
        block37 : {
         if ($19 < Math_fround(-3.499999875202775e-04)) {
          break block37
         }
         if ($23 < Math_fround(-3.499999875202775e-04)) {
          break block37
         }
         $6 = Math_fround($19 + $23);
         if ($6 > Math_fround(1.000349998474121)) {
          break block37
         }
         $6 = Math_fround(Math_fround(1.0) - $6);
         $14 = Math_fround(Math_fround(Math_fround($19 * $30) + Math_fround($23 * $41)) + Math_fround($6 * $21));
         $15 = $0_1 + 7866160 | 0;
         if ($14 < HEAPF32[$15 >> 2]) {
          break block37
         }
         HEAPF32[$15 >> 2] = $14;
         $14 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround($19 * $24) + Math_fround($23 * $33)) + Math_fround($6 * $18)), Math_fround(255.0))), Math_fround(0.0)));
         block39 : {
          if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
           $15 = ~~$14;
           break block39;
          }
          $15 = -2147483648;
         }
         $15 = $15 << 8;
         $14 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround($19 * $29) + Math_fround($23 * $36)) + Math_fround($6 * $20)), Math_fround(255.0))), Math_fround(0.0)));
         block41 : {
          if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
           $39 = ~~$14;
           break block41;
          }
          $39 = -2147483648;
         }
         $15 = $39 | $15;
         $58 = $0_1 + 1048688 | 0;
         $6 = Math_fround(Math_max(Math_fround(Math_min(Math_fround(Math_fround(Math_fround($19 * $22) + Math_fround($23 * $31)) + Math_fround($6 * $17)), Math_fround(255.0))), Math_fround(0.0)));
         block43 : {
          if (Math_fround(Math_abs($6)) < Math_fround(2147483648.0)) {
           $39 = ~~$6;
           break block43;
          }
          $39 = -2147483648;
         }
         HEAP32[$58 >> 2] = $15 | $39 << 16 | -16777216;
        }
        $0_1 = $0_1 + 4 | 0;
        $23 = Math_fround($23 + $4);
        $19 = Math_fround($19 + $5);
        $25 = $25 - 1 | 0;
        if ($25) {
         continue
        }
        break;
       };
      }
      $40 = $1_1 + $40 | 0;
      $26 = Math_fround($26 + $16);
      $28 = Math_fround($28 - $13);
      $0_1 = $27 + 1 | 0;
      if (($27 | 0) != ($35 | 0)) {
       continue
      }
      break;
     };
    }
    $34 = $34 + 3 | 0;
    if (($34 | 0) < ($42 | 0)) {
     continue
    }
    break;
   };
  }
 }

 bufferView = HEAPU8;
 initActiveSegments(imports);
 function __wasm_memory_size() {
  return buffer.byteLength / 65536 | 0;
 }

 function __wasm_memory_grow(pagesToAdd) {
  pagesToAdd = pagesToAdd | 0;
  var oldPages = __wasm_memory_size() | 0;
  var newPages = oldPages + pagesToAdd | 0;
  if ((oldPages < newPages) && (newPages < 65536)) {
   var newBuffer = new ArrayBuffer(Math_imul(newPages, 65536));
   var newHEAP8 = new Int8Array(newBuffer);
   newHEAP8.set(HEAP8);
   HEAP8 = new Int8Array(newBuffer);
   HEAP16 = new Int16Array(newBuffer);
   HEAP32 = new Int32Array(newBuffer);
   HEAPU8 = new Uint8Array(newBuffer);
   HEAPU16 = new Uint16Array(newBuffer);
   HEAPU32 = new Uint32Array(newBuffer);
   HEAPF32 = new Float32Array(newBuffer);
   HEAPF64 = new Float64Array(newBuffer);
   buffer = newBuffer;
   bufferView = HEAPU8;
  }
  return oldPages;
 }

 return {
  "memory": Object.create(Object.prototype, {
   "grow": {
    "value": __wasm_memory_grow
   },
   "buffer": {
    "get": function () {
     return buffer;
    }

   }
  }),
  "buffer": $0,
  "panorama": $1,
  "mesh": $2,
  "draw": $3
 };
}

return asmFunc({})
}
