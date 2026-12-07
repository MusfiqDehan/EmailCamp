'use client';

import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import { LoadingState } from '@/components/ui/loading-state';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => <LoadingState label="Loading editor…" className="min-h-[16rem] py-8" />,
});

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export default function Editor({ value, onChange, placeholder, id }: EditorProps) {
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      ['link', 'image'],
      ['clean'],
    ],
  };

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'indent',
    'link',
    'image',
  ];

  return (
    <div
      id={id}
      className="editor-wrapper min-w-0 w-full overflow-hidden rounded-lg border border-input bg-card"
    >
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="[&_.ql-container]:min-h-[16rem] [&_.ql-editor]:min-h-[16rem]"
      />
    </div>
  );
}
