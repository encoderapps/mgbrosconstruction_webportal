import { useRef } from 'react';
import { Upload } from 'lucide-react';
import Button from './Button';

/** Button that opens a file picker and returns the chosen File. */
export default function FileUploadButton({ onFile, children = 'Upload', accept = '.pdf,.jpg,.jpeg,.png', variant = 'primary', size = 'sm', className, full }) {
  const ref = useRef(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
      <Button variant={variant} size={size} icon={Upload} className={className} full={full} onClick={() => ref.current.click()}>
        {children}
      </Button>
    </>
  );
}
