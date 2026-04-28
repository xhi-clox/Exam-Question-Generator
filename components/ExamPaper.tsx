'use client'; 

import { ExamData, LayoutMode } from '@/lib/types'; 
import { SectionRenderer } from './SectionRenderers';
import { unicodeToBijoy } from '@/lib/bijoyConverter';

interface ExamPaperProps { 
  data: ExamData; 
} 

export default function ExamPaper({ data }: ExamPaperProps) { 
  if (!data || !data.exam) return null;

  const { exam, sections, styleSettings } = data; 
  const isBijoy = styleSettings?.encoding === 'bijoy';
  const layoutMode: LayoutMode = styleSettings?.layoutMode || 'portrait-full';
  const numberingLang = styleSettings?.numberingLang || 'bn';

  const bnToEn = (num: string) => {
    const map: any = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return num.split('').map(c => map[c] || c).join('');
  };

  const formatMarks = (marks: string | number) => {
    const marksStr = marks.toString();
    let formatted = numberingLang === 'en' ? bnToEn(marksStr) : marksStr;
    if (isBijoy && numberingLang !== 'en') {
      return unicodeToBijoy(formatted);
    }
    return formatted;
  };

  const t = (text: string | undefined) => {
    return text || '';
  };

  const containerStyle = styleSettings ? { 
    fontFamily: styleSettings.fontFamily, 
    fontSize: styleSettings.bodyFontSize, 
    lineHeight: styleSettings.lineHeight || '1.3', 
    paddingTop: styleSettings.marginTop || '10mm', 
    paddingBottom: styleSettings.marginBottom || '10mm', 
    paddingLeft: styleSettings.marginLeft || '10mm', 
    paddingRight: styleSettings.marginRight || '10mm', 
  } : { padding: '10mm' }; 

  // Helper to determine paper dimensions based on layout mode
  const getPaperSize = () => {
    switch (layoutMode) {
      case 'landscape-split':
        return 'w-[297mm] min-h-[210mm]';
      case 'portrait-split':
      case 'portrait-full':
      default:
        return 'w-[210mm] min-h-[297mm]';
    }
  };

  const getColumnCount = () => {
    return layoutMode.includes('split') ? 2 : 1;
  };

  return ( 
    <div style={containerStyle} className={`exam-paper bg-white text-black shadow-none print:shadow-none print:p-0 ${getPaperSize()}`}> 
      {/* Header Format */}
      <div className="header-wrapper mb-4 w-full text-center">
        {exam.school && <h2 className="school-name text-2xl font-bold leading-tight mb-1">{t(exam.school)}</h2>}
        <h3 className="exam-title text-lg font-bold leading-tight mb-1">{t(exam.title)}</h3>
        <div className="flex justify-center gap-6 font-bold mb-1">
          <span>{t(numberingLang === 'en' ? 'Class' : 'শ্রেণি')}: {t(exam.class)}</span>
          {exam.subject && <span>{t(numberingLang === 'en' ? 'Subject' : 'বিষয়')}: {t(exam.subject)}</span>}
        </div>
        <div className="flex justify-between items-end font-bold text-sm mt-1">
          <span>{t(numberingLang === 'en' ? 'Time' : 'সময়')}: {t(exam.time)}</span>
          <span>{t(numberingLang === 'en' ? 'Full Marks' : 'পূর্ণমান')}: {formatMarks(exam.marks)}</span>
        </div>
      </div>

      {/* Sections Layout */}
      <div style={{ 
        columnCount: getColumnCount(), 
        columnGap: '20px', 
        columnFill: 'auto', 
        width: '100%',
        height: 'auto'
      }}>
        {sections.map((section, index) => ( 
          <SectionRenderer 
            key={section.id} 
            section={section} 
            index={index} 
            isBijoy={isBijoy} 
            convertedIndex={data.convertedIndexNumbers?.[index]}
            numberingLang={numberingLang}
          />
        ))} 
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: ${layoutMode === 'landscape-split' ? 'A4 landscape' : 'A4 portrait'};
            margin: ${styleSettings?.marginTop || '10mm'} ${styleSettings?.marginRight || '10mm'} ${styleSettings?.marginBottom || '10mm'} ${styleSettings?.marginLeft || '10mm'};
          }
          body {
            background-color: white !important;
          }
          .exam-paper {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
        }
        .exam-paper {
          box-sizing: border-box;
          word-wrap: break-word;
          height: auto !important;
        }
        .exam-paper table {
          border-collapse: collapse;
        }
        .exam-paper p, .exam-paper h2, .exam-paper h3, .exam-paper h4, .exam-paper span, .exam-paper div {
          margin: 0;
          padding: 0;
          line-height: inherit;
        }
        .header-wrapper h2, .header-wrapper h3 {
          width: 100%;
          display: block;
        }
      `}</style>
    </div> 
  ); 
} 
