import { Eye } from './face'
import { CharacterSvg, type CharacterArtProps, INK, Line, type Mouth, Shape } from './ink'
import { PALETTE as P } from './palette'

/** Snout mouth: the cream lower jaw drops to show a dark mouth and tongue. */
function FoxMouth({ state }: { state: Mouth }) {
  const drop = state === 'closed' ? 0 : state === 'mid' ? 14 : 30
  return (
    <g>
      {drop > 0 && (
        <Shape
          d={`M 88 272 C 120 276, 160 276, 188 268 C 178 ${290 + drop}, 126 ${298 + drop}, 96 ${282 + drop * 0.6} Z`}
          fill="#4a1316"
          light={`M 110 ${286 + drop} C 130 ${276 + drop * 0.6}, 160 ${276 + drop * 0.6}, 176 ${284 + drop * 0.8} L 176 320 L 110 320 Z`}
          lightFill="#e0646c"
          w={6}
        />
      )}
      {/* Lower jaw */}
      <Shape
        d={`M 86 ${274 + drop * 0.7} C 112 ${282 + drop}, 152 ${284 + drop}, 186 ${276 + drop * 0.6} C 172 ${294 + drop}, 140 ${300 + drop}, 110 ${294 + drop} C 96 ${290 + drop}, 88 ${284 + drop}, 86 ${274 + drop * 0.7} Z`}
        fill={P.foxCream}
        shade={`M 140 ${300 + drop} C 160 ${298 + drop}, 178 ${290 + drop}, 186 ${276 + drop * 0.6} L 200 ${310 + drop} L 140 ${320 + drop} Z`}
        shadeFill={P.foxCreamShade}
        w={6}
      />
      {state === 'closed' && <Line d="M 150 270 C 166 270, 180 266, 190 256" w={4.5} />}
    </g>
  )
}

