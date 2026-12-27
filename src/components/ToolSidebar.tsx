import { SlidersHorizontal, Crop, RotateCw, FlipHorizontal2, FlipVertical2, Maximize2, Aperture, Sparkles, Focus, SunMedium, Palette, Type, Square, Columns2, RotateCcw, Info, Upload } from 'lucide-react';
import { ToolId } from '../types';
interface Props { activeTool: ToolId; onToolChange: (tool: ToolId) => void; onUploadClick: () => void; hasImage: boolean; }
const TOOL_GROUPS = [
 { title: 'TOOLS', tools: [
  { id:'adjust' as ToolId,label:'Select',icon:SlidersHorizontal },
  { id:'crop' as ToolId,label:'Crop',icon:Crop },
  { id:'resize' as ToolId,label:'Resize',icon:Maximize2 },
  { id:'rotate' as ToolId,label:'Rotate',icon:RotateCw },
  { id:'flipH' as ToolId,label:'Flip Horizontal',icon:FlipHorizontal2 },
  { id:'flipV' as ToolId,label:'Flip Vertical',icon:FlipVertical2 },
 ]},
 { title:'ENHANCE',tools:[
  { id:'filters' as ToolId,label:'Filters',icon:Aperture },
  { id:'effects' as ToolId,label:'Effects',icon:Sparkles },
  { id:'blur' as ToolId,label:'Blur',icon:Focus },
  { id:'sharpen' as ToolId,label:'Sharpen',icon:SunMedium },
  { id:'color' as ToolId,label:'Color',icon:Palette },
 ]},
 { title:'CREATE',tools:[
  { id:'text' as ToolId,label:'Text',icon:Type },
  { id:'shapes' as ToolId,label:'Shapes',icon:Square },
 ]},
 { title:'VIEW',tools:[
  { id:'compare' as ToolId,label:'Before / After',icon:Columns2 },
  { id:'reset' as ToolId,label:'Reset edits',icon:RotateCcw },
  { id:'info' as ToolId,label:'Image info',icon:Info },
 ]}
];
const MOBILE_TOOLS = TOOL_GROUPS.flatMap(group => group.tools).slice(0,8);
export default function ToolSidebar({ activeTool,onToolChange,onUploadClick,hasImage }: Props) {
 return <>
  <aside className="hidden md:flex w-[158px] lg:w-[164px] shrink-0 bg-[#101317] border-r border-[#252b30] flex-col overflow-hidden">
   <div className="p-3 border-b border-[#252b30]"><button onClick={onUploadClick} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#123d30] hover:bg-[#185640] text-[#9af0c9] text-[12px] font-semibold border border-[#216448]"><Upload size={15}/> Open Image</button></div>
   <div className="flex-1 overflow-y-auto py-3">{TOOL_GROUPS.map(group=><div key={group.title} className="mb-4"><div className="px-3 mb-2 text-[9px] font-bold uppercase tracking-[.16em] text-[#657078]">{group.title}</div><div className="space-y-1 px-2">{group.tools.map(({id,label,icon:Icon})=>{const active=activeTool===id;return <button key={id} onClick={()=>onToolChange(id)} disabled={!hasImage&&id!=='adjust'} className={`tool-btn w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[11px] ${active?'bg-[#123d30] text-[#85edc0] border border-[#216448]':'text-[#a6afb4] hover:text-white hover:bg-[#1b2227] border border-transparent'} disabled:opacity-35`}><Icon size={16} strokeWidth={1.8}/>{label}</button>})}</div></div>)}</div>
  </aside>
  <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#101317f2] backdrop-blur border-t border-[#252b30] safe-bottom"><div className="flex items-center overflow-x-auto gap-1 px-2 py-2 no-scrollbar"><button onClick={onUploadClick} className="shrink-0 flex flex-col items-center justify-center w-14 min-h-[48px] rounded-lg bg-[#123d30] text-[#9af0c9] text-[10px]"><Upload size={18}/><span className="mt-1">Open</span></button>{MOBILE_TOOLS.map(({id,label,icon:Icon})=><button key={id} onClick={()=>onToolChange(id)} disabled={!hasImage&&id!=='adjust'} className={`shrink-0 flex flex-col items-center justify-center w-14 min-h-[48px] rounded-lg text-[10px] ${activeTool===id?'bg-[#123d30] text-[#85edc0]':'text-[#9ca6ac]'} disabled:opacity-35`}><Icon size={18}/><span className="mt-1 truncate max-w-[52px]">{label}</span></button>)}</div></div>
 </>;
}
