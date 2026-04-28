'use client'; 
 
import { useEditor, EditorContent } from '@tiptap/react'; 
import StarterKit from '@tiptap/starter-kit'; 
import Placeholder from '@tiptap/extension-placeholder'; 
import { useState, useEffect } from 'react'; 
 
interface RichTextEditorProps { 
  content: string; 
  onChange: (content: string) => void; 
  placeholder?: string; 
} 
 
function EditorInner({ content, onChange, placeholder = 'লিখুন...' }: RichTextEditorProps) { 
  const editor = useEditor({ 
    extensions: [ 
      StarterKit, 
      Placeholder.configure({ 
        placeholder, 
      }), 
    ], 
    content, 
    immediatelyRender: false, 
    onUpdate: ({ editor }) => { 
      onChange(editor.getHTML()); 
    }, 
  }); 
 
  // Update editor content if it changes externally
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) { 
    return null; 
  } 
 
  return ( 
    <div className="rich-text-editor border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-all"> 
      <div className="flex gap-1 p-2 bg-gray-50 border-b flex-wrap"> 
        <button 
          onClick={() => editor.chain().focus().toggleBold().run()} 
          className={`px-2 py-1 text-sm rounded transition-colors ${editor.isActive('bold') ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-200'}`} 
        > 
          <strong>B</strong> 
        </button> 
        <button 
          onClick={() => editor.chain().focus().toggleItalic().run()} 
          className={`px-2 py-1 text-sm rounded transition-colors ${editor.isActive('italic') ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-200'}`} 
        > 
          <em>I</em> 
        </button> 
        <button 
          onClick={() => editor.chain().focus().toggleBulletList().run()} 
          className={`px-2 py-1 text-sm rounded transition-colors ${editor.isActive('bulletList') ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-200'}`} 
        > 
          • List 
        </button> 
      </div> 
      <div className="p-3 bg-white min-h-[100px]">
        <EditorContent editor={editor} /> 
      </div>
    </div> 
  ); 
} 
 
export default function RichTextEditor(props: RichTextEditorProps) { 
  const [mounted, setMounted] = useState(false); 
 
  useEffect(() => { 
    setMounted(true); 
  }, []); 
 
  if (!mounted) { 
    return <div className="h-[120px] bg-gray-50 border rounded-lg animate-pulse" />; 
  } 
 
  return <EditorInner {...props} />; 
} 
