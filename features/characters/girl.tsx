import { Eye, MouthShape } from './face'
import { CharacterSvg, type CharacterArtProps, Line, Shape } from './ink'
import { KID_HEAD, KID_HEAD_SHADE, KID_NECK, KidBody } from './kid-body'
import { PALETTE as P } from './palette'

/** The girl: long blonde hair, lab coat, dark red trousers. */
export function Girl({ mouth = 'closed', eyes = 'open', viewBox, className, title }: CharacterArtProps) {
  return (
    <CharacterSvg viewBox={viewBox} className={className} title={title}>
      {/* Hair behind the body */}
      <Shape
        d="M 124 160 C 104 80, 176 40, 232 50 C 306 62, 330 140, 318 214 C 326 300, 334 380, 306 472 C 270 490, 150 490, 112 466 C 96 384, 106 280, 124 160 Z"
        fill={P.blonde}
        shade="M 262 60 C 330 110, 336 300, 306 472 L 282 476 C 306 360, 304 190, 248 70 Z"
        shadeFill={P.blondeShade}
        w={9}
      />
      <KidBody />
      <Shape d={KID_NECK} fill={P.skin} shade="M 206 262 L 224 262 C 224 282, 226 296, 228 306 C 220 312, 212 314, 206 314 Z" shadeFill={P.skinShade} w={7} />
      <Shape d={KID_HEAD} fill={P.skin} shade={KID_HEAD_SHADE} shadeFill={P.skinShade} w={9} />
      {/* Blush */}
      <ellipse cx="160" cy="222" rx="16" ry="9" fill={P.blush} opacity="0.55" />
      <ellipse cx="262" cy="218" rx="13" ry="8" fill={P.blush} opacity="0.55" />
      {/* Brows */}
      <Line d="M 146 136 C 160 124, 188 122, 202 132" w={8} />
      <Line d="M 224 130 C 238 122, 262 124, 272 136" w={7} />
      <Eye cx={176} cy={176} rx={25} ry={30} skin={P.skin} state={eyes} look={[4, 3]} lid={0.24} />
      <Eye cx={244} cy={174} rx={21} ry={28} skin={P.skin} state={eyes} look={[3, 3]} lid={0.24} flip />
      {/* Nose */}
      <Line d="M 214 196 C 226 212, 222 224, 208 226" w={4} />
      <MouthShape cx={210} cy={248} width={46} state={mouth} />
      {/* Fringe, swept to one side, and a lock over the shoulder */}
      <Shape
        d="M 124 178 C 112 102, 168 56, 230 58 C 290 62, 316 116, 306 176 C 294 140, 266 116, 232 112 C 220 138, 188 154, 156 152 C 142 158, 130 168, 124 178 Z"
        fill={P.blonde}
        shade="M 232 112 C 266 116, 294 140, 306 176 C 312 140, 300 96, 268 74 C 280 100, 262 108, 232 112 Z"
        shadeFill={P.blondeShade}
        w={8}
      />
      <Line d="M 186 84 C 200 100, 214 106, 230 110 M 160 100 C 170 118, 186 128, 206 132" w={3} />
    </CharacterSvg>
  )
}
