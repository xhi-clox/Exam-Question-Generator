import { MCQQuestion, CreativeQuestion, SimpleQuestion, MatchingQuestion, Section } from '../lib/types';
import { unicodeToBijoy } from '../lib/bijoyConverter';

const subNumbering = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ'];
const subNumberingEn = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const subNumberingBijoy = ['k', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];

const bnToEn = (num: string) => {
  const map: any = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  return num.split('').map(c => map[c] || c).join('');
};

const enToBn = (num: string) => {
  const map: any = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
  return num.split('').map(c => map[c] || c).join('');
};

const formatMarks = (marks: string | number, numberingLang: 'bn' | 'en' | undefined, isBijoy: boolean | undefined) => {
  const marksStr = marks.toString();
  let formatted = numberingLang === 'en' ? bnToEn(marksStr) : marksStr;
  if (isBijoy && numberingLang !== 'en') {
    return unicodeToBijoy(formatted);
  }
  return formatted;
};

export const MCQSection = ({ questions = [], isBijoy, numberingLang }: { questions: MCQQuestion[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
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

  return (
    <div className="space-y-1">
      {questions.map((q, i) => (
        <div key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="mb-[5px]">
          <div className="flex gap-1">
            <span className="whitespace-nowrap">({getNumSub(i)})</span>
            <span className="flex-1">{t(q.q)}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 pl-6 text-sm">
            {q.options.map((opt, j) => (
              <span key={j} className="whitespace-nowrap">{getSub(j)}) {t(opt)}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const FillSection = ({ questions = [], isBijoy, numberingLang }: { questions: SimpleQuestion[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  const getSub = (i: number) => {
    if (numberingLang === 'en') return subNumberingEn[i];
    return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
  };
  return (
    <div className="space-y-1">
      {questions.map((q, i) => (
        <div key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="flex gap-1 mb-[3px]">
          <span className="whitespace-nowrap">({getSub(i)})</span>
          <span className="flex-1">{t(q.q)}</span>
        </div>
      ))}
    </div>
  );
};

export const TrueFalseSection = ({ questions = [], isBijoy, numberingLang }: { questions: SimpleQuestion[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  const getSub = (i: number) => {
    if (numberingLang === 'en') return subNumberingEn[i];
    return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
  };
  return (
    <div className="space-y-1">
      {questions.map((q, i) => (
        <div key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="flex gap-1 mb-[3px]">
          <span className="whitespace-nowrap">({getSub(i)})</span>
          <span className="flex-1">{t(q.q)}</span>
        </div>
      ))}
    </div>
  );
};

export const MatchSection = ({ questions = [], isBijoy }: { questions: MatchingQuestion[], isBijoy?: boolean }) => {
  const t = (text: string) => text;
  return (
    <div className="space-y-2">
      {questions.map((q, i) => (
        <table key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="w-full border-collapse border border-gray-400 text-sm mb-[5px]">
          <tbody>
            {q.pairs.map((pair, j) => (
              <tr key={j}>
                <td className="border border-gray-400 px-2 py-0.5 w-1/2">{t(pair.left)}</td>
                <td className="border border-gray-400 px-2 py-0.5 w-1/2">{t(pair.right)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
};

export const CreativeSection = ({ questions = [], isBijoy, numberingLang }: { questions: CreativeQuestion[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  const getSub = (i: number) => {
    if (numberingLang === 'en') return subNumberingEn[i];
    return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
  };
  return (
    <div className="space-y-2">
      {questions.map((q, i) => (
        <div key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="mb-[10px]">
          <div className="mb-[5px] italic text-[0.9em]">
            {t(q.stem)}
          </div>
          <div className="space-y-0.5 pl-4">
            {q.parts.map((part, j) => (
              <div key={j} className="flex justify-between items-start gap-2">
                <p className="flex-1">
                  <span>({getSub(j)})</span> {t(part.q)}
                </p>
                <span className="font-bold whitespace-nowrap">{formatMarks(part.marks, numberingLang, isBijoy)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const CommaListSection = ({ questions = [], isBijoy, numberingLang }: { questions: any[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  const getSub = (i: number) => {
    if (numberingLang === 'en') return subNumberingEn[i];
    return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
  };

  return (
    <div className="flex flex-wrap gap-x-2 gap-y-1 leading-relaxed">
      {questions.map((q, i) => {
        const questionText = q.q || q.stem || '';
        return (
          <span key={q.id || i} className="whitespace-nowrap">
            ({getSub(i)}) {t(questionText)}{i < questions.length - 1 ? ',' : ''}
          </span>
        );
      })}
    </div>
  );
};

export const SimpleSection = ({ questions = [], isBijoy, numberingLang }: { questions: any[], isBijoy?: boolean, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  const getSub = (i: number) => {
    if (numberingLang === 'en') return subNumberingEn[i];
    return isBijoy ? subNumberingBijoy[i] : subNumbering[i];
  };
  return (
    <div className="space-y-1">
      {questions.map((q, i) => {
        const questionText = q.q || q.stem || (q.parts ? q.parts.map((p: any) => p.q).join(', ') : '') || '';
        return (
          <div key={q.id || i} style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }} className="flex gap-1 mb-[3px]">
            <span className="whitespace-nowrap">({getSub(i)})</span>
            <span className="flex-1">{t(questionText)}</span>
          </div>
        );
      })}
    </div>
  );
};

export const SectionRenderer = ({ section, index, isBijoy, convertedIndex, numberingLang }: { section: Section, index: number, isBijoy?: boolean, convertedIndex?: string, numberingLang?: 'bn' | 'en' }) => {
  const t = (text: string) => text;
  
  const renderFillOptions = () => {
    if (!section.instruction) return null;
    const words = section.instruction.split(',').map(w => w.trim()).filter(w => w.length > 0);
    if (words.length === 0) return null;

    const mid = Math.ceil(words.length / 2);
    const row1 = words.slice(0, mid);
    const row2 = words.slice(mid);

    return (
      <div className="mb-4 mt-2 max-w-2xl mx-auto">
        <table className="w-full border-collapse border border-black text-center text-sm">
          <tbody>
            <tr className="border border-black">
              {row1.map((w, i) => (
                <td key={i} className="border border-black px-2 py-1">{t(w)}</td>
              ))}
            </tr>
            <tr className="border border-black">
              {row2.map((w, i) => (
                <td key={i} className="border border-black px-2 py-1">{t(w)}</td>
              ))}
              {row2.length < row1.length && (
                <td className="border border-black px-2 py-1"></td>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  const renderContent = () => {
    switch (section.type) {
      case 'mcq':
        return <MCQSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      case 'fill':
        return <FillSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      case 'true-false':
        return <TrueFalseSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      case 'matching':
        return <MatchSection questions={section.questions} isBijoy={isBijoy} />;
      case 'creative':
        return <CreativeSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      case 'short':
      case 'long':
      case 'descriptive':
      case 'one-line':
      case 'composition':
      case 'passage':
        return <SimpleSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      case 'sentence':
      case 'word':
      case 'translation':
      case 'rearrange':
      case 'number':
      case 'grammar':
        return <CommaListSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
      default:
        return <SimpleSection questions={section.questions} isBijoy={isBijoy} numberingLang={numberingLang} />;
    }
  };

  return (
    <div className="mb-[15px] last:mb-0">
      <div style={{ breakAfter: 'avoid', pageBreakAfter: 'avoid' }} className="flex justify-between items-start gap-4 mb-[5px]">
        <h4 className="font-bold flex-1 leading-tight">
          {convertedIndex || (numberingLang === 'en' ? (index + 1).toString() : enToBn((index + 1).toString()))}{numberingLang === 'en' ? '.' : '।'} {t(section.title)}
          {section.type !== 'fill' && section.instruction && <span className="font-normal italic ml-2">({t(section.instruction)})</span>}
        </h4>
        {section.totalMarks && <span className="font-bold whitespace-nowrap">{formatMarks(section.totalMarks, numberingLang, isBijoy)}</span>}
      </div>
      {section.type === 'fill' && renderFillOptions()}
      {section.passage && (
        <div className="mb-3 text-justify leading-relaxed whitespace-pre-wrap pl-4 italic">
          {t(section.passage)}
        </div>
      )}
      {section.topics && section.topics.length > 0 && (
        <div className="mb-3 pl-4 font-bold">
          {section.topics.map((topic, i) => (
            <div key={i} className="mb-1">
              {section.topics!.length > 1 ? `${i + 1}. ` : ''}{t(topic)}
            </div>
          ))}
        </div>
      )}
      <div className="pl-4">
        {renderContent()}
      </div>
    </div>
  );
};
