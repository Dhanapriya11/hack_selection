import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Html5Qrcode } from 'html5-qrcode';
import { CheckCircle2, XCircle, AlertCircle, ScanLine, User2 } from 'lucide-react';
import api from '../../api/axios';

const ResultCard = ({ result }) => {
  const configs = {
    success: { border: 'border-emerald-400/30', bg: 'bg-emerald-400/8',   icon: CheckCircle2, iconClass: 'text-emerald-400' },
    warning: { border: 'border-amber-400/30',   bg: 'bg-amber-400/8',    icon: AlertCircle,  iconClass: 'text-amber-400'   },
    error:   { border: 'border-rose-400/30',    bg: 'bg-rose-400/8',     icon: XCircle,      iconClass: 'text-rose-400'    },
  };
  const { border, bg, icon: Icon, iconClass } = configs[result.type] || configs.error;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`rounded-2xl border ${border} ${bg} p-5 flex gap-4 items-start`}
    >
      <div className={`rounded-xl p-2.5 bg-white/5 shrink-0 ${iconClass}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="font-semibold text-sm">{result.message}</p>
        {result.ticket?.userId?.name && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <User2 size={12} />
            Attendee: <span className="text-slate-200">{result.ticket.userId.name}</span>
          </div>
        )}
        {result.ticket?.eventId?.title && (
          <p className="mt-1 text-xs text-slate-500">Event: {result.ticket.eventId.title}</p>
        )}
      </div>
    </motion.div>
  );
};

const QrScannerPage = () => {
  const scannerRef = useRef(null);
  const lastDecodeRef = useRef({ text: '', at: 0 });
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const isSecure = window.isSecureContext || ['localhost', '127.0.0.1'].includes(window.location.hostname);

  const extractTicketId = (decodedText) => {
    // 1) JSON payload (older QR format)
    try {
      const parsed = JSON.parse(decodedText);
      if (parsed?.ticketId) return parsed.ticketId;
    } catch {
      // ignore
    }

    // 2) URL payload (new QR format)
    try {
      const url = new URL(decodedText);
      const fromQuery = url.searchParams.get('ticketId');
      if (fromQuery) return fromQuery;

      const parts = url.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => p === 'check-in');
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];

      return parts[parts.length - 1] || decodedText;
    } catch {
      // 3) plain text ticket id
      return decodedText;
    }
  };

  const verifyDecodedPayload = async (decodedText) => {
    const now = Date.now();
    if (lastDecodeRef.current.text === decodedText && now - lastDecodeRef.current.at < 1600) {
      return;
    }
    lastDecodeRef.current = { text: decodedText, at: now };

    try {
      const ticketId = extractTicketId(decodedText);

      const { data } = await api.post('/tickets/check-in', { ticketId });
      setResult({ type: data.success ? 'success' : 'warning', message: data.message, ticket: data.ticket });
      toast[data.success ? 'success' : 'error'](data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Scan verify failed';
      setResult({ type: 'error', message: msg });
      toast.error(msg);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setStarting(true);
    try {
      if (!isSecure) {
        throw new Error('Camera works only on HTTPS or localhost. Open app using localhost.');
      }

      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('reader');
      }

      const cameras = await Html5Qrcode.getCameras();
      if (!cameras?.length) {
        throw new Error('No camera found on this device.');
      }

      const preferred =
        cameras.find((c) => /back|rear|environment/i.test(c.label)) || cameras[0];

      await scannerRef.current.start(
        preferred.id,
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.333,
        },
        (decodedText) => verifyDecodedPayload(decodedText),
        () => {}
      );

      setScanning(true);
      toast.success('Camera started');
    } catch (err) {
      const msg = err?.message || 'Unable to start camera';
      setCameraError(msg);
      toast.error(msg);
      setScanning(false);
    } finally {
      setStarting(false);
    }
  };

  const stopCamera = async () => {
    try {
      if (scannerRef.current) {
        await scannerRef.current.stop();
      }
    } catch {
      // no-op
    } finally {
      setScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => null);
        scannerRef.current.clear().catch(() => null);
      }
    };
  }, []);

  return (
    <section className="space-y-6 max-w-xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">QR Scanner</h1>
        <p className="text-sm text-slate-400 mt-0.5">Point camera at an attendee's ticket QR code</p>
      </div>

      {/* scanner frame */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className={`rounded-xl p-2.5 ${scanning ? 'bg-cyan-400/10' : 'bg-slate-400/10'}`}>
            <ScanLine size={16} className={scanning ? 'text-cyan-400 animate-pulse' : 'text-slate-400'} />
          </div>
          <span className="text-sm font-medium">
            {scanning ? 'Scanning…' : (starting ? 'Starting camera…' : 'Camera is off')}
          </span>
        </div>

        {/* custom scanner frame overlay */}
        <div className="relative rounded-xl overflow-hidden bg-black/40 min-h-[280px]">
          <div id="reader" className="rounded-xl overflow-hidden [&_video]:rounded-xl" />
          {/* corner brackets */}
          <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-cyan-400 rounded-tl-lg pointer-events-none" />
          <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-cyan-400 rounded-tr-lg pointer-events-none" />
          <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-cyan-400 rounded-bl-lg pointer-events-none" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-cyan-400 rounded-br-lg pointer-events-none" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {!scanning ? (
            <button
              onClick={startCamera}
              disabled={starting}
              className="btn-primary px-4 py-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {starting ? 'Starting…' : 'Enable Camera'}
            </button>
          ) : (
            <button onClick={stopCamera} className="btn-ghost px-4 py-2">
              Stop Camera
            </button>
          )}
        </div>

        {cameraError && (
          <p className="text-xs text-rose-300 mt-3">{cameraError}</p>
        )}
      </div>

      {/* scan result */}
      <AnimatePresence>
        {result && <ResultCard key={result.message} result={result} />}
      </AnimatePresence>

      {/* reset */}
      {result && (
        <button
          onClick={() => setResult(null)}
          className="btn-ghost w-full py-3 text-sm"
        >
          Clear Result
        </button>
      )}
    </section>
  );
};

export default QrScannerPage;
