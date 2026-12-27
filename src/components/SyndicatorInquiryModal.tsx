import React, { useEffect, useState } from 'react';
import { X, Send, CheckCircle, Loader2, Mail } from 'lucide-react';
import { useAuthStore } from '../lib/store';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface SyndicatorInquiryModalProps {
  syndicatorName: string;
  syndicatorSlug?: string;
  dealId?: string;
  dealTitle?: string;
  dealSlug?: string;
  onClose: () => void;
}

export function SyndicatorInquiryModal({
  syndicatorName,
  syndicatorSlug,
  dealId,
  dealTitle,
  dealSlug,
  onClose,
}: SyndicatorInquiryModalProps) {
  const { user, profile } = useAuthStore();
  const [name, setName] = useState(profile?.full_name || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile?.full_name && !name) setName(profile.full_name);
    if ((profile?.email || user?.email) && !email) setEmail(profile?.email || user?.email || '');
  }, [profile, user, name, email]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }

    setSending(true);
    setError('');

    const contextLines = [
      `Syndicator: ${syndicatorName}`,
      syndicatorSlug ? `Profile: https://equitymd.com/syndicators/${syndicatorSlug}` : null,
      dealTitle ? `Deal: ${dealTitle}` : null,
      dealSlug ? `Deal URL: https://equitymd.com/deals/${dealSlug}` : null,
      dealId ? `Deal ID: ${dealId}` : null,
      '',
      message.trim(),
    ].filter((line) => line !== null);

    try {
      const { error: submitError } = await supabase.from('feedback').insert([{
        user_id: user?.id || null,
        name: name.trim(),
        email: email.trim(),
        subject: dealTitle
          ? `Syndicator inquiry: ${syndicatorName} / ${dealTitle}`
          : `Syndicator inquiry: ${syndicatorName}`,
        message: contextLines.join('\n'),
        type: 'question',
      }]);

      if (submitError) throw submitError;

      setSuccess(true);
      toast.success('Your inquiry was sent to EquityMD.');
      setTimeout(() => onClose(), 2500);
    } catch (err: any) {
      console.error('Syndicator inquiry failed:', err);
      setError(err?.message || 'Could not send your inquiry. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Contact {syndicatorName}</h2>
            <p className="text-sm text-gray-500">EquityMD will receive this inquiry and follow up.</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-900 font-semibold">Inquiry sent</p>
            <p className="text-sm text-gray-500 mt-1">The EquityMD team received your message.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={`I'm interested in connecting with ${syndicatorName}.`}
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={sending}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center disabled:opacity-50"
            >
              {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-4 w-4 mr-2" /> Send inquiry</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
