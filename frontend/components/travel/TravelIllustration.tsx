import type { Scene } from "@/data/travel";

function Water() {
  return <g className="atlas-water" stroke="var(--atlas-blue)" opacity=".72">
    {[0, 1, 2].map(row => <path key={row} transform={`translate(${row % 2 * 12 - 24} ${114 + row * 9})`}
      d={"M-24 0 " + "q6 -3 12 0t12 0 ".repeat(15)} />)}
  </g>;
}
function Hills() {
  return <>
    <path opacity=".4" d="m-8 98 32-33 18 10 36-33 26 22 27-17 40 28 31-35 65 51"/>
    <path d="m-8 114 36-16 22-22 25 14 39-36 46 40 22-20 29 23 25-12 31 18"/>
    <path stroke="var(--atlas-blue)" d="M-8 139q42-36 80-23t75-9q43-22 121 0M0 143q40-27 75-19"/>
    {[30, 42, 181, 196, 207].map((x,i) => <path key={x} transform={`translate(${x} ${104 + i % 3 * 3})`} d="M0 8v-14m-5 8 5-11 5 11m-10-4 5-10 5 10"/>)}
    <g className="atlas-cloud" opacity=".55"><path d="M42 35h33q1-5-4-6-3-7-10-3-5-6-10 1-7-1-9 8ZM158 31h27q-3-7-10-5-4-8-10-1-6 0-7 6Z"/></g>
  </>;
}
function Coast() {
  return <>
    <circle cx="183" cy="53" r="12" stroke="var(--atlas-warm)"/>
    <path opacity=".45" d="M8 100q34-7 58-4m125 4 57-3M39 55q4-3 7 1 3-4 6-3m8-5q4-2 6 1 3-4 6-3"/>
    <g className="atlas-boat" stroke="var(--atlas-blue)"><path d="m79 100 46-1-8 8H88Zm22-5V58l-18 36Zm4-34 13 30h-13Z"/></g>
    <Water />
  </>;
}
function Streets({ railway }: { railway: boolean }) {
  return <>
    <path opacity=".48" d="M-4 91h19V68h14v12h14V60h10v27h15V54h12v21h13v11h14V62h11v24h20v-9h12v10h25V65h13v21h16V52h14v29h16v9h32"/>
    {railway ? <>
      <g className="atlas-train" stroke="var(--atlas-blue)" fill="var(--atlas-paper)"><rect x="-55" y="84" width="70" height="12" rx="3"/>
        {[-49,-38,-27,-16,-5,6].map(x => <path key={x} d={`M${x} 88h5v3h-5Z`}/>)}</g>
      <path d="M0 98h260v4H0M25 102v9m65-9v9m66-9v9m66-9v9M9 96l34-22 34 22 34-22 34 22 34-22 34 22 34-22"/>
      <Water />
    </> : <>
      <path d="M143 93h48l-2-6h-3l-3-8h-3l-3-7h-3l-3-8h-5l-3 8h-3l-3 7h-3l-3 8h-4ZM152 86h32m-27-8h23m-18-8h13"/>
      <path d="M0 106h260m-260 24h260" opacity=".5"/><path d="M4 120h252" strokeDasharray="14 16" opacity=".4"/>
      <g className="atlas-car" fill="var(--atlas-paper)" stroke="var(--atlas-blue)"><path d="m12 100 5-9h16l6 8 5 3v5H9v-6Zm7-7-3 6h18l-4-6Z"/><circle cx="16" cy="107" r="3"/><circle cx="37" cy="107" r="3"/></g>
      <path d="M59 103V70" /><rect x="55" y="64" width="8" height="17" rx="3"/><circle className="atlas-signal" cx="59" cy="69" r="1.6" fill="var(--atlas-warm)"/>
    </>}
  </>;
}
function Hometown() {
  return <><path d="M0 117q70-10 130-2t130-5M77 105V78l33-23 33 23v27ZM70 79l40-30 40 30m-54 26V87h12v18m10-23h13v12h-13Zm43 22V77m-10 3q4-19 12-19t13 17q-6 6-13 1Z"/>
    <path className="atlas-cloud" d="M137 40h34q-4-8-11-5-4-9-10-3-10-2-13 8Z" opacity=".6"/></>;
}
export function TravelIllustration({ scene, name }: { scene: Scene; name: string }) {
  return <figure className="atlas-postcard" aria-label={name + " illustrated postcard"}>
    <svg viewBox="0 0 260 150" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {scene === "mountains" ? <Hills /> : scene === "coastal" ? <Coast /> :
        scene === "metropolitan" || scene === "urban" ? <Streets railway={scene === "metropolitan"} /> : <Hometown />}
    </svg>
  </figure>;
}
