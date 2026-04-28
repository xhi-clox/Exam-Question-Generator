import { ExamData } from './types'; 

export const defaultExamData: ExamData = { 
  exam: { 
    school: 'মডেল উচ্চ বিদ্যালয়', 
    title: 'অর্ধ-বার্ষিক পরীক্ষা - ২০২৪', 
    class: 'সপ্তম শ্রেণি', 
    subject: 'বিজ্ঞান', 
    time: '৩ ঘণ্টা', 
    marks: 100, 
  }, 
  sections: [ 
    { 
      id: 's1', 
      title: 'সঠিক উত্তরটি বাছাই করে উত্তরপত্রে লিখঃ', 
      type: 'mcq',
      totalMarks: '১ x ১৫ = ১৫',
      questions: [ 
        { id: 'q1', q: 'কোষের শক্তিঘর বলা হয় কোনটিকে?', options: ['ক) নিউক্লিয়াস', 'খ) মাইটোকন্ড্রিয়া', 'গ) সাইটোপ্লাজম', 'ঘ) রাইবোসোম'], marks: 1 }, 
        { id: 'q2', q: 'উদ্ভিদ কোষের প্রধান বৈশিষ্ট্য কোনটি?', options: ['ক) কোষপ্রাচীর', 'খ) সেন্ট্রিওল', 'গ) লাইসোজোম', 'ঘ) প্লাস্টিড'], marks: 1 }, 
      ], 
    }, 
    { 
      id: 's2', 
      title: 'উপযুক্ত শব্দ দিয়ে শূন্যস্থান পূরণ করঃ', 
      type: 'fill',
      totalMarks: '১ x ১০ = ১০',
      questions: [ 
        { id: 'q3', q: 'পৃথিবীর সকল শক্তির উৎস হলো _____________।', marks: 1 }, 
        { id: 'q4', q: 'উদ্ভিদ ও প্রাণীর জীবন প্রক্রিয়া পরিচালনার জন্য _____________ প্রয়োজন।', marks: 1 }, 
      ], 
    }, 
    { 
      id: 's3', 
      title: 'নিচের বাক্যগুলো শুদ্ধ না কি অশুদ্ধ তা লিখঃ', 
      type: 'true-false',
      totalMarks: '১ x ৫ = ৫',
      questions: [ 
        { id: 'q5', q: 'আলো একটি স্বচ্ছ মাধ্যম দিয়ে চলাচল করে।', marks: 1 }, 
        { id: 'q6', q: 'শব্দ চলাচলের জন্য মাধ্যমের প্রয়োজন হয় না।', marks: 1 }, 
      ], 
    }, 
    { 
      id: 's4', 
      title: 'বামপাশের বাক্যাংশের সাথে ডানপাশের বাক্যাংশ মিল করঃ', 
      type: 'matching',
      totalMarks: '১ x ৫ = ৫',
      questions: [ 
        { 
          id: 'q7', 
          pairs: [
            { left: 'সৌরশক্তি', right: 'সূর্য থেকে পাওয়া শক্তি' },
            { left: 'রাসায়নিক শক্তি', right: 'খাদ্যে জমা থাকে' },
            { left: 'গতিশক্তি', right: 'চলমান বস্তুর শক্তি' },
          ],
          marks: 5 
        }, 
      ], 
    }, 
    { 
      id: 's5', 
      title: 'নিচের উদ্দীপকটি পড় এবং প্রশ্নগুলোর উত্তর দাও (সৃজনশীল):', 
      type: 'creative',
      questions: [ 
        { 
          id: 'q8', 
          stem: 'রহিম একটি কাঁচের গ্লাসে পানি নিয়ে তাতে একটি পেন্সিল ডুবিয়ে দেখল। পেন্সিলটি পানির ভেতরে বাঁকা দেখাচ্ছে। তার বন্ধু তাকে জানাল এটি আলোর একটি বিশেষ ধর্মের কারণে হয়।', 
          parts: [
            { q: 'আলোর প্রতিসরণ কাকে বলে?', marks: 1 },
            { q: 'পেন্সিলটি বাঁকা দেখার কারণ ব্যাখ্যা কর।', marks: 2 },
            { q: 'আলোর প্রতিসরণের বাস্তব উদাহরণ দাও।', marks: 3 },
            { q: 'দৈনন্দিন জীবনে আলোর গুরুত্ব বিশ্লেষণ কর।', marks: 4 }
          ],
        }, 
      ], 
    }, 
  ], 
  styleSettings: { 
    fontFamily: "'Noto Sans Bengali', sans-serif", 
    bodyFontSize: '12pt', 
    titleFontSize: '16pt', 
    marginTop: '10mm', 
    marginBottom: '10mm', 
    marginLeft: '10mm', 
    marginRight: '10mm', 
    lineHeight: '1.3', 
    titleAlign: 'center', 
    layoutMode: 'portrait-split',
    encoding: 'unicode'
  }, 
}; 
