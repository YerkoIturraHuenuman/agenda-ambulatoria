'use client';

import { useEffect, useState } from 'react';
import { SEARCH_DELAY_MS } from '@/constants/search.constants';

export function useSearch(initial = '') {
  const [text, setText] = useState(initial);
  const [term, setTerm] = useState(initial.trim());

  useEffect(() => {
    const id = setTimeout(() => setTerm(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(id);
  }, [text]);

  return {
    text,
    term,
    change: setText,
    clear: () => {
      setText('');
      setTerm('');
    },
  };
}
