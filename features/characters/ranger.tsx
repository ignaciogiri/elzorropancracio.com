import { Eye, MouthShape } from './face'
import { CharacterSvg, type CharacterArtProps, Line, Shape } from './ink'
import { PALETTE as P } from './palette'

/** The park ranger: tall, mustached, wide-brim hat, green uniform, gold badge. */
export function Ranger({ mouth = 'closed', eyes = 'open', viewBox, className, title }: CharacterArtProps) {
  return (
    <CharacterSvg viewBox={viewBox} className={className} title={title}>
      {/* Legs and boots */}
      <Shape d="M 158 556 C 154 620, 150 680, 150 730 L 190 734 C 192 680, 196 620, 202 562 Z" fill={P.rangerPants} shade="M 184 560 L 202 562 C 196 620, 192 680, 190 734 L 178 734 C 180 680, 184 620, 184 560 Z" shadeFill={P.rangerPantsShade} />
      <Shape d="M 212 562 C 218 620, 222 680, 226 730 L 266 726 C 262 680, 256 620, 252 556 Z" fill={P.rangerPants} shade="M 236 560 L 252 556 C 256 620, 262 680, 266 726 L 252 728 C 248 680, 242 620, 236 560 Z" shadeFill={P.rangerPantsShade} />
      <Shape d="M 148 716 C 128 722, 116 760, 130 780 C 152 790, 192 788, 198 776 C 202 756, 196 728, 192 718 Z" fill={P.shoe} shade="M 118 770 C 140 786, 186 788, 200 776 L 200 794 L 118 794 Z" shadeFill={P.shoeShade} />
      <Shape d="M 224 716 C 220 740, 222 770, 230 782 C 252 790, 292 786, 298 772 C 300 752, 284 724, 268 714 Z" fill={P.shoe} shade="M 226 770 C 250 786, 290 784, 302 768 L 302 794 L 226 794 Z" shadeFill={P.shoeShade} />

      {/* Back arm: thumb hooked in the belt */}
      <Shape d="M 148 322 C 124 344, 112 410, 118 470 L 148 472 C 146 420, 152 372, 170 340 Z" fill={P.ranger} shade="M 118 470 C 112 410, 124 344, 148 322 L 156 334 C 140 380, 134 430, 136 472 Z" shadeFill={P.rangerShade} />
      <Shape d="M 116 466 C 106 480, 110 504, 128 508 C 146 512, 156 498, 152 482 C 150 472, 140 464, 130 464 Z" fill={P.skin} shade="M 108 494 C 116 510, 140 514, 154 500 L 158 520 L 100 520 Z" shadeFill={P.skinShade} w={7} />

      {/* Torso: shirt, pockets, belt */}
      <Shape
        d="M 146 312 C 176 292, 240 292, 268 312 C 280 380, 282 470, 272 560 C 236 576, 180 576, 146 560 C 136 470, 136 380, 146 312 Z"
        fill={P.ranger}
        shade="M 238 300 C 262 304, 274 316, 276 360 C 282 440, 280 500, 272 560 C 262 566, 252 568, 244 570 C 252 480, 250 380, 238 300 Z"
        shadeFill={P.rangerShade}
        w={9}
      />
      <Shape d="M 142 520 C 180 532, 238 532, 276 520 L 276 548 C 238 560, 180 560, 142 548 Z" fill={P.hatBand} w={6} />
      <Shape d="M 196 522 L 222 522 L 222 552 L 196 552 Z" fill={P.badge} shade="M 210 522 L 222 522 L 222 552 L 210 552 Z" shadeFill={P.badgeShade} w={5} />
      <Line d="M 208 300 L 210 520" w={4} />
      <Shape d="M 164 376 L 198 376 L 198 412 C 188 418, 174 418, 164 412 Z" fill={P.ranger} shade="M 182 376 L 198 376 L 198 412 C 192 416, 186 417, 182 417 Z" shadeFill={P.rangerShade} w={5} />
      <Shape d="M 222 376 L 256 376 L 256 412 C 246 418, 232 418, 222 412 Z" fill={P.ranger} shade="M 240 376 L 256 376 L 256 412 C 250 416, 244 417, 240 417 Z" shadeFill={P.rangerShade} w={5} />
      {/* Gold star badge */}
      <Shape d="M 182 344 L 188 356 L 202 358 L 192 367 L 195 381 L 182 374 L 169 381 L 172 367 L 162 358 L 176 356 Z" fill={P.badge} shade="M 182 344 L 188 356 L 202 358 L 192 367 L 195 381 L 182 374 Z" shadeFill={P.badgeShade} w={4} />
      {/* Collar */}
      <Shape d="M 172 300 L 206 330 L 196 296 Z M 244 300 L 212 330 L 222 296 Z" fill={P.rangerShade} w={5} />

      {/* Front arm: hand up in greeting */}
      <g transform="translate(-28 6)">
        <Shape d="M 258 316 C 292 312, 322 282, 336 238 L 364 252 C 348 304, 310 346, 266 356 Z" fill={P.ranger} shade="M 266 356 C 310 346, 348 304, 364 252 L 354 248 C 336 296, 302 330, 262 338 Z" shadeFill={P.rangerShade} />
        <Shape d="M 338 244 C 324 222, 328 192, 348 184 L 352 156 C 354 148, 364 148, 366 158 L 366 182 L 374 152 C 378 144, 388 146, 386 156 L 380 186 L 392 166 C 396 158, 406 162, 402 172 L 390 202 C 394 198, 402 202, 398 212 C 390 236, 372 252, 354 254 C 346 254, 342 250, 338 244 Z" fill={P.skin} shade="M 354 254 C 372 252, 390 236, 398 212 L 406 226 L 358 264 Z" shadeFill={P.skinShade} w={6} />
      </g>

      {/* Neck, ear, head */}
      <Shape d="M 186 262 C 186 282, 184 296, 182 306 C 196 314, 220 314, 232 306 C 230 296, 228 282, 228 262 Z" fill={P.skin} shade="M 210 262 L 228 262 C 228 282, 230 296, 232 306 C 224 312, 216 314, 210 314 Z" shadeFill={P.skinShade} w={7} />
      <Shape d="M 270 196 C 290 188, 300 212, 290 230 C 284 240, 274 240, 270 234 Z" fill={P.skin} shade="M 280 196 C 298 204, 294 232, 276 238 L 270 234 Z" shadeFill={P.skinShade} w={6} />
      <Shape
        d="M 206 112 C 258 112, 280 156, 278 204 C 276 252, 248 284, 208 286 C 168 284, 138 252, 136 204 C 134 156, 156 112, 206 112 Z"
        fill={P.skin}
        shade="M 246 124 C 282 160, 284 240, 236 280 L 296 280 L 296 120 Z"
        shadeFill={P.skinShade}
        w={9}
      />
      <Line d="M 152 168 C 166 156, 188 156, 200 164" w={9} />
      <Line d="M 218 162 C 232 152, 254 156, 262 168" w={8} />
      <Eye cx={176} cy={196} rx={19} ry={22} skin={P.skin} state={eyes} look={[4, 4]} lid={0.4} />
      <Eye cx={236} cy={192} rx={17} ry={21} skin={P.skin} state={eyes} look={[3, 4]} lid={0.4} flip />
      {/* Big nose, bushy mustache over the mouth */}
      <Shape d="M 206 200 C 232 202, 242 232, 226 244 C 214 252, 196 248, 194 236 C 192 222, 196 208, 206 200 Z" fill={P.skin} shade="M 222 204 C 242 216, 240 244, 222 248 Z" shadeFill={P.skinShade} w={6} />
      <MouthShape cx={208} cy={262} width={40} state={mouth} />
      <Shape d="M 158 246 C 170 236, 196 236, 208 248 C 220 236, 248 236, 258 248 C 250 266, 226 262, 208 256 C 190 262, 166 266, 158 246 Z" fill={P.mustache} w={6} />

      {/* Hat: wide brim, pinched crown, band */}
      <Shape d="M 72 150 C 96 128, 312 122, 340 146 C 326 166, 90 172, 72 150 Z" fill={P.hat} shade="M 72 150 C 90 172, 326 166, 340 146 C 300 156, 120 160, 72 150 Z" shadeFill={P.hatShade} w={9} />
      <Shape d="M 142 146 C 140 106, 156 68, 206 66 C 256 68, 272 106, 270 146 C 236 156, 176 156, 142 146 Z" fill={P.hat} shade="M 236 70 C 262 84, 272 110, 270 146 C 258 150, 246 152, 236 152 Z" shadeFill={P.hatShade} w={9} />
      <Line d="M 206 70 C 200 90, 204 110, 210 120" w={4} />
      <Shape d="M 142 128 C 176 138, 236 138, 270 128 L 270 146 C 236 156, 176 156, 142 146 Z" fill={P.hatBand} w={5} />
    </CharacterSvg>
  )
}
