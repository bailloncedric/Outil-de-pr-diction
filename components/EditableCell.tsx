import React, { useState, useEffect, useRef } from 'react';

interface EditableCellProps {
  value: number | null;
  onSave: (newValue: number | null) => void;
}

const EditableCell: React.FC<EditableCellProps> = ({ value, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      setInputValue(value !== null ? value.toFixed(2).replace('.', ',') : '');
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing, value]);

  const handleSave = () => {
    setIsEditing(false);
    if (inputValue.trim() === '') {
      if (value !== null) onSave(null);
      return;
    }

    const parsedValue = parseFloat(inputValue.replace(',', '.'));
    if (!isNaN(parsedValue)) {
      if (parsedValue !== value) onSave(parsedValue);
    } else {
        // if input is invalid, do nothing and revert to original value
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const cellClasses = `w-full h-full px-4 py-3 text-center transition-colors cursor-pointer ${
    isEditing ? 'bg-neutral-700' : 
    value === null ? 'text-gray-500 hover:bg-neutral-800' : 
    value >= 0 ? 'bg-green-800/40 text-white hover:bg-green-800/60' : 
    'bg-red-800/40 text-white hover:bg-red-800/60'
  }`;
  
  const inputClasses = `w-full h-full p-0 m-0 text-center bg-transparent border-0 outline-none text-white font-mono`;

  return (
    <div className={cellClasses} onClick={() => !isEditing && setIsEditing(true)}>
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className={inputClasses}
        />
      ) : (
        value !== null ? `${value.toFixed(2).replace('.', ',')}%` : '—'
      )}
    </div>
  );
};

export default EditableCell;
