'use client'

import { useRef, useState, useCallback } from 'react'
import { X, Camera, Upload, Loader2 } from 'lucide-react'

interface Props {
  onResult: (data: { amount?: number; merchant?: string; date?: string }) => void
  onClose: () => void
}

type Status = 'idle' | 'processing' | 'done' | 'error'

export default function ReceiptScanner({ onResult, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [cameraActive, setCameraActive] = useState(false)

  async function processImage(imageData: string) {
    setStatus('processing')
    setMessage('Reading receipt...')
    try {
      const Tesseract = (await import('tesseract.js')).default
      const { data: { text } } = await Tesseract.recognize(imageData, 'eng')
      const result = parseReceiptText(text)
      setStatus('done')
      onResult(result)
    } catch {
      setStatus('error')
      setMessage('Could not read receipt. Please enter details manually.')
    }
  }

  function parseReceiptText(text: string): { amount?: number; merchant?: string; date?: string } {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)

    // Extract total — look for TOTAL, AMOUNT DUE, etc.
    let amount: number | undefined
    const totalPattern = /(?:total|amount due|balance due|grand total)[^\d]*(\d+[.,]\d{2})/i
    for (const line of lines) {
      const m = line.match(totalPattern)
      if (m) {
        amount = parseFloat(m[1].replace(',', '.'))
        break
      }
    }
    // Fallback: largest dollar amount on the receipt
    if (!amount) {
      const amounts = lines
        .flatMap((l) => [...l.matchAll(/\$?\s*(\d+\.\d{2})/g)])
        .map((m) => parseFloat(m[1]))
        .filter((n) => n > 0)
      if (amounts.length) amount = Math.max(...amounts)
    }

    // Extract date
    let date: string | undefined
    const datePattern = /(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/
    for (const line of lines) {
      const m = line.match(datePattern)
      if (m) {
        const [, d, mo, y] = m
        const year = y.length === 2 ? `20${y}` : y
        date = `${year}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
        break
      }
    }

    // Merchant: first non-empty line that looks like a name
    const merchant = lines.find((l) => l.length > 2 && l.length < 60 && /[a-zA-Z]/.test(l))

    return { amount, merchant, date }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) processImage(ev.target.result as string)
    }
    reader.readAsDataURL(file)
  }

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraActive(true)
    } catch {
      setMessage('Camera not available. Please upload an image instead.')
    }
  }, [])

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraActive(false)
  }

  function capturePhoto() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    stopCamera()
    processImage(canvas.toDataURL('image/jpeg'))
  }

  function handleClose() {
    stopCamera()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Scan Receipt</h2>
          <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {status === 'processing' && (
          <div className="flex flex-col items-center gap-3 py-8">
            <Loader2 size={32} className="text-blue-500 animate-spin" />
            <p className="text-gray-500 text-sm">{message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center py-6">
            <p className="text-red-500 text-sm mb-4">{message}</p>
            <button
              onClick={() => setStatus('idle')}
              className="px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'idle' && (
          <>
            {cameraActive ? (
              <div className="space-y-3">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-xl bg-black aspect-[3/4] object-cover"
                />
                <button
                  onClick={capturePhoto}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Camera size={18} /> Capture
                </button>
                <button
                  onClick={stopCamera}
                  className="w-full py-2 text-gray-500 text-sm"
                >
                  Cancel camera
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-500 text-center mb-4">
                  Take a photo of your receipt or upload an image. We'll extract the total, merchant, and date automatically.
                </p>
                <button
                  onClick={startCamera}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Camera size={18} /> Open Camera
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 flex items-center justify-center gap-2 hover:border-blue-400 hover:text-blue-500 transition-colors"
                >
                  <Upload size={18} /> Upload Image
                </button>
              </div>
            )}
          </>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}
