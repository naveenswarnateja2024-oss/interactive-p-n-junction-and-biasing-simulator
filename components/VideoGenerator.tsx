
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Video, Loader2, Play, AlertCircle, Key, ExternalLink } from 'lucide-react';

// Removed manual declare global for aistudio as it is already defined in the environment as AIStudio.

const MESSAGES = [
  "Simulating hole-electron recombination...",
  "Visualizing the depletion region boundary...",
  "Applying Poisson's equation for field distribution...",
  "Rendering carrier drift and diffusion paths...",
  "Adjusting Fermi levels for thermal equilibrium...",
  "Almost there! Finalizing the seminar visualization..."
];

export const VideoGenerator: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [prompt, setPrompt] = useState('An educational 3D animation showing electrons and holes crossing a p-n junction under forward bias, with the depletion layer shrinking.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState(MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    // @ts-ignore - aistudio is globally available via AIStudio type
    const has = await window.aistudio.hasSelectedApiKey();
    setHasKey(has);
  };

  const handleSelectKey = async () => {
    // @ts-ignore - aistudio is globally available via AIStudio type
    await window.aistudio.openSelectKey();
    setHasKey(true); // Assume success per guidelines to avoid race conditions
  };

  const generateVideo = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setVideoUrl(null);
    setError(null);
    
    let messageIdx = 0;
    const interval = setInterval(() => {
      messageIdx = (messageIdx + 1) % MESSAGES.length;
      setStatusMessage(MESSAGES[messageIdx]);
    }, 8000);

    try {
      // Create a new GoogleGenAI instance right before making an API call
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Video generation failed - no download link.");

      // Append API key when fetching from the download link
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 404 || response.status === 403 || errorText.includes("Requested entity was not found")) {
           setHasKey(false);
           throw new Error("API Key issue or video not found. Please re-select your key.");
        }
        throw new Error("Failed to fetch video file.");
      }
      
      const blob = await response.blob();
      setVideoUrl(URL.createObjectURL(blob));

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during generation.");
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  if (!hasKey) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 shadow-xl flex flex-col items-center text-center space-y-6 max-w-2xl mx-auto">
        <div className="bg-blue-100 p-4 rounded-full text-blue-600">
          <Key size={48} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">Video Generation Requires a Paid API Key</h2>
          <p className="text-slate-500 max-w-md">
            To generate high-quality educational videos, you must select an API key from a paid GCP project.
          </p>
        </div>
        <button 
          onClick={handleSelectKey}
          className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
        >
          Select API Key
        </button>
        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-slate-400 hover:text-blue-500 flex items-center gap-1"
        >
          Learn about billing <ExternalLink size={12} />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <Video className="text-blue-600" />
          <h2 className="text-xl font-bold text-slate-800">Generate Educational Visuals</h2>
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Generation Prompt</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder="Describe the physical phenomenon..."
            className="w-full h-32 p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 text-slate-700 leading-relaxed resize-none"
          />
          <button 
            onClick={generateVideo}
            disabled={isGenerating || !prompt.trim()}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Play fill="currentColor" size={18} />
                <span>Generate Video</span>
              </>
            )}
          </button>
        </div>

        {isGenerating && (
          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col items-center text-center space-y-4 animate-pulse">
            <Loader2 className="animate-spin text-blue-600" size={32} />
            <div className="space-y-1">
              <p className="font-bold text-blue-800">{statusMessage}</p>
              <p className="text-xs text-blue-500">This typically takes 2-3 minutes. Please don't close this tab.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-start gap-3 text-red-700">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <div className="text-sm">
              <p className="font-bold">Generation Error</p>
              <p className="opacity-80">{error}</p>
              <button onClick={handleSelectKey} className="mt-2 text-xs underline font-bold">Try selecting key again</button>
            </div>
          </div>
        )}
      </div>

      {videoUrl && (
        <div className="bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-video relative group">
          <video 
            src={videoUrl} 
            controls 
            autoPlay 
            className="w-full h-full"
          />
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <a 
              href={videoUrl} 
              download="semiconductor-sim.mp4"
              className="bg-white/90 backdrop-blur px-4 py-2 rounded-full text-xs font-bold text-slate-900 shadow-xl"
            >
              Download MP4
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
