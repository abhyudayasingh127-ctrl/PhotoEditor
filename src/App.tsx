import { useState, useCallback, useRef, useEffect } from 'react';
import TopToolbar from './components/TopToolbar';
import ToolSidebar from './components/ToolSidebar';
import ImageWorkspace from './components/ImageWorkspace';
import RightPanel from './components/RightPanel';
import ExportDialog from './components/ExportDialog';
import {
  Adjustments,
  DEFAULT_ADJUSTMENTS,
  ToolId,
  HistoryEntry,
  CropState,
  TextLayer,
  ShapeLayer,
} from './types';
import { useHistory } from './hooks/useHistory';
import { exportImage } from './utils/imageProcessing';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, X, Image as ImageIcon } from 'lucide-react';

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [originalSrc, setOriginalSrc] = useState<string | null>(null);
  const [filename, setFilename] = useState('image');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [activeTool, setActiveTool] = useState<ToolId>('adjust');
  const [activeSection, setActiveSection] = useState('edit');
  const [rightTab, setRightTab] = useState('adjust');
  const [showOriginal, setShowOriginal] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const [resizeWidth, setResizeWidth] = useState(0);
  const [resizeHeight, setResizeHeight] = useState(0);
  const [resizeLock, setResizeLock] = useState(true);
  const aspectRef = useRef(1);

  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

  const initialHistory: HistoryEntry = {
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    filterId: 'original',
    filterIntensity: 100,
    rotation: 0,
    flipH: false,
    flipV: false,
    crop: null,
    texts: [],
    shapes: [],
  };

  const {
    present,
    canUndo,
    canRedo,
    push,
    replacePresent,
    startSliding,
    endSliding,
    undo,
    redo,
  } = useHistory(initialHistory);

  const { adjustments, filterId, filterIntensity, rotation, flipH, flipV, crop, texts = [], shapes = [] } = present;

  const loadFile = useCallback((file: File) => {
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/i)) {
      alert('Unsupported format. Please use JPEG, PNG, or WebP.');
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
      if (originalSrc) URL.revokeObjectURL(originalSrc);

      setImageSrc(url);
      setOriginalSrc(url);
      setFilename(file.name);
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      setResizeWidth(img.naturalWidth);
      setResizeHeight(img.naturalHeight);
      aspectRef.current = img.naturalWidth / img.naturalHeight;
      imgRef.current = img;

      const reset: HistoryEntry = {
        adjustments: { ...DEFAULT_ADJUSTMENTS },
        filterId: 'original',
        filterIntensity: 100,
        rotation: 0,
        flipH: false,
        flipV: false,
        crop: null,
        texts: [],
        shapes: [],
      };
      replacePresent(reset);
      setIsDirty(false);
      setSelectedTextId(null);
      setSelectedShapeId(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      alert('Failed to load image.');
    };
    img.src = url;
  }, [imageSrc, originalSrc, replacePresent]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = '';
  };

  const handleAdjustmentChange = (key: keyof Adjustments, value: number) => {
    startSliding();
    replacePresent({ ...present, adjustments: { ...present.adjustments, [key]: value } });
    setIsDirty(true);
  };

  const handleAdjustmentEnd = () => {
    endSliding({ ...present, adjustments: { ...present.adjustments } });
  };

  const handleFilterChange = (id: string) => {
    push({ ...present, filterId: id, filterIntensity: id === 'original' ? 100 : present.filterIntensity });
    setIsDirty(true);
  };

  const handleFilterIntensity = (v: number) => {
    startSliding();
    replacePresent({ ...present, filterIntensity: v });
  };

  const handleResetAll = () => {
    push({ ...present, adjustments: { ...DEFAULT_ADJUSTMENTS }, filterId: 'original', filterIntensity: 100 });
    setIsDirty(true);
  };

  const handleCropAspectChange = (aspect: string) => {
    if (!naturalSize.w) return;
    let newCrop: CropState;
    if (aspect === 'free') {
      newCrop = { x: 0, y: 0, width: naturalSize.w, height: naturalSize.h, aspect: 'free' };
    } else {
      const [aw, ah] = aspect.split(':').map(Number);
      const targetRatio = aw / ah;
      let w = naturalSize.w;
      let h = w / targetRatio;
      if (h > naturalSize.h) { h = naturalSize.h; w = h * targetRatio; }
      const x = (naturalSize.w - w) / 2;
      const y = (naturalSize.h - h) / 2;
      newCrop = { x, y, width: w, height: h, aspect };
    }
    push({ ...present, crop: newCrop });
    setIsDirty(true);
  };

  const handleApplyCrop = () => setIsDirty(true);
  const handleClearCrop = () => { push({ ...present, crop: null }); setIsDirty(true); };

  const handleResizeWidthChange = (w: number) => {
    setResizeWidth(w);
    if (resizeLock && aspectRef.current) setResizeHeight(Math.round(w / aspectRef.current));
  };
  const handleResizeHeightChange = (h: number) => {
    setResizeHeight(h);
    if (resizeLock && aspectRef.current) setResizeWidth(Math.round(h * aspectRef.current));
  };
  const handleResizeLockToggle = () => setResizeLock((v) => !v);
  const handleApplyResize = () => { setNaturalSize({ w: resizeWidth, h: resizeHeight }); setIsDirty(true); };

  const handleAddText = () => {
    const id = `text-${Date.now()}`;
    const newText: TextLayer = {
      id, text: 'Double-click to edit', x: 50, y: 50, fontSize: 48,
      fontFamily: 'Inter, system-ui, sans-serif', color: '#ffffff',
      strokeColor: '#000000', strokeWidth: 0, align: 'center', bold: false, italic: false,
    };
    push({ ...present, texts: [...(present.texts || []), newText] });
    setSelectedTextId(id);
    setIsDirty(true);
  };

  const handleUpdateText = (id: string, updates: Partial<TextLayer>) => {
    const next = (present.texts || []).map((t) => (t.id === id ? { ...t, ...updates } : t));
    push({ ...present, texts: next });
    setIsDirty(true);
  };

  const handleDeleteText = (id: string) => {
    push({ ...present, texts: (present.texts || []).filter((t) => t.id !== id) });
    if (selectedTextId === id) setSelectedTextId(null);
    setIsDirty(true);
  };

  const handleAddShape = (type: ShapeLayer['type']) => {
    const id = `shape-${Date.now()}`;
    const newShape: ShapeLayer = {
      id, type, x: 30, y: 30, width: 40, height: 30,
      color: '#ffffff', strokeColor: '#000000', strokeWidth: 3,
      filled: type !== 'line' && type !== 'arrow',
    };
    push({ ...present, shapes: [...(present.shapes || []), newShape] });
    setSelectedShapeId(id);
    setIsDirty(true);
  };

  const handleUpdateShape = (id: string, updates: Partial<ShapeLayer>) => {
    const next = (present.shapes || []).map((s) => (s.id === id ? { ...s, ...updates } : s));
    push({ ...present, shapes: next });
    setIsDirty(true);
  };

  const handleDeleteShape = (id: string) => {
    push({ ...present, shapes: (present.shapes || []).filter((s) => s.id !== id) });
    if (selectedShapeId === id) setSelectedShapeId(null);
    setIsDirty(true);
  };

  const handleToolChange = (tool: ToolId) => {
    setActiveTool(tool);
    if (tool === 'rotate') { push({ ...present, rotation: (present.rotation + 90) % 360 }); setIsDirty(true); }
    else if (tool === 'flipH') { push({ ...present, flipH: !present.flipH }); setIsDirty(true); }
    else if (tool === 'flipV') { push({ ...present, flipV: !present.flipV }); setIsDirty(true); }
    else if (tool === 'reset') {
      if (window.confirm('Reset all edits?')) {
        push({ adjustments: { ...DEFAULT_ADJUSTMENTS }, filterId: 'original', filterIntensity: 100, rotation: 0, flipH: false, flipV: false, crop: null, texts: [], shapes: [] });
        setIsDirty(false); setSelectedTextId(null); setSelectedShapeId(null);
      }
    } else if (tool === 'compare') setShowOriginal((v) => !v);
    else if (tool === 'filters') { setActiveSection('filters'); setRightTab('filters'); }
    else if (tool === 'effects' || tool === 'blur') { setActiveSection('effects'); setRightTab('effects'); }
    else if (tool === 'adjust' || tool === 'color') { setActiveSection('edit'); setRightTab('adjust'); }
    else if (tool === 'crop' && !present.crop && naturalSize.w > 0) {
      push({ ...present, crop: { x: 0, y: 0, width: naturalSize.w, height: naturalSize.h, aspect: 'free' } });
    }
  };

  const handleSectionChange = (s: string) => {
    setActiveSection(s);
    if (s === 'filters') setRightTab('filters');
    else if (s === 'effects') setRightTab('effects');
    else setRightTab('adjust');
  };

  const handleExport = async (format: string, quality: number, name: string) => {
    if (!imgRef.current || !imageSrc) return;
    try {
      const mime = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
      const blob = await exportImage(
        imgRef.current, present.adjustments, present.filterId, present.filterIntensity,
        present.rotation, present.flipH, present.flipV, mime, quality, present.crop,
        present.texts || [], present.shapes || []
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}.${format === 'jpeg' ? 'jpg' : format}`;
      a.click();
      URL.revokeObjectURL(url);
      setExportOpen(false);
      setIsDirty(false);
    } catch (err) {
      console.error(err);
      alert('Export failed. Try a different format or smaller image.');
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'o') { e.preventDefault(); handleUploadClick(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (imageSrc) setExportOpen(true); }
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'v') setActiveTool('adjust');
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'c') setActiveTool('crop');
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 't') setActiveTool('text');
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key === '?') setShortcutsOpen(true);
      else if (e.key === 'Escape') { setExportOpen(false); setShowOriginal(false); setShortcutsOpen(false); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, imageSrc]);

  return (
    <div className="h-full flex flex-col bg-surface-900 text-text-primary font-sans pb-16 md:pb-0">
      <TopToolbar canUndo={canUndo} canRedo={canRedo} hasImage={!!imageSrc} isDirty={isDirty}
        onUndo={undo} onRedo={redo} onExport={() => setExportOpen(true)}
        activeSection={activeSection} onSectionChange={handleSectionChange} onShortcutsClick={() => setShortcutsOpen(true)} />

      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="hidden md:flex items-start border-r border-surface-500/70 bg-surface-800/80">
          <button onClick={() => setLeftCollapsed((v) => !v)} title={leftCollapsed ? 'Expand tools' : 'Collapse tools'} className="m-2 rounded-lg p-2 text-text-secondary hover:bg-surface-600 hover:text-white transition-colors">
            {leftCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        {!leftCollapsed && <ToolSidebar activeTool={activeTool} onToolChange={handleToolChange} onUploadClick={handleUploadClick} hasImage={!!imageSrc} />}

        <ImageWorkspace
          imageSrc={imageSrc}
          adjustments={adjustments}
          filterId={filterId}
          filterIntensity={filterIntensity}
          rotation={rotation}
          flipH={flipH}
          flipV={flipV}
          showOriginal={showOriginal}
          onDrop={loadFile}
          onUploadClick={handleUploadClick}
          texts={texts}
          shapes={shapes}
        />

        {/* Right panel – on mobile becomes a bottom sheet style (full width, limited height) */}
        <div className="hidden md:flex items-start border-l border-surface-500/70 bg-surface-800/80">
          <button onClick={() => setRightCollapsed((v) => !v)} title={rightCollapsed ? 'Expand properties' : 'Collapse properties'} className="m-2 rounded-lg p-2 text-text-secondary hover:bg-surface-600 hover:text-white transition-colors">
            {rightCollapsed ? <PanelRightOpen size={17} /> : <PanelRightClose size={17} />}
          </button>
        </div>
        {!rightCollapsed && <div className="hidden md:contents">
          <RightPanel
            activeTab={rightTab} onTabChange={setRightTab}
            adjustments={adjustments} filterId={filterId} filterIntensity={filterIntensity}
            onAdjustmentChange={handleAdjustmentChange} onAdjustmentEnd={handleAdjustmentEnd}
            onFilterChange={handleFilterChange} onFilterIntensityChange={handleFilterIntensity}
            onResetAll={handleResetAll} imageSrc={imageSrc}
            activeTool={activeTool} crop={crop}
            naturalWidth={naturalSize.w} naturalHeight={naturalSize.h}
            onCropAspectChange={handleCropAspectChange} onApplyCrop={handleApplyCrop} onClearCrop={handleClearCrop}
            resizeWidth={resizeWidth} resizeHeight={resizeHeight} resizeLock={resizeLock}
            onResizeWidthChange={handleResizeWidthChange} onResizeHeightChange={handleResizeHeightChange}
            onResizeLockToggle={handleResizeLockToggle} onApplyResize={handleApplyResize}
            texts={texts} shapes={shapes}
            selectedTextId={selectedTextId} selectedShapeId={selectedShapeId}
            onSelectText={setSelectedTextId} onSelectShape={setSelectedShapeId}
            onAddText={handleAddText} onUpdateText={handleUpdateText} onDeleteText={handleDeleteText}
            onAddShape={handleAddShape} onUpdateShape={handleUpdateShape} onDeleteShape={handleDeleteShape}
          />
        </div>}

        {/* Mobile right panel – full width overlay from bottom when needed */}
        <div className="md:hidden fixed left-0 right-0 bottom-16 z-30 max-h-[50vh] overflow-hidden rounded-t-xl border-t border-surface-500 shadow-2xl">
          <RightPanel
            activeTab={rightTab} onTabChange={setRightTab}
            adjustments={adjustments} filterId={filterId} filterIntensity={filterIntensity}
            onAdjustmentChange={handleAdjustmentChange} onAdjustmentEnd={handleAdjustmentEnd}
            onFilterChange={handleFilterChange} onFilterIntensityChange={handleFilterIntensity}
            onResetAll={handleResetAll} imageSrc={imageSrc}
            activeTool={activeTool} crop={crop}
            naturalWidth={naturalSize.w} naturalHeight={naturalSize.h}
            onCropAspectChange={handleCropAspectChange} onApplyCrop={handleApplyCrop} onClearCrop={handleClearCrop}
            resizeWidth={resizeWidth} resizeHeight={resizeHeight} resizeLock={resizeLock}
            onResizeWidthChange={handleResizeWidthChange} onResizeHeightChange={handleResizeHeightChange}
            onResizeLockToggle={handleResizeLockToggle} onApplyResize={handleApplyResize}
            texts={texts} shapes={shapes}
            selectedTextId={selectedTextId} selectedShapeId={selectedShapeId}
            onSelectText={setSelectedTextId} onSelectShape={setSelectedShapeId}
            onAddText={handleAddText} onUpdateText={handleUpdateText} onDeleteText={handleDeleteText}
            onAddShape={handleAddShape} onUpdateShape={handleUpdateShape} onDeleteShape={handleDeleteShape}
          />
        </div>
      </div>

      <div className="hidden lg:flex h-[74px] shrink-0 items-center gap-4 border-t border-[#252b30] bg-[#0e1115] px-5">
        <div className="flex min-w-[165px] items-center gap-2 text-[11px] font-medium text-[#b7c0c5]"><span className="text-[#89949a]"><ImageIcon size={15} /></span> Recent Projects <span className="text-[#68737a]">⌄</span></div>
        <div className="flex flex-1 items-center gap-3 overflow-hidden">
          {[
            { name: 'Midnight drive', style: 'linear-gradient(145deg,#1b2836,#080b10 65%,#8b1834)' },
            { name: 'Alpine silence', style: 'linear-gradient(145deg,#a6bac1 0%,#506b7b 48%,#17252b 49%,#11181c)' },
            { name: 'City at dusk', style: 'linear-gradient(180deg,#c88a65,#424a51 48%,#1a2025 49%,#101316)' },
            { name: 'Soft details', style: 'radial-gradient(circle at 50% 48%,#f0e7d3 0 10%,#9c8e70 11% 17%,transparent 18%),linear-gradient(135deg,#24372a,#111914)' },
            { name: 'Forest mist', style: 'linear-gradient(135deg,#82918c,#263c3a 45%,#111b1b)' },
            { name: 'Architecture', style: 'linear-gradient(145deg,#7c8589,#333b40 50%,#111619 51%)' },
          ].map((item, i) => <button key={item.name} title={item.name} onClick={handleUploadClick} className={`h-[48px] w-[78px] shrink-0 rounded-md border ${i === 0 ? 'border-emerald-400 ring-1 ring-emerald-400/40' : 'border-[#343b40]'}`} style={{ background: item.style }} />)}
          <button onClick={handleUploadClick} title="Add image" className="flex h-[48px] w-[78px] shrink-0 items-center justify-center rounded-md border border-dashed border-[#46514f] text-[#aab5b1] hover:border-emerald-400 hover:text-emerald-300"><span className="text-2xl leading-none">+</span></button>
        </div>
        <div className="ml-auto flex items-center gap-3 text-[11px] text-[#a0a9ae]"><span>1 / 6</span><span className="text-[#69747a]">‹　›</span></div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleFileChange} />

      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} filename={filename}
        width={naturalSize.w} height={naturalSize.h} onExport={handleExport} />

      {shortcutsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setShortcutsOpen(false); }}>
          <section className="w-full max-w-md rounded-2xl border border-surface-500 bg-surface-800 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Quick reference</p><h2 className="mt-1 text-lg font-semibold">Keyboard shortcuts</h2></div>
              <button onClick={() => setShortcutsOpen(false)} aria-label="Close shortcuts" className="rounded-lg p-2 text-text-secondary hover:bg-surface-600"><X size={18}/></button></div>
            <div className="space-y-2 text-sm">{[['Undo','Ctrl / Cmd + Z'],['Redo','Ctrl / Cmd + Shift + Z'],['Open image','Ctrl / Cmd + O'],['Export','Ctrl / Cmd + S'],['Adjust tool','V'],['Crop tool','C'],['Text tool','T'],['Show shortcuts','?'],['Close dialog / compare','Esc']].map(([label,key]) => <div key={label} className="flex items-center justify-between border-b border-surface-500/60 py-2"><span className="text-text-secondary">{label}</span><kbd className="rounded-md border border-surface-500 bg-surface-700 px-2 py-1 text-xs text-text-primary">{key}</kbd></div>)}</div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
