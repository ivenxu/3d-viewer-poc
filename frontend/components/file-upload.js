import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";

export function FileUpload({ onFileLoad, currentFileName, onClearFile }) {
  const handleFileChange = (event) => {
    console.log('File input changed', event.target.files);
    const file = event.target.files[0];
    if (file) {
      console.log('File selected:', file.name, file.type);
      const fileExtension = file.name.split('.').pop().toLowerCase();
      console.log('File extension:', fileExtension);
      
      if (!['stl', 'obj'].includes(fileExtension)) {
        alert('Please select a valid STL or OBJ file.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        console.log('File read complete, calling onFileLoad');
        onFileLoad({
          data: e.target.result,
          name: file.name,
          type: fileExtension
        });
      };
      
      reader.onerror = (e) => {
        console.error('File read error:', e);
      };

      if (fileExtension === 'stl') {
        reader.readAsArrayBuffer(file);
      } else {
        reader.readAsText(file);
      }
    }
  };

  return (
    <div className="flex items-center gap-3 p-4 border rounded-lg bg-background">
      <div className="flex-1">
        <input
          type="file"
          accept=".stl,.obj"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="cursor-pointer block w-full"
        >
          <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 w-full gap-2">
            <Upload className="h-4 w-4" />
            {currentFileName ? 'Change File' : 'Upload STL/OBJ File'}
          </div>
        </label>
      </div>
      
      {currentFileName && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground font-medium">
            {currentFileName}
          </span>
          <button
            onClick={onClearFile}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium hover:bg-accent hover:text-accent-foreground h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
