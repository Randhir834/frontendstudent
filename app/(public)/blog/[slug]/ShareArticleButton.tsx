'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';

export default function ShareArticleButton({ title, description }: { title: string; description: string }) {
  const [message, setMessage] = useState('');

  async function shareArticle() {
    setMessage('');
    try {
      if (navigator.share) {
        await navigator.share({ title, text: description, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setMessage('Link copied to clipboard.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setMessage('Could not share this article. You can copy the link from the address bar.');
      }
    }
  }

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={shareArticle}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
      >
        <Share2 className="w-5 h-5" />
        Share Article
      </button>
      {message && <p role="status" className="mt-2 text-sm text-gray-600">{message}</p>}
    </div>
  );
}
