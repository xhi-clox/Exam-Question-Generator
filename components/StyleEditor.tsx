'use client'; 

import { StyleSettings } from '@/lib/types'; 

interface StyleEditorProps { 
  styles: StyleSettings; 
  onUpdate: (styles: StyleSettings) => void; 
} 

export default function StyleEditor({ styles, onUpdate }: StyleEditorProps) { 
  if (!styles) return null;

  const updateField = <K extends keyof StyleSettings>(field: K, value: StyleSettings[K]) => { 
    onUpdate({ ...styles, [field]: value }); 
  }; 

  return ( 
    <div className="bg-white p-6 rounded-xl mb-6 shadow-sm border border-gray-200"> 
      <h3 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2">
        <span className="text-xl">🎨</span> পৃষ্ঠার স্টাইল কাস্টমাইজ করুন
      </h3> 
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">ফন্ট ফ্যামিলি</label> 
          <select 
            value={styles.fontFamily || ''} 
            onChange={(e) => updateField('fontFamily', e.target.value)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="'Noto Sans Bengali', sans-serif">Noto Sans Bengali (Unicode)</option> 
            <option value="'SutonnyMJ', sans-serif">SutonnyMJ (Bijoy)</option> 
            <option value="'Arial', sans-serif">Arial</option> 
            <option value="'Times New Roman', serif">Times New Roman</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">এনকোডিং (Encoding)</label> 
          <select 
            value={styles.encoding || 'unicode'} 
            onChange={(e) => updateField('encoding', e.target.value as any)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="unicode">Unicode (স্বাভাবিক)</option> 
            <option value="bijoy">Bijoy (বিজয় ক্লাসিক)</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">নাম্বারিং ভাষা (Numbering Language)</label> 
          <select 
            value={styles.numberingLang || 'bn'} 
            onChange={(e) => updateField('numberingLang', e.target.value as any)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="bn">Bengali (১, ক)</option> 
            <option value="en">English (1, a)</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">বডি ফন্ট সাইজ</label> 
          <select 
            value={styles.bodyFontSize || ''} 
            onChange={(e) => updateField('bodyFontSize', e.target.value)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="10pt">10pt</option> 
            <option value="11pt">11pt</option> 
            <option value="12pt">12pt</option> 
            <option value="13pt">13pt</option> 
            <option value="14pt">14pt</option> 
            <option value="15pt">15pt</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">শিরোনাম সাইজ</label> 
          <select 
            value={styles.titleFontSize || ''} 
            onChange={(e) => updateField('titleFontSize', e.target.value)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="12pt">12pt</option> 
            <option value="16pt">16pt</option> 
            <option value="18pt">18pt</option> 
            <option value="20pt">20pt</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">শিরোনাম বিন্যাস</label> 
          <select 
            value={styles.titleAlign || 'center'} 
            onChange={(e) => updateField('titleAlign', e.target.value as any)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="left">বাম</option> 
            <option value="center">মাঝখানে</option> 
            <option value="right">ডান</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">লেআউট মোড (Layout Mode)</label> 
          <select 
            value={styles.layoutMode || 'portrait-full'} 
            onChange={(e) => updateField('layoutMode', e.target.value as any)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="portrait-full">Portrait Full (১ কলাম)</option> 
            <option value="portrait-split">Portrait Split (২ কলাম)</option> 
            <option value="landscape-split">Landscape Split (২ কলাম)</option> 
          </select> 
        </div> 
        <div> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">লাইন হাইট (Line Height)</label> 
          <select 
            value={styles.lineHeight || ''} 
            onChange={(e) => updateField('lineHeight', e.target.value)} 
            className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
          > 
            <option value="1.0">1.0 (Very Tight)</option> 
            <option value="1.2">1.2 (Compact)</option> 
            <option value="1.3">1.3 (NCTB Style)</option> 
            <option value="1.4">1.4 (Standard)</option> 
            <option value="1.5">1.5</option> 
          </select> 
        </div> 
        <div className="md:col-span-2 lg:col-span-1"> 
          <label className="block text-sm font-semibold mb-2 text-gray-600">মার্জিন (উপ/নিচ/বাম/ডান)</label> 
          <div className="flex gap-2"> 
            {['marginTop', 'marginBottom', 'marginLeft', 'marginRight'].map((m) => (
              <input 
                key={m}
                type="text" 
                value={(styles as any)[m] || ''} 
                onChange={(e) => updateField(m as any, e.target.value)} 
                placeholder={m.replace('margin', '')} 
                className="w-1/4 p-2 border rounded-lg bg-gray-50 text-xs focus:ring-2 focus:ring-blue-500 outline-none" 
              /> 
            ))}
          </div> 
        </div> 
      </div> 
    </div> 
  ); 
} 
