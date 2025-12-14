import React, { useRef, useState } from 'react';
import { BouquetDesign, Language } from '../types';
import { Download, ArrowLeft, FileDown, AlertTriangle, Share2, Image as ImageIcon, FileText } from 'lucide-react';
import { translations } from '../translations';

interface BouquetDisplayProps {
  data: BouquetDesign;
  imageUrl: string | null;
  isGeneratingImage: boolean;
  onBack: () => void;
  language: Language;
}

const BouquetDisplay: React.FC<BouquetDisplayProps> = ({ data, imageUrl, isGeneratingImage, onBack, language }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const t = translations[language];
  const isRTL = language === 'ar';

  // Determine font based on language
  const getFontFamily = (variant: 'serif' | 'sans') => {
    switch (language) {
      case 'zh': return variant === 'serif' ? "'Noto Serif SC', serif" : "'Noto Serif SC', sans-serif";
      case 'ko': return variant === 'serif' ? "'Noto Serif KR', serif" : "'Noto Serif KR', sans-serif";
      case 'ar': return "'Noto Naskh Arabic', serif";
      case 'hi': return variant === 'serif' ? "'Noto Serif Devanagari', serif" : "'Noto Serif Devanagari', sans-serif";
      case 'ja': return variant === 'serif' ? "'Shippori Mincho', serif" : "'Zen Kaku Gothic New', sans-serif";
      default: return variant === 'serif' ? "'Shippori Mincho', serif" : "'Zen Kaku Gothic New', sans-serif";
    }
  };

  // Helper to wrap text on canvas
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const chars = text.split('');
    let line = '';
    let currentY = y;

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      
      if (testWidth > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = chars[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    return currentY + lineHeight;
  };

  const drawToCanvas = async (): Promise<HTMLCanvasElement | null> => {
      if (!imageUrl || !canvasRef.current) return null;
      
      await document.fonts.ready;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      const img = new Image();
      img.crossOrigin = "anonymous";
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // Setup Canvas (1080 x 1920)
      const W = 1080;
      const H = 1920;
      canvas.width = W;
      canvas.height = H;

      // 1. Background
      ctx.fillStyle = "#faf9f6"; // Warm white (stone-50 equivalent)
      ctx.fillRect(0, 0, W, H);

      // 2. Header
      ctx.fillStyle = "#000000"; // Black
      ctx.font = "bold 24px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HANATABA AI DESIGNER", W / 2, 60);

      // 3. Image (Square-ish but large)
      // Draw image at y=100, full width with padding
      const imgPadding = 40;
      const imgW = W - (imgPadding * 2);
      const imgH = imgW; // Square aspect
      
      // Draw a subtle border/shadow rect
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.1)";
      ctx.shadowBlur = 20;
      ctx.fillRect(imgPadding - 10, 100 - 10, imgW + 20, imgH + 20);
      ctx.shadowBlur = 0; // Reset shadow

      ctx.drawImage(img, imgPadding, 100, imgW, imgH);

      // 4. Content Container
      let cursorY = 100 + imgH + 80;
      const textPadding = 80;
      const textW = W - (textPadding * 2);

      // Title
      ctx.fillStyle = "#000000"; // Black
      ctx.font = `bold 64px ${getFontFamily('serif')}`;
      ctx.textAlign = "center";
      cursorY = wrapText(ctx, data.title, W / 2, cursorY, textW, 80);

      cursorY += 40;

      // Concept
      ctx.fillStyle = "#1c1917"; // Dark Stone
      ctx.font = `italic 32px ${getFontFamily('serif')}`;
      cursorY = wrapText(ctx, data.concept, W / 2, cursorY, textW, 45);

      cursorY += 60;
      
      // Divider
      ctx.strokeStyle = "#d6d3d1"; // Stone 300
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W/2 - 100, cursorY);
      ctx.lineTo(W/2 + 100, cursorY);
      ctx.stroke();

      cursorY += 60;

      // Flowers List
      ctx.textAlign = "left";
      ctx.fillStyle = "#000000";
      // Update header style in canvas to match request
      ctx.font = `bold 32px ${getFontFamily('serif')}`;
      ctx.fillText(t.floral_selection_title, textPadding, cursorY);
      
      cursorY += 50;
      
      data.flowers.slice(0, 4).forEach(flower => {
        // Name & Color
        ctx.font = `bold 36px ${getFontFamily('serif')}`;
        ctx.fillStyle = "#000000"; // Black
        ctx.fillText(`${flower.name} (${flower.color})`, textPadding, cursorY);
        
        // Hanakotoba
        const meaning = `${t.hanakotoba_label}: ${flower.hanakotoba}`;
        const widthOfMeaning = ctx.measureText(meaning).width;
        ctx.font = `26px ${getFontFamily('sans')}`;
        ctx.fillStyle = "#57534e"; // Stone 600
        ctx.fillText(meaning, W - textPadding - widthOfMeaning, cursorY);

        cursorY += 40;

        // Reason (Truncated if too long)
        ctx.font = `24px ${getFontFamily('serif')}`;
        ctx.fillStyle = "#44403c";
        cursorY = wrapText(ctx, flower.reason, textPadding, cursorY, textW, 35);
        
        cursorY += 30; // Spacer between flowers
      });

      // Footer / Disclaimer
      ctx.fillStyle = "#a8a29e"; // Stone 400
      ctx.font = `20px ${getFontFamily('sans')}`;
      ctx.textAlign = "center";
      ctx.fillText(t.disclaimer, W / 2, H - 40);

      return canvas;
  };

  const handleDownloadProposal = async () => {
    if (!imageUrl) return;
    setIsProcessing(true);
    
    // Slight delay to allow UI to update
    setTimeout(async () => {
      try {
        const canvas = await drawToCanvas();
        if (canvas) {
          const link = document.createElement('a');
          link.download = `Hanataba_Design_${Date.now()}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
      } catch (e) {
        console.error("Canvas draw failed", e);
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  };

  const handleDownloadImage = () => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.download = `Hanataba_Image_${Date.now()}.png`;
      link.href = imageUrl;
      link.click();
    }
  };

  const handleShareProposal = async () => {
    if (!imageUrl || !navigator.share) return;
    setIsProcessing(true);
    
    setTimeout(async () => {
      try {
        const canvas = await drawToCanvas();
        if (canvas) {
           canvas.toBlob(async (blob) => {
             if (blob) {
                const file = new File([blob], "hanataba_proposal.png", { type: "image/png" });
                try {
                  await navigator.share({
                    files: [file],
                    title: data.title,
                    text: `${data.title} #HanatabaAI`
                  });
                } catch (shareError) {
                  console.log("Share skipped", shareError);
                }
             }
           });
        }
      } catch (e) {
        console.error("Share failed", e);
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  };

  const handleShareImage = async () => {
    if (!imageUrl || !navigator.share) return;
    setIsProcessing(true);
    
    try {
      // Need to fetch blob from URL
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const file = new File([blob], "hanataba_flower.png", { type: blob.type });
      
      await navigator.share({
        files: [file],
        title: data.title,
        text: `Designed by Hanataba AI`
      });
    } catch (e) {
      console.error("Share image failed", e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-slide-up">
      {/* Hidden Canvas for generation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="flex justify-between items-center mb-6 px-2">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-stone-600 hover:text-black transition-colors font-sans text-sm tracking-wide uppercase font-bold group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          {t.back_button}
        </button>
      </div>

      <div className="bg-white shadow-2xl shadow-stone-200/50 overflow-hidden flex flex-col md:flex-row min-h-[480px] border border-stone-100">
        
        {/* Left: Image */}
        <div className="w-full md:w-1/2 h-72 md:h-auto bg-stone-100 relative group overflow-hidden shrink-0">
          {isGeneratingImage ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-stone-400">
               <div className="w-12 h-12 border-2 border-stone-300 border-t-stone-500 rounded-full animate-spin mb-4"></div>
               <p className="font-english text-xs tracking-[0.2em] animate-pulse">{t.rendering}</p>
            </div>
          ) : imageUrl ? (
            <>
               <img 
                 src={imageUrl} 
                 alt={data.title} 
                 className="w-full h-full object-cover transition-transform duration-[20s] ease-linear hover:scale-110" 
               />
               <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button 
                    onClick={handleDownloadImage}
                    className="bg-white/90 backdrop-blur text-stone-800 p-2 rounded-full shadow-lg hover:bg-black hover:text-white transition-colors"
                    title={t.download_image}
                  >
                    <Download size={18} />
                  </button>
               </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-stone-300 bg-stone-50">
               <AlertTriangle size={32} />
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col relative">
          
          <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-stone-200">
             <div className="mb-2">
               <span className="font-english text-[10px] tracking-[0.3em] uppercase text-stone-500 block mb-2">{t.proposal_title_sub}</span>
               <h2 className="text-3xl md:text-4xl font-serif text-black leading-tight mb-4">{data.title}</h2>
             </div>

             <div className="space-y-8 mt-8">
                {/* Concept */}
                <div className="space-y-2">
                   <h3 className="flex items-baseline gap-2 font-serif font-bold text-lg text-black">
                      <span>{t.concept_subtitle}</span>
                      <span className="text-sm opacity-60 font-english">{t.concept_title}</span>
                   </h3>
                   <p className="font-serif text-black leading-relaxed text-lg whitespace-pre-wrap">{data.concept}</p>
                </div>

                {/* Flowers */}
                <div className="space-y-4">
                   <h3 className="flex items-baseline gap-2 font-serif font-bold text-lg text-black">
                      <span>{t.floral_selection_subtitle}</span>
                      <span className="text-sm opacity-60 font-english">{t.floral_selection_title}</span>
                      <span className="h-px w-8 bg-stone-200 ml-auto hidden md:block"></span>
                   </h3>
                   <ul className="space-y-4">
                      {data.flowers.map((flower, idx) => (
                        <li key={idx} className="group">
                           <div className="flex flex-wrap items-baseline gap-x-3 mb-1">
                              <span className="font-serif font-bold text-lg text-black">{flower.name}</span>
                              <span className="text-xs text-stone-500 font-sans uppercase tracking-wider bg-stone-50 px-2 py-0.5 rounded">{flower.color}</span>
                           </div>
                           <div className="pl-4 border-l border-stone-200 space-y-1">
                              <p className="text-xs font-serif text-stone-600 italic"><span className="not-italic mr-1 opacity-50">✦</span> {flower.hanakotoba}</p>
                              <p className="text-sm text-black leading-snug">{flower.reason}</p>
                           </div>
                        </li>
                      ))}
                   </ul>
                </div>

                {/* Advice */}
                <div className="bg-[#faf9f6] p-5 border border-stone-200 rounded-sm space-y-2">
                   <h3 className="font-english text-xs font-bold tracking-widest text-stone-500 uppercase">{t.florist_note_title}</h3>
                   <p className="text-sm font-serif text-black leading-relaxed">{data.occasionAdvice}</p>
                </div>

                {/* Safety Warning */}
                {data.safetyAdvice && (
                   <div className="bg-red-50 p-4 border border-red-100 rounded-sm flex gap-3">
                      <AlertTriangle className="text-red-400 flex-shrink-0" size={18} />
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-red-800 uppercase tracking-wide">{t.safety_title}</h4>
                        <p className="text-xs text-red-700 leading-relaxed">{data.safetyAdvice}</p>
                      </div>
                   </div>
                )}
             </div>
          </div>

          {/* Action Footer */}
          <div className="pt-6 mt-6 border-t border-stone-100 bg-white">
             {/* Main Actions Grid */}
             <div className="grid grid-cols-2 gap-3 mb-4">
                {/* Save Proposal */}
                <button 
                  onClick={handleDownloadProposal}
                  disabled={!imageUrl || isProcessing}
                  className="flex flex-col items-center justify-center p-3 border border-stone-200 hover:border-black hover:bg-stone-50 transition-all text-black group disabled:opacity-50"
                >
                   {isProcessing ? (
                     <div className="w-5 h-5 border-2 border-stone-300 border-t-black rounded-full animate-spin mb-1"></div>
                   ) : (
                     <FileDown size={20} className="mb-1 text-stone-600 group-hover:text-black" />
                   )}
                   <span className="text-[10px] uppercase font-bold tracking-widest">{t.download_proposal}</span>
                </button>

                {/* Share Proposal */}
                <button 
                  onClick={handleShareProposal}
                  disabled={!imageUrl || isProcessing}
                  className="flex flex-col items-center justify-center p-3 border border-stone-200 hover:border-black hover:bg-stone-50 transition-all text-black group disabled:opacity-50"
                  title="Share Proposal"
                >
                   <Share2 size={20} className="mb-1 text-stone-600 group-hover:text-black" />
                   <span className="text-[10px] uppercase font-bold tracking-widest">{t.share_proposal}</span>
                </button>
                
                {/* Save Image */}
                <button 
                  onClick={handleDownloadImage}
                  disabled={!imageUrl}
                  className="flex flex-col items-center justify-center p-3 border border-stone-200 hover:border-black hover:bg-stone-50 transition-all text-black group disabled:opacity-50"
                >
                   <ImageIcon size={20} className="mb-1 text-stone-600 group-hover:text-black" />
                   <span className="text-[10px] uppercase font-bold tracking-widest">{t.save_image}</span>
                </button>

                {/* Share Image */}
                <button 
                  onClick={handleShareImage}
                  disabled={!imageUrl || isProcessing}
                  className="flex flex-col items-center justify-center p-3 border border-stone-200 hover:border-black hover:bg-stone-50 transition-all text-black group disabled:opacity-50"
                >
                   <div className="relative">
                      <ImageIcon size={20} className="mb-1 text-stone-600 group-hover:text-black" />
                      <Share2 size={10} className="absolute -right-1 -top-1 bg-white rounded-full" />
                   </div>
                   <span className="text-[10px] uppercase font-bold tracking-widest">{t.share_image}</span>
                </button>
             </div>

             <p className="text-[10px] text-stone-300 text-center font-sans">{t.disclaimer}</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BouquetDisplay;