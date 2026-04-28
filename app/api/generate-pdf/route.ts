import { NextRequest, NextResponse } from 'next/server'; 
import puppeteer from 'puppeteer'; 
import { ExamData, Section } from '@/lib/types'; 
import { unicodeToBijoy } from '@/lib/bijoyConverter';
 
export async function POST(request: NextRequest) { 
  try { 
    const originalExamData: ExamData = await request.json(); 
    const { styleSettings } = originalExamData;
    const isBijoy = styleSettings?.encoding === 'bijoy';
    const layoutMode = styleSettings?.layoutMode || 'portrait-full';

    // Deep copy and convert all strings if Bijoy is selected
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

    const examData = isBijoy ? convertStrings(originalExamData) : originalExamData;
    const { exam, sections } = examData;
    const numberingLang = styleSettings?.numberingLang || 'bn';

    const bnToEn = (num: string) => {
      const map: any = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
      return num.split('').map(c => map[c] || c).join('');
    };

    const enToBn = (num: string) => {
      const map: any = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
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

    // Pre-calculate converted index numbers
    const sectionIndexNumbers = sections.map((_: any, i: number) => {
      const num = (i + 1).toString();
      if (numberingLang === 'en') return num;
      const bnNum = enToBn(num);
      return isBijoy ? unicodeToBijoy(bnNum) : bnNum;
    });

    const t = (text: any) => {
      if (text === undefined || text === null) return '';
      return String(text);
    };

    const subNumbering = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ'];
    const subNumberingEn = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    const subNumberingBijoy = ['k', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
    const getSub = (i: number) => {
      if (numberingLang === 'en') return subNumberingEn[i];
      return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
    };
    const getNumSub = (i: number) => {
      const num = (i + 1).toString();
      if (numberingLang === 'en') return num;
      const bnNum = enToBn(num);
      return isBijoy ? unicodeToBijoy(bnNum) : bnNum;
    };

    const ensureUnit = (val: string | undefined, defaultVal: string) => {
      if (!val) return defaultVal;
      const s = String(val).trim();
      if (/^\d+$/.test(s)) return `${s}mm`;
      return s;
    };

    const generateHTML = () => { 
      const containerStyle = styleSettings ? ` 
        font-family: ${styleSettings.fontFamily}; 
        font-size: ${styleSettings.bodyFontSize}; 
        line-height: ${styleSettings.lineHeight || '1.3'}; 
      ` : ''; 

      const fontFace = styleSettings?.fontFamily.includes('SutonnyMJ') ? `
        @font-face {
          font-family: 'SutonnyMJ';
          src: url('https://cdn.jsdelivr.net/gh/Shujon/fonts/SutonnyMJ.ttf') format('truetype');
        }
      ` : '';

      const renderSection = (section: Section, index: number) => {
        let contentHTML = '';
        switch (section.type) {
          case 'mcq':
            contentHTML = `<div style="margin-left: 10px;">
              ${(section.questions || []).map((q, i) => `
                <div style="margin-bottom: 5px; break-inside: avoid; -webkit-column-break-inside: avoid; page-break-inside: avoid;">
                  <div style="display: flex; gap: 5px;">
                    <span>(${getNumSub(i)})</span>
                    <span style="flex: 1;">${t(q.q)}</span>
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 10px; padding-left: 15px; font-size: 0.9em;">
                    ${(q.options || []).map((opt, j) => `<span style="white-space: nowrap;">${getSub(j)}) ${t(opt)}</span>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>`;
            break;
          case 'fill':
          case 'true-false':
          case 'short':
          case 'long':
          case 'descriptive':
          case 'one-line':
          case 'composition':
          case 'passage':
            contentHTML = `<div style="margin-left: 10px;">
              ${(section.questions || []).map((q, i) => {
                const questionText = q.q || q.stem || (q.parts ? q.parts.map((p: any) => p.q).join(', ') : '') || '';
                return `
                  <div style="display: flex; gap: 5px; margin-bottom: 3px; break-inside: avoid; -webkit-column-break-inside: avoid; page-break-inside: avoid;">
                    <span>(${getSub(i)})</span>
                    <span style="flex: 1;">${t(questionText)}</span>
                  </div>
                `;
              }).join('')}
            </div>`;
            break;
          case 'sentence':
          case 'word':
          case 'translation':
          case 'rearrange':
          case 'number':
          case 'grammar':
            contentHTML = `<div style="margin-left: 10px; display: flex; flex-wrap: wrap; gap: 5px; line-height: 1.4;">
              ${(section.questions || []).map((q, i) => {
                const questionText = q.q || q.stem || '';
                return `
                  <span style="white-space: nowrap;">(${getSub(i)}) ${t(questionText)}${i < section.questions.length - 1 ? ',' : ''}</span>
                `;
              }).join(' ')}
            </div>`;
            break;
          default:
            contentHTML = `<div style="margin-left: 10px;">
              ${(section.questions || []).map((q, i) => {
                const questionText = q.q || q.stem || (q.parts ? q.parts.map((p: any) => p.q).join(', ') : '') || '';
                return `
                  <div style="display: flex; gap: 5px; margin-bottom: 3px; break-inside: avoid; -webkit-column-break-inside: avoid; page-break-inside: avoid;">
                    <span>(${getSub(i)})</span>
                    <span style="flex: 1;">${t(questionText)}</span>
                  </div>
                `;
              }).join('')}
            </div>`;
            break;
          case 'matching':
            contentHTML = (section.questions || []).map(q => `
              <table style="width: 100%; border-collapse: collapse; border: 1px solid #444; margin-top: 3px; margin-bottom: 5px; font-size: 0.9em; break-inside: avoid; -webkit-column-break-inside: avoid; page-break-inside: avoid;">
                <tbody>
                  ${(q.pairs || []).map(pair => `
                    <tr>
                      <td style="border: 1px solid #444; padding: 2px 8px; width: 50%;">${t(pair.left)}</td>
                      <td style="border: 1px solid #444; padding: 2px 8px; width: 50%;">${t(pair.right)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `).join('');
            break;
          case 'creative':
            contentHTML = (section.questions || []).map((q, i) => `
              <div style="margin-bottom: 10px; break-inside: avoid; -webkit-column-break-inside: avoid; page-break-inside: avoid; margin-left: 10px;">
                <div style="margin-bottom: 5px; font-style: italic; font-size: 0.9em;">
                  ${t(q.stem)}
                </div>
                <div style="padding-left: 15px;">
                  ${(q.parts || []).map((part, j) => `
                    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 2px;">
                      <p style="margin: 0; flex: 1;"><span>(${getSub(j)})</span> ${t(part.q)}</p>
                      <span style="font-weight: bold;">${formatMarks(part.marks)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('');
            break;
        }

        const renderFillOptions = () => {
          if (!section.instruction) return '';
          const words = section.instruction.split(',').map(w => w.trim()).filter(w => w.length > 0);
          if (words.length === 0) return '';

          const mid = Math.ceil(words.length / 2);
          const row1 = words.slice(0, mid);
          const row2 = words.slice(mid);

          return `
            <div style="margin-bottom: 10px; margin-top: 5px; width: 100%; max-width: 500px; margin-left: auto; margin-right: auto;">
              <table style="width: 100%; border-collapse: collapse; border: 1px solid black; text-align: center; font-size: 0.9em;">
                <tbody>
                  <tr style="border: 1px solid black;">
                    ${row1.map(w => `<td style="border: 1px solid black; padding: 3px 5px;">${t(w)}</td>`).join('')}
                  </tr>
                  <tr style="border: 1px solid black;">
                    ${row2.map(w => `<td style="border: 1px solid black; padding: 3px 5px;">${t(w)}</td>`).join('')}
                    ${row2.length < row1.length ? `<td style="border: 1px solid black; padding: 3px 5px;"></td>` : ''}
                  </tr>
                </tbody>
              </table>
            </div>
          `;
        };

        return `
          <div style="margin-bottom: 15px; break-inside: auto;">
            <div style="display: flex; justify-content: space-between; gap: 10px; margin-bottom: 5px; font-weight: bold; break-after: avoid; -webkit-column-break-after: avoid; page-break-after: avoid;">
              <span style="flex: 1;">${sectionIndexNumbers[index]}${numberingLang === 'en' ? '.' : '।'} ${t(section.title)}${section.type !== 'fill' && section.instruction ? `<span style="font-weight: normal; font-style: italic; margin-left: 5px;">(${t(section.instruction)})</span>` : ''}</span>
              ${section.totalMarks ? `<span style="white-space: nowrap;">${formatMarks(section.totalMarks)}</span>` : ''}
            </div>
            ${section.type === 'fill' ? renderFillOptions() : ''}
            ${section.passage ? `<div style="margin-bottom: 10px; text-align: justify; line-height: 1.4; padding-left: 15px; font-style: italic;">${t(section.passage)}</div>` : ''}
            ${section.topics && section.topics.length > 0 ? `
              <div style="margin-bottom: 10px; padding-left: 15px; font-weight: bold;">
                ${section.topics.map((topic, i) => `
                  <div style="margin-bottom: 3px;">${section.topics!.length > 1 ? `${i + 1}. ` : ''}${t(topic)}</div>
                `).join('')}
              </div>
            ` : ''}
            ${contentHTML}
          </div>
        `;
      };

      const columnCount = layoutMode.includes('split') ? 2 : 1;
      const mTop = ensureUnit(styleSettings?.marginTop, '10mm');
      const mRight = ensureUnit(styleSettings?.marginRight, '10mm');
      const mBottom = ensureUnit(styleSettings?.marginBottom, '10mm');
      const mLeft = ensureUnit(styleSettings?.marginLeft, '10mm');
 
      return ` 
        <!DOCTYPE html> 
        <html> 
        <head> 
          <meta charset="UTF-8"> 
          <title>${t(exam.title)}</title> 
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet"> 
          <style> 
            ${fontFace}
            @page {
              size: A4 ${layoutMode === 'landscape-split' ? 'landscape' : 'portrait'};
              margin: ${mTop} ${mRight} ${mBottom} ${mLeft};
            }
            body { 
              ${containerStyle}
              margin: 0;
              padding: 0;
              box-sizing: border-box;
              height: auto;
              min-height: initial;
            } 
            p, h2, h3, h4, span, div {
              margin: 0;
              padding: 0;
              line-height: inherit;
            }
            .sections-container {
              column-count: ${columnCount};
              -webkit-column-count: ${columnCount};
              column-gap: 20px;
              -webkit-column-gap: 20px;
              column-fill: auto;
              width: 100%;
              height: auto;
            }
            .header {
              text-align: center;
              margin-bottom: 15px;
              width: 100%;
            }
            .header-meta-top {
              display: flex;
              justify-content: center;
              gap: 30px;
              font-weight: bold;
              margin-top: 5px;
            }
            .header-meta-bottom {
              display: flex;
              justify-content: space-between;
              font-weight: bold;
              font-size: 0.9em;
              margin-top: 10px;
            }
          </style> 
        </head> 
        <body> 
          <div class="header"> 
            ${exam.school ? `<h2 style="margin: 0 0 2px 0; font-size: 1.5em; font-weight: bold;">${t(exam.school)}</h2>` : ''} 
            <h3 style="margin: 0 0 2px 0; font-size: 1.1em; font-weight: bold;">${t(exam.title)}</h3> 
            <div class="header-meta-top">
              <span>${t('শ্রেণি')}: ${t(exam.class)}</span>
              ${exam.subject ? `<span>${t('বিষয়')}: ${t(exam.subject)}</span>` : ''}
            </div>
            <div class="header-meta-bottom"> 
              <span>${t('সময়')}: ${t(exam.time)}</span> 
              <span>${t('পূর্ণমান')}: ${formatMarks(exam.marks)}</span> 
            </div> 
          </div> 
          <div class="sections-container">
            ${sections.map((s, i) => renderSection(s, i)).join('')} 
          </div>
        </body> 
        </html> 
      `; 
    }; 
 
    const html = generateHTML(); 
 
    const browser = await puppeteer.launch({ 
      headless: true, 
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-web-security',
        '--font-render-hinting=none',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ], 
    }); 
    const page = await browser.newPage(); 
    page.setDefaultNavigationTimeout(30000);
    
    // Set viewport based on layout
    const width = layoutMode === 'landscape-split' ? 1123 : 794;
    const height = layoutMode === 'landscape-split' ? 794 : 1123;
    await page.setViewport({ width, height, deviceScaleFactor: 1 });

    await page.setContent(html, { waitUntil: 'domcontentloaded' }); 
    
    // Wait for fonts with a timeout to prevent hanging
    try {
      await page.evaluate(() => document.fonts.ready);
    } catch (e) {
      console.warn('Font loading timed out or failed, proceeding with PDF generation');
    }
    
    const pdf = await page.pdf({ 
      format: 'A4', 
      landscape: layoutMode === 'landscape-split',
      printBackground: true, 
      margin: { 
        top: ensureUnit(styleSettings?.marginTop, '10mm'), 
        right: ensureUnit(styleSettings?.marginRight, '10mm'), 
        bottom: ensureUnit(styleSettings?.marginBottom, '10mm'), 
        left: ensureUnit(styleSettings?.marginLeft, '10mm') 
      }
    }); 
    await browser.close(); 
 
    return new NextResponse(pdf, { 
      status: 200, 
      headers: { 
        'Content-Type': 'application/pdf', 
        'Content-Disposition': `attachment; filename="${encodeURIComponent(exam.title)}.pdf"`, 
      }, 
    }); 
  } catch (error: any) { 
    console.error('PDF generation error:', error); 
    return NextResponse.json({ 
      error: 'Failed to generate PDF', 
      details: error.message,
    }, { status: 500 }); 
  } 
} 
