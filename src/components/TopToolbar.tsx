import { Undo2, Redo2, Download, Settings, Aperture, Keyboard, Maximize, Moon } from 'lucide-react';

interface Props {
  canUndo: boolean; canRedo: boolean; hasImage: boolean; isDirty: boolean;
  onUndo: () => void; onRedo: () => void; onExport: () => void;
  activeSection: string; onSectionChange: (s: string) => void; onShortcutsClick: () => void;
}

export default function TopToolbar({ canUndo, canRedo, hasImage, isDirty, onUndo, onRedo, onExport, activeSection, onSectionChange, onShortcutsClick }: Props) {
  const sections = ['Edit', 'Filters', 'Effects'];
  return (
    <header className="h-[58px] shrink-0 flex items-center justify-between gap-3 px-4 md:px-6 bg-[#0b0d10] border-b border-[#252b30] select-none">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-[30px] h-[30px] rounded-full bg-emerald-400 text-[#07150f] flex items-center justify-center"><Aperture size={21} strokeWidth={2.5}/></div>
        <span className="font-semibold text-[14px] tracking-tight whitespace-nowrap">PhotoEdit <span className="text-emerald-400">Studio</span></span>
        {isDirty && <span className="hidden sm:inline text-[10px] text-amber-300">• Unsaved</span>}
      </div>
      <div className="flex items-center justify-center gap-1">
        <button onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)" className="p-2 rounded-lg text-[#a4adb2] hover:bg-[#20262b] hover:text-white disabled:opacity-25"><Undo2 size={18}/></button>
        <button onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" className="p-2 rounded-lg text-[#a4adb2] hover:bg-[#20262b] hover:text-white disabled:opacity-25"><Redo2 size={18}/></button>
        <span className="mx-2 h-5 w-px bg-[#343b40]"/>
        <span className="hidden md:flex items-center gap-1 rounded-md px-3 py-1.5 text-[12px] text-[#c2c9cd]">100% <Maximize size={13}/></span>
        <span className="mx-2 hidden md:block h-5 w-px bg-[#343b40]"/>
        <nav className="hidden sm:flex items-center gap-1">{sections.map(s => <button key={s} onClick={() => onSectionChange(s.toLowerCase())} className={`px-3 py-1.5 rounded-md text-[12px] font-medium ${activeSection === s.toLowerCase() ? 'bg-[#123d30] text-[#70e9b6]' : 'text-[#9ca6ac] hover:bg-[#1b2126] hover:text-white'}`}>{s}</button>)}</nav>
      </div>
      <div className="flex items-center gap-1.5">
        <button title="Appearance" className="hidden md:flex p-2 rounded-lg text-[#9ca6ac] hover:bg-[#20262b]"><Moon size={17}/></button>
        <button title="Settings" className="hidden md:flex p-2 rounded-lg text-[#9ca6ac] hover:bg-[#20262b]"><Settings size={17}/></button>
        <button title="Keyboard shortcuts (?)" onClick={onShortcutsClick} className="hidden lg:flex p-2 rounded-lg text-[#9ca6ac] hover:bg-[#20262b]"><Keyboard size={17}/></button>
        <button onClick={onExport} disabled={!hasImage} className="ml-1 flex items-center gap-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 px-3.5 py-2 text-[#07150f] text-[12px] font-bold disabled:opacity-30"><Download size={15}/><span className="hidden sm:inline">Export</span></button>
      </div>
    </header>
  );
}
