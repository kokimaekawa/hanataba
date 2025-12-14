import React, { useEffect } from 'react';

const AdSenseBanner: React.FC = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      const adsbygoogle = window.adsbygoogle || [];
      adsbygoogle.push({});
    } catch (e) {
      console.error("AdSense failed to load", e);
    }
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto my-12 flex flex-col items-center">
      <div className="text-[10px] text-stone-300 font-sans tracking-widest uppercase mb-2">Sponsored</div>
      <div className="w-full min-h-[100px] bg-stone-100 flex items-center justify-center overflow-hidden border border-stone-200 border-dashed rounded-sm">
         {/* Replace 'ca-pub-XXXXXXXXXXXXXXXX' and 'YOUR_AD_SLOT_ID' with your actual AdSense credentials */}
         <ins className="adsbygoogle"
             style={{ display: 'block', width: '100%' }}
             data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
             data-ad-slot="YOUR_AD_SLOT_ID"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
      </div>
    </div>
  );
};

export default AdSenseBanner;