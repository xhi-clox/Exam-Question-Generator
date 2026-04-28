'use client'; 
 
import { useState } from 'react'; 
import { ExamData, Section, QuestionType } from '@/lib/types'; 
import { v4 as uuidv4 } from 'uuid'; 
import { FiPlus, FiTrash2, FiChevronDown, FiChevronUp } from 'react-icons/fi'; 
 
interface ExamBuilderProps { 
  data: ExamData; 
  onUpdate: (data: ExamData) => void; 
} 
 
export default function ExamBuilder({ data, onUpdate }: ExamBuilderProps) { 
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({}); 
 
  const updateMetadata = (field: keyof ExamData['exam'], value: string | number) => { 
    onUpdate({ 
      ...data, 
      exam: { ...data.exam, [field]: value }, 
    }); 
  }; 
 
  const toggleSection = (id: string) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const addSection = (type: QuestionType = 'descriptive') => { 
    const newSection: Section = { 
      id: uuidv4(), 
      title: 'নতুন বিভাগ', 
      type,
      questions: [], 
    }; 
    onUpdate({ 
      ...data, 
      sections: [...data.sections, newSection], 
    }); 
    setExpandedSections(prev => ({ ...prev, [newSection.id]: true }));
  }; 
 
  const updateSection = (id: string, updates: Partial<Section>) => { 
    onUpdate({ 
      ...data, 
      sections: data.sections.map((s) => (s.id === id ? { ...s, ...updates } : s)), 
    }); 
  }; 
 
  const deleteSection = (id: string) => { 
    onUpdate({ 
      ...data, 
      sections: data.sections.filter((s) => s.id !== id), 
    }); 
  }; 
 
  const addQuestion = (sectionId: string, type: QuestionType) => { 
    let newQuestion: any = { id: uuidv4(), marks: 1 };
    
    if (type === 'mcq') {
      newQuestion = { ...newQuestion, q: 'নতুন প্রশ্ন?', options: ['ক) ', 'খ) ', 'গ) ', 'ঘ) '] };
    } else if (type === 'creative') {
      newQuestion = { ...newQuestion, stem: 'উদ্দীপক এখানে লিখুন...', parts: ['ক) ', 'খ) ', 'গ) ', 'ঘ) '] };
    } else if (type === 'matching') {
      newQuestion = { ...newQuestion, pairs: [{ left: '', right: '' }] };
    } else {
      newQuestion = { ...newQuestion, q: 'নতুন প্রশ্ন?' };
    }

    onUpdate({ 
      ...data, 
      sections: data.sections.map((s) => 
        s.id === sectionId ? { ...s, questions: [...s.questions, newQuestion] } : s 
      ), 
    }); 
  }; 
 
  const updateQuestion = (sectionId: string, questionId: string, updates: any) => { 
    onUpdate({ 
      ...data, 
      sections: data.sections.map((s) => 
        s.id === sectionId 
          ? { 
              ...s, 
              questions: s.questions.map((q) => (q.id === questionId ? { ...q, ...updates } : q)), 
            } 
          : s 
      ), 
    }); 
  }; 
 
  const deleteQuestion = (sectionId: string, questionId: string) => { 
    onUpdate({ 
      ...data, 
      sections: data.sections.map((s) => 
        s.id === sectionId ? { ...s, questions: s.questions.filter((q) => q.id !== questionId) } : s 
      ), 
    }); 
  }; 

  return ( 
    <div className="space-y-6"> 
      {/* Metadata Editor */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"> 
        <h3 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2">
          <span className="text-xl">📝</span> পরীক্ষার তথ্য
        </h3> 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> 
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">বিদ্যালয়ের নাম</label>
            <input 
              type="text" 
              value={data.exam.school || ''} 
              onChange={(e) => updateMetadata('school', e.target.value)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">পরীক্ষার নাম</label>
            <input 
              type="text" 
              value={data.exam.title} 
              onChange={(e) => updateMetadata('title', e.target.value)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">শ্রেণি</label>
            <input 
              type="text" 
              value={data.exam.class} 
              onChange={(e) => updateMetadata('class', e.target.value)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">বিষয়</label>
            <input 
              type="text" 
              value={data.exam.subject || ''} 
              onChange={(e) => updateMetadata('subject', e.target.value)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">সময়</label>
            <input 
              type="text" 
              value={data.exam.time} 
              onChange={(e) => updateMetadata('time', e.target.value)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-600">পূর্ণমান</label>
            <input 
              type="number" 
              value={data.exam.marks} 
              onChange={(e) => updateMetadata('marks', parseInt(e.target.value) || 0)} 
              className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" 
            /> 
          </div>
        </div> 
      </div> 
 
      {/* Sections Editor */}
      <div className="space-y-4">
        {(data.sections || []).map((section, sIndex) => (
          <div key={section.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div 
              className="p-4 bg-gray-50 border-b flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => toggleSection(section.id)}
            >
              <div className="flex items-center gap-3">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                  {sIndex + 1}
                </span>
                <input 
                  type="text" 
                  value={section.title} 
                  onChange={(e) => {
                    e.stopPropagation();
                    updateSection(section.id, { title: e.target.value });
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="font-bold bg-transparent border-none focus:ring-0 text-gray-800 min-w-[200px]"
                />
                <span className="text-xs px-2 py-1 bg-gray-200 rounded text-gray-600 uppercase font-bold">
                  {section.type}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSection(section.id);
                  }}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <FiTrash2 />
                </button>
                {expandedSections[section.id] ? <FiChevronUp /> : <FiChevronDown />}
              </div>
            </div>

            {expandedSections[section.id] && (
              <div className="p-4 space-y-6">
                <div className="flex gap-4 items-center mb-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">বিভাগ টাইপ</label>
                    <select 
                      value={section.type}
                      onChange={(e) => updateSection(section.id, { type: e.target.value as QuestionType })}
                      className="w-full p-2 border rounded-lg bg-white text-sm"
                    >
                      <option value="mcq">MCQ (বহুনির্বাচনী)</option>
                      <option value="creative">Creative (সৃজনশীল)</option>
                      <option value="matching">Matching (মিলকরণ)</option>
                      <option value="fill">Fill in blanks (শূন্যস্থান)</option>
                      <option value="short">Short (সংক্ষিপ্ত)</option>
                      <option value="descriptive">Descriptive (বর্ণনামূলক)</option>
                      <option value="sentence">Sentence (বাক্য গঠন)</option>
                      <option value="word">Word (শব্দার্থ)</option>
                      <option value="translation">Translation (অনুবাদ)</option>
                      <option value="rearrange">Rearrange (পুনরায় সাজানো)</option>
                      <option value="number">Number (সংখ্যা)</option>
                      <option value="grammar">Grammar (ব্যাকরণ)</option>
                      <option value="composition">Composition (রচনা)</option>
                      <option value="passage">Passage (অনুচ্ছেদ)</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">নির্দেশনা (ঐচ্ছিক)</label>
                    <input 
                      type="text"
                      value={section.instruction || ''}
                      onChange={(e) => updateSection(section.id, { instruction: e.target.value })}
                      placeholder="যেমন: যেকোন ১০টি উত্তর দাও"
                      className="w-full p-2 border rounded-lg bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">প্যাসেজ/উদ্দীপক (ঐচ্ছিক)</label>
                  <textarea 
                    value={section.passage || ''}
                    onChange={(e) => updateSection(section.id, { passage: e.target.value })}
                    placeholder="প্যাসেজ বা উদ্দীপক এখানে লিখুন..."
                    className="w-full p-2 border rounded-lg bg-white text-sm min-h-[60px]"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">টপিক/রচনা বিষয় (ঐচ্ছিক)</label>
                  <div className="space-y-2">
                    {(section.topics || []).map((topic, i) => (
                      <div key={i} className="flex gap-2">
                        <input 
                          type="text"
                          value={topic}
                          onChange={(e) => {
                            const newTopics = [...(section.topics || [])];
                            newTopics[i] = e.target.value;
                            updateSection(section.id, { topics: newTopics });
                          }}
                          className="flex-1 p-2 border rounded-lg bg-white text-sm"
                          placeholder={`টপিক ${i + 1}`}
                        />
                        <button 
                          onClick={() => {
                            const newTopics = section.topics?.filter((_, idx) => idx !== i);
                            updateSection(section.id, { topics: newTopics });
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 rounded"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => updateSection(section.id, { topics: [...(section.topics || []), ''] })}
                      className="text-xs text-blue-600 font-bold hover:underline"
                    >
                      + নতুন টপিক যোগ করুন
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {(section.questions || []).map((q, qIndex) => (
                    <div key={q.id} className="p-4 border rounded-lg bg-gray-50 relative group">
                      <button 
                        onClick={() => deleteQuestion(section.id, q.id)}
                        className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiTrash2 size={14} />
                      </button>

                      {section.type === 'mcq' ? (
                        <div className="space-y-3">
                          <input 
                            value={q.q}
                            onChange={(e) => updateQuestion(section.id, q.id, { q: e.target.value })}
                            className="w-full p-2 border rounded font-medium"
                            placeholder="প্রশ্ন লিখুন..."
                          />
                          <div className="grid grid-cols-2 gap-2">
                            {q.options.map((opt: string, oIndex: number) => (
                              <input 
                                key={oIndex}
                                value={opt}
                                onChange={(e) => {
                                  const newOptions = [...q.options];
                                  newOptions[oIndex] = e.target.value;
                                  updateQuestion(section.id, q.id, { options: newOptions });
                                }}
                                className="p-2 border rounded text-sm bg-white"
                                placeholder={`অপশন ${oIndex + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      ) : section.type === 'creative' ? (
                        <div className="space-y-3">
                          <textarea 
                            value={q.stem}
                            onChange={(e) => updateQuestion(section.id, q.id, { stem: e.target.value })}
                            className="w-full p-2 border rounded text-sm min-h-[80px]"
                            placeholder="উদ্দীপক লিখুন..."
                          />
                          <div className="space-y-2">
                            {q.parts.map((part: string, pIndex: number) => (
                              <div key={pIndex} className="flex gap-2 items-center">
                                <span className="text-xs font-bold text-gray-400">{String.fromCharCode(2406 + pIndex)}</span>
                                <input 
                                  value={part}
                                  onChange={(e) => {
                                    const newParts = [...q.parts];
                                    newParts[pIndex] = e.target.value;
                                    updateQuestion(section.id, q.id, { parts: newParts });
                                  }}
                                  className="flex-1 p-2 border rounded text-sm bg-white"
                                  placeholder={`অংশ ${pIndex + 1}`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : section.type === 'matching' ? (
                        <div className="space-y-3">
                          {q.pairs.map((pair: any, pIndex: number) => (
                            <div key={pIndex} className="flex gap-2">
                              <input 
                                value={pair.left}
                                onChange={(e) => {
                                  const newPairs = [...q.pairs];
                                  newPairs[pIndex].left = e.target.value;
                                  updateQuestion(section.id, q.id, { pairs: newPairs });
                                }}
                                className="flex-1 p-2 border rounded text-sm bg-white"
                                placeholder="বামপাশ"
                              />
                              <input 
                                value={pair.right}
                                onChange={(e) => {
                                  const newPairs = [...q.pairs];
                                  newPairs[pIndex].right = e.target.value;
                                  updateQuestion(section.id, q.id, { pairs: newPairs });
                                }}
                                className="flex-1 p-2 border rounded text-sm bg-white"
                                placeholder="ডানপাশ"
                              />
                              <button 
                                onClick={() => {
                                  const newPairs = q.pairs.filter((_: any, i: number) => i !== pIndex);
                                  updateQuestion(section.id, q.id, { pairs: newPairs });
                                }}
                                className="p-2 text-gray-400 hover:text-red-500"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          ))}
                          <button 
                            onClick={() => updateQuestion(section.id, q.id, { pairs: [...q.pairs, { left: '', right: '' }] })}
                            className="text-xs text-blue-600 font-bold hover:underline"
                          >
                            + নতুন রো যোগ করুন
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-4">
                          <input 
                            value={q.q}
                            onChange={(e) => updateQuestion(section.id, q.id, { q: e.target.value })}
                            className="flex-1 p-2 border rounded font-medium"
                            placeholder="প্রশ্ন লিখুন..."
                          />
                          <div className="w-20">
                            <input 
                              type="number"
                              value={q.marks}
                              onChange={(e) => updateQuestion(section.id, q.id, { marks: parseInt(e.target.value) || 0 })}
                              className="w-full p-2 border rounded text-center text-sm"
                              placeholder="মান"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => addQuestion(section.id, section.type)}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-all flex items-center justify-center gap-2 font-medium"
                >
                  <FiPlus /> নতুন প্রশ্ন যোগ করুন
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => addSection('mcq')}
          className="flex-1 py-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-bold flex flex-col items-center gap-1 group"
        >
          <span className="text-2xl group-hover:scale-110 transition-transform">➕</span>
          <span>MCQ বিভাগ</span>
        </button>
        <button 
          onClick={() => addSection('creative')}
          className="flex-1 py-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-bold flex flex-col items-center gap-1 group"
        >
          <span className="text-2xl group-hover:scale-110 transition-transform">➕</span>
          <span>সৃজনশীল বিভাগ</span>
        </button>
        <button 
          onClick={() => addSection('descriptive')}
          className="flex-1 py-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-bold flex flex-col items-center gap-1 group"
        >
          <span className="text-2xl group-hover:scale-110 transition-transform">➕</span>
          <span>সাধারণ বিভাগ</span>
        </button>
      </div>
    </div> 
  ); 
} 
