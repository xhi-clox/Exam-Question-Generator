'use client'; 
 
import { useState, useEffect, useMemo, useRef } from 'react'; 
import ExamPaper from '@/components/ExamPaper'; 
import ExamBuilder from '@/components/ExamBuilder';
import StyleEditor from '@/components/StyleEditor';
import { ExamData, Section, QuestionType } from '@/lib/types'; 
import { defaultExamData } from '@/lib/defaultExamData'; 
import { unicodeToBijoy } from '@/lib/bijoyConverter';

export default function Home() { 
  const [examData, setExamData] = useState<ExamData>(defaultExamData); 
  const [convertedExamData, setConvertedExamData] = useState<ExamData>(defaultExamData);
  const [isConverting, setIsConverting] = useState(false);
  const [jsonInput, setJsonInput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'manual' | 'json'>('manual'); 
  const [isGenerating, setIsGenerating] = useState(false); 
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scale preview to fit container
  useEffect(() => {
    const updateScale = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth - 48; // subtract padding
        const layoutMode = examData.styleSettings?.layoutMode || 'portrait-full';
        const paperWidthMm = layoutMode === 'landscape-split' ? 297 : 210;
        const paperWidthPx = paperWidthMm * 3.7795275591;
        
        const scale = containerWidth / paperWidthPx;
        setPreviewScale(Math.min(scale, 1));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (previewContainerRef.current) observer.observe(previewContainerRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [examData.styleSettings?.layoutMode, examData.sections]);

  // Migration helper to handle old data structures
  const migrateData = (data: any): ExamData => {
    if (!data) return defaultExamData;
    
    const migrated: any = { ...data };
    
    // 1. Rename metadata to exam
    if (data.metadata && !data.exam) {
      migrated.exam = data.metadata;
      delete migrated.metadata;
    }
    
    // 2. Ensure exam object exists
    if (!migrated.exam) migrated.exam = defaultExamData.exam;
    
    // 3. Migrate sections
    if (Array.isArray(migrated.sections)) {
      migrated.sections = migrated.sections.map((s: any) => {
        const newSection = { ...s };
        // Add default type if missing
        if (!newSection.type) newSection.type = 'descriptive';
        
        // Migrate questions
        if (Array.isArray(newSection.questions)) {
          newSection.questions = newSection.questions.map((q: any) => {
            const newQ = { ...q };
            // Convert 'content' (HTML) to 'q' (text) if needed
            if (q.content && !q.q && !q.stem && !q.pairs) {
              // Strip HTML tags for the text-based editor
              newQ.q = q.content.replace(/<[^>]*>/g, '').trim();
            }
            // Ensure MCQ options exist if type is mcq
            if (newSection.type === 'mcq' && !newQ.options) {
              newQ.options = ['ক) ', 'খ) ', 'গ) ', 'ঘ) '];
            }
            // Ensure creative parts exist if type is creative
            if (newSection.type === 'creative' && !newQ.parts) {
              newQ.parts = ['ক) ', 'খ) ', 'গ) ', 'ঘ) '];
            }
            return newQ;
          });
        } else {
          newSection.questions = [];
        }
        return newSection;
      });
    } else {
      migrated.sections = defaultExamData.sections;
    }

    // 4. Ensure styleSettings exist
    if (!migrated.styleSettings) migrated.styleSettings = defaultExamData.styleSettings;

    return migrated as ExamData;
  };

  // Load saved data from localStorage on mount 
  useEffect(() => { 
    const saved = localStorage.getItem('examData_v3'); 
    if (saved) { 
      try { 
        const parsed = JSON.parse(saved); 
        const migrated = migrateData(parsed);
        setExamData(migrated);
        setJsonInput(JSON.stringify(migrated, null, 2));
      } catch (e) { 
        console.error('Failed to load saved exam', e); 
      } 
    } else {
      // Try to migrate from v2 or v1
      const v2 = localStorage.getItem('examData_v2') || localStorage.getItem('examData');
      if (v2) {
        try {
          const migrated = migrateData(JSON.parse(v2));
          setExamData(migrated);
          setJsonInput(JSON.stringify(migrated, null, 2));
        } catch (e) {}
      } else {
        setJsonInput(JSON.stringify(defaultExamData, null, 2));
      }
    }
  }, []); 
 
  // Save to localStorage whenever data changes 
  useEffect(() => { 
    localStorage.setItem('examData_v3', JSON.stringify(examData)); 
    // Sync JSON input if we're in manual mode
    if (activeTab === 'manual') {
      setJsonInput(JSON.stringify(examData, null, 2));
    }
  }, [examData, activeTab]); 

  // Handle Bijoy conversion for preview
  useEffect(() => {
    const enToBn = (num: string) => {
      const map: any = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
      return num.split('').map(c => map[c] || c).join('');
    };

    const convertData = () => {
      if (examData.styleSettings?.encoding !== 'bijoy') {
        setConvertedExamData({ 
          ...examData, 
          convertedIndexNumbers: examData.sections.map((_, i) => enToBn((i + 1).toString())) 
        } as any);
        return;
      }

      setIsConverting(true);
      try {
        const enToBn = (num: string) => {
          const map: any = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
          return num.split('').map(c => map[c] || c).join('');
        };

        // Create a deep copy
        const dataToConvert = JSON.parse(JSON.stringify(examData));
        
        const convertStrings = (obj: any): any => {
          if (typeof obj === 'string' && obj.trim().length > 0) {
            if (/^\d+$/.test(obj)) return obj;
            return unicodeToBijoy(obj);
          }
          if (Array.isArray(obj)) {
            return obj.map(item => convertStrings(item));
          }
          if (typeof obj === 'object' && obj !== null) {
            const newObj: any = {};
            for (const key in obj) {
              if (key === 'styleSettings' || key === 'id' || key === 'type') {
                newObj[key] = obj[key];
              } else {
                newObj[key] = convertStrings(obj[key]);
              }
            }
            return newObj;
          }
          return obj;
        };

        const converted = convertStrings(dataToConvert);
        
        // Convert section index numbers
        converted.convertedIndexNumbers = examData.sections.map((_, i) => {
          const bnNum = enToBn((i + 1).toString());
          return unicodeToBijoy(bnNum);
        });

        setConvertedExamData(converted);
      } catch (error) {
        console.error('Data conversion error:', error);
      } finally {
        setIsConverting(false);
      }
    };

    const timeoutId = setTimeout(convertData, 300);
    return () => clearTimeout(timeoutId);
  }, [examData]);

  const handleJsonChange = (val: string) => {
    setJsonInput(val);
    try {
      const parsed = JSON.parse(val);
      setExamData(migrateData(parsed));
      setJsonError(null);
    } catch (e) {
      setJsonError('Invalid JSON format');
    }
  };
 
  const generatePDF = async () => { 
    setIsGenerating(true); 
    try { 
      const response = await fetch('/api/generate-pdf', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(examData), 
      }); 
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'PDF generation failed');
      }
      const blob = await response.blob(); 
      const url = URL.createObjectURL(blob); 
      const a = document.createElement('a'); 
      a.href = url; 
      a.download = `${examData.exam.title || 'exam'}.pdf`; 
      a.click(); 
      URL.revokeObjectURL(url); 
    } catch (error: any) { 
      console.error('PDF generation error:', error); 
      alert(`PDF তৈরি করতে ব্যর্থ হয়েছে: ${error.message}`); 
    } finally { 
      setIsGenerating(false); 
    } 
  }; 
 
  const resetToDefault = () => { 
    if (confirm('সমস্ত ডাটা মুছে যাবে। আপনি কি নিশ্চিত?')) { 
      setExamData(defaultExamData); 
      setJsonInput(JSON.stringify(defaultExamData, null, 2));
    } 
  }; 
 
  return ( 
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans"> 
      <header className="bg-white shadow-sm p-4 border-b sticky top-0 z-50"> 
        <div className="container mx-auto flex justify-between items-center max-w-7xl"> 
          <h1 className="text-xl font-black flex items-center gap-2 text-blue-900">
            <span className="text-3xl">📝</span> পরীক্ষার প্রশ্ন জেনারেটর
          </h1> 
          <div className="flex gap-3"> 
            <button 
              onClick={resetToDefault} 
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-bold text-sm"
            > 
              রিসেট 
            </button> 
            <button 
              onClick={generatePDF} 
              disabled={isGenerating} 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-all font-bold shadow-lg shadow-blue-200 flex items-center gap-2"
            > 
              {isGenerating ? (
                <>
                  <span className="animate-spin">⏳</span> জেনারেট হচ্ছে...
                </>
              ) : (
                <>📥 PDF ডাউনলোড</>
              )} 
            </button> 
          </div> 
        </div> 
      </header> 
 
      <main className="flex-1 container mx-auto p-6 flex flex-col lg:flex-row gap-8 max-w-7xl"> 
        {/* Left Side: Editors */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex bg-white rounded-t-xl border-t border-x border-gray-200 overflow-hidden">
            <button 
              onClick={() => setActiveTab('manual')}
              className={`flex-1 py-3 px-4 font-bold text-sm transition-all ${activeTab === 'manual' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-gray-50 text-gray-400 hover:text-gray-600'}`}
            >
              🛠️ ম্যানুয়াল এডিটর
            </button>
            <button 
              onClick={() => setActiveTab('json')}
              className={`flex-1 py-3 px-4 font-bold text-sm transition-all ${activeTab === 'json' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-gray-50 text-gray-400 hover:text-gray-600'}`}
            >
              💻 JSON এডিটর
            </button>
          </div>

          <div className="flex-1 bg-white border border-gray-200 rounded-b-xl shadow-xl overflow-hidden flex flex-col">
            {activeTab === 'manual' ? (
              <div className="flex-1 overflow-auto p-6 space-y-6 bg-gray-50/50">
                <StyleEditor 
                  styles={examData.styleSettings!} 
                  onUpdate={(styles) => setExamData({ ...examData, styleSettings: styles })} 
                /> 
                <ExamBuilder data={examData} onUpdate={setExamData} />
              </div>
            ) : (
              <div className="flex-1 flex flex-col relative">
                <div className="absolute top-3 right-3 z-10">
                  {jsonError ? (
                    <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
                      ❌ {jsonError}
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                      ✅ Valid JSON
                    </span>
                  )}
                </div>
                <textarea
                  value={jsonInput}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  className="flex-1 p-6 font-mono text-sm outline-none resize-none bg-gray-900 text-blue-300 selection:bg-blue-500/30"
                  spellCheck={false}
                  placeholder="এখানে পরীক্ষার JSON ডাটা পেস্ট করুন..."
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Live Preview */}
        <div className="flex-1 flex flex-col min-w-0 lg:max-w-[50%]">
          <div className="bg-gray-800 rounded-t-xl p-3 flex items-center justify-between border-b border-gray-700">
            <h2 className="text-white font-bold text-sm flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded-full"></span>
              <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span className="ml-2">লাইভ প্রিভিউ (A4)</span>
            </h2>
          </div>
          <div 
            ref={previewContainerRef}
            className="flex-1 bg-gray-200 border-x border-b border-gray-300 rounded-b-xl overflow-auto p-4 shadow-inner flex justify-center"
          >
            <div style={{ 
              width: (examData.styleSettings?.layoutMode === 'landscape-split' ? 297 : 210) * 3.7795 * previewScale, 
              height: 'fit-content',
              transition: 'all 0.3s ease'
            }}>
              <div 
                style={{ 
                  transform: `scale(${previewScale})`, 
                  transformOrigin: 'top left',
                  width: (examData.styleSettings?.layoutMode === 'landscape-split' ? 297 : 210) * 3.7795,
                  opacity: isConverting ? 0.5 : 1,
                  transition: 'opacity 0.2s ease'
                }}
                className="bg-white shadow-2xl transition-transform duration-300 relative"
              >
                {isConverting && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
                    <div className="bg-white p-4 rounded-lg shadow-lg flex items-center gap-3 border border-gray-200">
                      <span className="animate-spin text-2xl">🔄</span>
                      <span className="font-bold text-gray-700">বিজয় কনভার্ট হচ্ছে...</span>
                    </div>
                  </div>
                )}
                <ExamPaper data={convertedExamData} /> 
              </div>
            </div>
          </div> 
        </div> 
      </main> 
    </div> 
  ); 
} 
