import { Eye, MouthShape } from './face'
import { CharacterSvg, type CharacterArtProps, Line, Shape } from './ink'
import { KID_HEAD, KID_HEAD_SHADE, KID_NECK, KidBody } from './kid-body'
import { PALETTE as P } from './palette'

/** The boy: wild black spiky hair, freckles, lab coat, dark red trousers. */
export function Boy({ mouth = 'closed', eyes = 'open', viewBox, className, title }: CharacterArtProps) {
  return (
    <CharacterSvg viewBox={viewBox} className={className} title={title}>
      <KidBody />
      <Shape d={KID_NECK} fill={P.skin} shade="M 206 262 L 224 262 C 224 282, 226 296, 228 306 C 220 312, 212 314, 206 314 Z" shadeFill={P.skinShade} w={7} />
      {/* Ear */}
      <Shape d="M 286 172 C 304 164, 314 186, 304 204 C 298 214, 288 214, 284 208 Z" fill={P.skin} shade="M 296 172 C 312 180, 308 206, 290 212 L 284 208 Z" shadeFill={P.skinShade} w={6} />
      <Shape d={KID_HEAD} fill={P.skin} shade={KID_HEAD_SHADE} shadeFill={P.skinShade} w={9} />
      {/* Freckles */}
      {[
        [154, 214], [166, 222], [150, 228], [262, 210], [272, 218], [260, 224],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="#b26a45" />
      ))}
      <Line d="M 144 132 C 160 118, 190 118, 204 130" w={9} />
      <Line d="M 222 128 C 238 116, 264 120, 274 134" w={8} />
      <Eye cx={176} cy={174} rx={24} ry={29} skin={P.skin} state={eyes} look={[5, 5]} lid={0.3} />
      <Eye cx={244} cy={172} rx={21} ry={27} skin={P.skin} state={eyes} look={[4, 5]} lid={0.3} flip />
      {/* Bigger, rounder nose than the girl's */}
      <Shape d="M 212 194 C 230 196, 236 220, 222 228 C 212 232, 200 228, 198 220" fill={P.skin} shade="M 222 196 C 236 204, 234 226, 220 230 Z" shadeFill={P.skinShade} w={5} />
      <MouthShape cx={208} cy={250} width={50} state={mouth} />
      {/* Spiky hair: one silhouette, shadowed on the right */}
      <Shape
        d="M 120 186 C 108 168, 98 150, 106 130 L 88 118 L 116 108 L 100 78 L 136 84 L 134 48 L 166 68 L 178 30 L 202 60 L 226 26 L 238 62 L 270 38 L 272 74 L 306 64 L 296 98 L 326 104 L 304 128 L 320 148 L 296 154 C 296 166, 292 176, 288 186 C 280 150, 252 120, 216 118 C 214 132, 198 146, 176 142 C 160 150, 136 160, 120 186 Z"
        fill={P.hairBlack}
        shade="M 238 62 L 270 38 L 272 74 L 306 64 L 296 98 L 326 104 L 304 128 L 320 148 L 296 154 C 296 166, 292 176, 288 186 C 280 150, 252 120, 230 110 C 262 96, 262 76, 238 62 Z"
        shadeFill={P.hairBlackShade}
        w={9}
      />
      {/* Spiky bangs dipping onto the forehead */}
      <Shape d="M 150 150 L 168 112 L 182 146 L 198 110 L 210 144 L 228 112 L 236 138 C 220 150, 196 156, 172 152 C 164 154, 156 154, 150 150 Z" fill={P.hairBlack} w={7} />
      <Line d="M 150 104 C 170 96, 190 98, 204 108 M 230 84 C 246 90, 256 100, 262 112" w={3} color="#5b4c48" />
    </CharacterSvg>
  )
}
