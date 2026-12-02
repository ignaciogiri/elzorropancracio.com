import { Line, Shape } from './ink'
import { PALETTE as P } from './palette'

/**
 * Body shared by the girl and the boy (after the 2011 drawings): a long white
 * lab coat over a blue sweater, dark red trousers, big hands. One arm waves.
 * Drawn in a 400 × 800 box, feet at the bottom, head space above y = 290.
 */
export function KidBody() {
  return (
    <g>
      {/* Legs */}
      <Shape d="M 163 600 C 160 650, 156 700, 154 748 L 188 750 C 190 700, 194 650, 198 600 Z" fill={P.trousers} shade="M 180 600 L 198 600 C 194 650, 190 700, 188 750 L 176 750 C 178 700, 182 650, 180 600 Z" shadeFill={P.trousersShade} />
      <Shape d="M 214 600 C 218 650, 224 700, 228 748 L 262 744 C 256 700, 250 650, 248 600 Z" fill={P.trousers} shade="M 232 600 L 248 600 C 250 650, 256 700, 262 744 L 248 746 C 244 700, 238 650, 232 600 Z" shadeFill={P.trousersShade} />
      {/* Shoes */}
      <Shape d="M 152 742 C 132 746, 118 768, 132 782 C 150 790, 186 788, 194 780 C 198 768, 194 750, 188 744 Z" fill={P.shoe} shade="M 120 772 C 140 786, 180 788, 196 778 L 196 792 L 120 792 Z" shadeFill={P.shoeShade} />
      <Shape d="M 228 742 C 224 756, 224 776, 232 784 C 250 790, 288 788, 296 776 C 300 760, 282 744, 262 740 Z" fill={P.shoe} shade="M 226 772 C 246 786, 286 786, 300 770 L 300 792 L 226 792 Z" shadeFill={P.shoeShade} />

      {/* Back arm, hanging, with a big relaxed hand */}
      <Shape d="M 150 318 C 128 340, 112 420, 108 488 L 140 494 C 144 430, 156 372, 172 336 Z" fill={P.coat} shade="M 108 488 C 112 430, 124 360, 146 322 L 156 330 C 138 372, 128 430, 126 492 Z" shadeFill={P.coatShade} />
      <Shape d="M 104 486 C 92 498, 92 526, 108 536 C 124 544, 146 534, 146 516 C 148 500, 140 486, 126 484 Z" fill={P.skin} shade="M 92 512 C 98 532, 120 542, 140 530 L 146 548 L 88 548 Z" shadeFill={P.skinShade} />
      <Line d="M 112 520 C 118 526, 126 528, 134 524" w={3} />

      {/* Coat: long A-line, collar open on the sweater */}
      <Shape
        d="M 150 300 C 176 286, 236 286, 260 300 L 270 336 C 282 420, 294 520, 304 624 C 252 646, 150 646, 106 624 C 116 520, 128 420, 140 336 Z"
        fill={P.coat}
        shade="M 234 298 L 262 300 L 270 336 C 282 420, 294 520, 304 624 C 290 632, 272 636, 256 638 C 256 520, 250 400, 234 298 Z"
        shadeFill={P.coatShade}
        w={9}
      />
      <Shape d="M 180 294 L 205 352 L 230 294 C 222 290, 188 290, 180 294 Z" fill={P.sweater} shade="M 205 352 L 230 294 L 222 292 L 205 330 Z" shadeFill={P.sweaterShade} w={5} />
      <Line d="M 176 296 L 200 364 L 206 640" w={4} />
      <Line d="M 234 296 L 212 364" w={4} />
      <Line d="M 140 520 L 176 518 M 240 516 L 276 514" w={3.5} />
      <circle cx="220" cy="410" r="5" fill="#2b1710" />
      <circle cx="221" cy="470" r="5" fill="#2b1710" />
      <circle cx="222" cy="530" r="5" fill="#2b1710" />
      <Line d="M 160 380 C 166 420, 168 470, 166 500" w={2.5} color="#b9a988" />

      {/* Front arm, raised in a wave */}
      <g transform="translate(-26 8)">
      <Shape d="M 252 306 C 288 300, 318 268, 334 222 L 362 236 C 346 290, 306 336, 262 348 Z" fill={P.coat} shade="M 262 348 C 306 336, 346 290, 362 236 L 352 232 C 334 280, 300 318, 258 328 Z" shadeFill={P.coatShade} />
      <Shape d="M 336 228 C 322 206, 326 176, 346 168 L 350 140 C 352 132, 362 132, 364 142 L 364 166 L 372 136 C 376 128, 386 130, 384 140 L 378 170 L 390 150 C 394 142, 404 146, 400 156 L 388 186 C 392 182, 400 186, 396 196 C 388 220, 370 236, 352 238 C 344 238, 340 234, 336 228 Z" fill={P.skin} shade="M 352 238 C 370 236, 388 220, 396 196 L 404 210 L 356 248 Z" shadeFill={P.skinShade} w={6} />
      </g>
    </g>
  )
}

/** Long neck plus the head's base shape, shared by both kids. */
export const KID_HEAD =
  'M 205 74 C 270 74, 292 130, 290 186 C 288 244, 252 284, 206 286 C 160 284, 124 244, 122 186 C 120 128, 142 74, 205 74 Z'
export const KID_HEAD_SHADE = 'M 252 92 C 290 130, 296 232, 236 282 L 300 282 L 300 80 Z'
export const KID_NECK = 'M 188 262 C 188 282, 186 298, 184 306 C 196 314, 216 314, 228 306 C 226 296, 224 282, 224 262 Z'