/** Pancracio, the red fox: upright, sly, with a huge white-tipped tail. */
export function Fox({ mouth = 'closed', eyes = 'open', viewBox, className, title }: CharacterArtProps) {
  return (
    <CharacterSvg viewBox={viewBox} className={className} title={title}>
      {/* Tail: a big brush sweeping out to the right, white tip up top */}
      <g transform="translate(-14 0)">
      <Shape
        d="M 240 572 C 310 600, 388 560, 394 470 C 398 410, 384 352, 352 318 C 340 306, 322 308, 318 322 C 314 334, 326 342, 332 352 C 352 398, 350 452, 320 490 C 298 512, 268 520, 236 522 Z"
        fill={P.fox}
        shade="M 236 522 C 268 520, 298 512, 320 490 C 350 452, 352 398, 332 352 L 316 360 C 334 420, 320 480, 236 548 Z"
        shadeFill={P.foxShade}
        light="M 300 290 L 420 290 L 420 392 C 396 380, 370 374, 340 376 C 334 360, 322 344, 312 332 Z"
        lightFill={P.foxCream}
        w={9}
      />
      <Line d="M 338 378 C 360 376, 380 382, 396 392" w={4} />
      <Line d="M 360 430 C 368 450, 368 474, 360 494" w={3} />
      </g>

      {/* Legs with black socks and feet */}
      {[0, 64].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <Shape d="M 168 556 C 160 620, 158 680, 160 742 L 194 744 C 196 690, 200 630, 208 576 Z" fill={P.fox} shade="M 188 560 L 208 576 C 200 630, 196 690, 194 744 L 182 744 C 184 690, 188 630, 188 560 Z" shadeFill={P.foxShade} />
          <Shape d="M 158 684 C 158 708, 158 728, 160 744 L 194 746 C 194 728, 196 706, 198 684 C 184 690, 170 690, 158 684 Z" fill={P.foxSock} w={6} />
          <Shape d="M 160 738 C 140 742, 126 764, 140 778 C 160 788, 198 786, 204 774 C 206 760, 200 744, 194 740 Z" fill={P.foxSock} />
        </g>
      ))}

      {/* Body and cream belly */}
      <Shape
        d="M 162 352 C 138 420, 138 524, 160 584 C 192 610, 238 610, 266 580 C 282 520, 278 420, 254 352 C 232 330, 184 330, 162 352 Z"
        fill={P.fox}
        shade="M 236 340 C 262 360, 282 440, 276 520 C 272 556, 266 580, 254 590 L 300 600 L 300 330 Z"
        shadeFill={P.foxShade}
        w={9}
      />
      <Shape d="M 180 366 C 168 430, 172 520, 192 574 C 212 588, 232 582, 240 566 C 248 510, 246 430, 234 366 C 216 350, 194 350, 180 366 Z" fill={P.foxCream} shade="M 222 360 C 244 420, 246 520, 236 572 L 260 572 L 260 360 Z" shadeFill={P.foxCreamShade} w={6} />

      {/* Left arm: fist on the hip */}
      <Shape d="M 170 366 C 140 378, 116 420, 128 462 C 134 480, 150 490, 168 488 L 172 466 C 160 464, 152 452, 154 438 C 158 414, 170 398, 184 388 Z" fill={P.fox} shade="M 128 462 C 116 420, 140 378, 170 366 L 160 392 C 146 410, 140 440, 150 470 Z" shadeFill={P.foxShade} />
      <Shape d="M 152 452 C 138 462, 140 494, 162 498 C 182 500, 190 480, 180 464 C 174 454, 162 450, 152 452 Z" fill={P.foxSock} w={7} />

      {/* Right arm: a friendly open-palm wave */}
      <Shape d="M 248 362 C 284 368, 314 348, 334 314 L 358 330 C 340 372, 298 398, 252 398 Z" fill={P.fox} shade="M 252 398 C 298 398, 340 372, 358 330 L 350 326 C 330 360, 296 382, 256 384 Z" shadeFill={P.foxShade} />
      <Shape d="M 318 330 L 340 312 L 360 330 L 350 342 Z" fill={P.foxSock} w={6} />
      <g transform="translate(-16 92)">
        <Shape d="M 336 228 C 322 206, 326 176, 346 168 L 350 140 C 352 132, 362 132, 364 142 L 364 166 L 372 136 C 376 128, 386 130, 384 140 L 378 170 L 390 150 C 394 142, 404 146, 400 156 L 388 186 C 392 182, 400 186, 396 196 C 388 220, 370 236, 352 238 C 344 238, 340 234, 336 228 Z" fill={P.foxSock} w={7} />
      </g>

      {/* Cream ruff around the neck */}
      <Shape d="M 158 334 L 174 360 L 188 336 L 202 364 L 216 336 L 230 362 L 244 336 L 260 356 C 262 330, 244 302, 208 300 C 176 302, 156 316, 158 334 Z" fill={P.foxCream} shade="M 230 304 C 252 312, 262 330, 260 356 L 244 336 Z" shadeFill={P.foxCreamShade} w={7} />

      {/* Ears */}
      <Shape d="M 140 172 L 116 64 C 152 78, 180 110, 190 152 Z" fill={P.fox} shade="M 116 64 C 152 78, 180 110, 190 152 L 176 156 C 166 120, 146 96, 120 80 Z" shadeFill={P.foxShade} />
      <path d="M 148 160 L 130 92 C 152 106, 168 128, 176 152 Z" fill="#5a2418" />
      <Shape d="M 116 64 C 134 70, 148 80, 158 92 L 128 104 Z" fill={P.foxSock} w={0} />
      <Shape d="M 234 148 L 262 50 C 288 88, 292 132, 280 172 Z" fill={P.fox} shade="M 262 50 C 288 88, 292 132, 280 172 L 268 166 C 276 130, 274 96, 262 70 Z" shadeFill={P.foxShade} />
      <path d="M 246 150 L 262 78 C 276 104, 278 134, 272 160 Z" fill="#5a2418" />
      <Shape d="M 262 50 C 272 64, 280 78, 284 92 L 256 84 Z" fill={P.foxSock} w={0} />

      {/* Head */}
      <Shape
        d="M 140 162 C 152 130, 192 116, 232 124 C 272 132, 294 172, 288 216 C 284 252, 262 280, 232 292 C 212 302, 190 302, 176 298 C 150 292, 132 272, 128 252 C 124 222, 128 188, 140 162 Z"
        fill={P.fox}
        shade="M 252 132 C 292 160, 300 236, 250 284 L 310 290 L 310 120 Z"
        shadeFill={P.foxShade}
        w={9}
      />
      {/* Cheek fluff */}
      <Shape d="M 196 286 C 196 262, 172 240, 132 236 L 122 262 L 144 258 L 142 284 L 166 272 L 174 298 Z" fill={P.foxCream} w={6} />
      <Shape d="M 288 220 L 300 246 L 280 248 L 288 270 L 262 262 C 262 244, 276 230, 288 220 Z" fill={P.foxCream} shade="M 288 220 L 300 246 L 280 248 L 288 270 L 276 268 Z" shadeFill={P.foxCreamShade} w={6} />

      {/* Snout */}
      <Shape
        d="M 156 226 C 124 232, 86 242, 72 254 C 64 262, 70 272, 86 274 C 112 278, 152 274, 188 266 C 190 248, 176 232, 156 226 Z"
        fill={P.fox}
        shade="M 86 274 C 112 278, 152 274, 188 266 L 188 280 L 80 284 Z"
        shadeFill={P.foxShade}
        w={8}
      />
      <FoxMouth state={mouth} />
      <ellipse cx="70" cy="256" rx="14" ry="10" fill={INK} />
      <ellipse cx="66" cy="252" rx="4" ry="3" fill="#6b5a55" />

      {/* Sly eyes and brows */}
      <Line d="M 150 168 C 162 156, 184 154, 198 164" w={8} />
      <Line d="M 220 158 C 234 148, 254 152, 264 164" w={7} />
      <Eye cx={176} cy={196} rx={20} ry={23} skin={P.fox} state={eyes} look={[-5, 4]} lid={0.42} />
      <Eye cx={238} cy={190} rx={18} ry={22} skin={P.fox} state={eyes} look={[-5, 4]} lid={0.42} flip />
    </CharacterSvg>
  )
}
