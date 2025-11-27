import React, { useState, useEffect, useMemo } from 'react';

export default function CottageLove() {
  const [doorOpen, setDoorOpen] = useState(false);
  const [showText, setShowText] = useState(false);
  const [showKiss, setShowKiss] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState(0.5); // 0 = midnight, 0.5 = noon, 1 = midnight
  const [phase, setPhase] = useState('day'); // night, dawn, sunrise, day, sunset, dusk

  // Generate stable star positions
  const stars = useMemo(() => {
    return [...Array(100)].map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      left: Math.random() * 100,
      top: Math.random() * 60,
      opacity: Math.random() * 0.8 + 0.2,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 3
    }));
  }, []);

  // Calculate time of day and phase based on England time
  useEffect(() => {
    const calculateTimePhase = () => {
      const now = new Date();
      const ukTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/London' }));
      const currentTime = ukTime.getHours() + ukTime.getMinutes() / 60;
      const month = ukTime.getMonth();
      
      // Seasonal sunrise/sunset for England
      let sunrise, sunset;
      
      if (month >= 11 || month <= 1) { // Winter
        sunrise = 7.5; sunset = 16.5;
      } else if (month >= 2 && month <= 4) { // Spring
        sunrise = 6; sunset = 19;
      } else if (month >= 5 && month <= 7) { // Summer
        sunrise = 5; sunset = 21;
      } else { // Autumn
        sunrise = 6.5; sunset = 18;
      }
      
      // Define transition periods (in hours)
      const dawnStart = sunrise - 1;      // 1 hour before sunrise
      const dawnEnd = sunrise;
      const sunriseEnd = sunrise + 0.5;   // 30 min golden hour after sunrise
      const sunsetStart = sunset - 0.5;   // 30 min golden hour before sunset
      const duskStart = sunset;
      const duskEnd = sunset + 1;         // 1 hour after sunset
      
      // Calculate normalized time (0-1 where 0.5 is noon)
      const normalizedTime = currentTime / 24;
      setTimeOfDay(normalizedTime);
      
      // Determine phase and transition progress
      let newPhase = 'day';
      
      if (currentTime < dawnStart || currentTime >= duskEnd) {
        newPhase = 'night';
      } else if (currentTime >= dawnStart && currentTime < dawnEnd) {
        newPhase = 'dawn';
      } else if (currentTime >= dawnEnd && currentTime < sunriseEnd) {
        newPhase = 'sunrise';
      } else if (currentTime >= sunriseEnd && currentTime < sunsetStart) {
        newPhase = 'day';
      } else if (currentTime >= sunsetStart && currentTime < duskStart) {
        newPhase = 'sunset';
      } else if (currentTime >= duskStart && currentTime < duskEnd) {
        newPhase = 'dusk';
      }
      
      setPhase(newPhase);
    };
    
    calculateTimePhase();
    const interval = setInterval(calculateTimePhase, 1000);
    return () => clearInterval(interval);
  }, []);

  // Color interpolation helper
  const interpolateColor = (color1, color2, factor) => {
    const hex = (c) => parseInt(c, 16);
    const r1 = hex(color1.slice(1, 3)), g1 = hex(color1.slice(3, 5)), b1 = hex(color1.slice(5, 7));
    const r2 = hex(color2.slice(1, 3)), g2 = hex(color2.slice(3, 5)), b2 = hex(color2.slice(5, 7));
    const r = Math.round(r1 + (r2 - r1) * factor);
    const g = Math.round(g1 + (g2 - g1) * factor);
    const b = Math.round(b1 + (b2 - b1) * factor);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  // Helper to get current UK time
  const getCurrentTime = () => {
    const now = new Date();
    const ukTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/London' }));
    return { 
      currentTime: ukTime.getHours() + ukTime.getMinutes() / 60, 
      month: ukTime.getMonth() 
    };
  };

  // Get seasonal sunrise/sunset
  const getSeasonalTimes = (month) => {
    if (month >= 11 || month <= 1) return { sunrise: 7.5, sunset: 16.5 };
    if (month >= 2 && month <= 4) return { sunrise: 6, sunset: 19 };
    if (month >= 5 && month <= 7) return { sunrise: 5, sunset: 21 };
    return { sunrise: 6.5, sunset: 18 };
  };

  // Get sky gradient based on phase and time
  const getSkyGradient = () => {
    const { currentTime, month } = getCurrentTime();
    const { sunrise, sunset } = getSeasonalTimes(month);
    
    const dawnStart = sunrise - 1;
    const duskEnd = sunset + 1;
    
    // Sky color palettes
    const nightSky = ['#0a0f1a', '#0d1b2a', '#1a2634', '#1e3040'];
    const dawnSky = ['#1a1a2e', '#2d2d44', '#4a3f55', '#6b4f65'];  // Deep purple to pink
    const sunriseSky = ['#ff9a56', '#ffb347', '#87ceeb', '#98d4e8']; // Orange to blue
    const daySky = ['#7ec8e3', '#a8dce8', '#c5e8d5', '#98d4a0'];
    const sunsetSky = ['#ff6b6b', '#ff8e53', '#ffc93c', '#87ceeb']; // Red-orange-yellow-blue
    const duskSky = ['#2d1b4e', '#4a2c6a', '#6b3a7d', '#4a3f55'];   // Purple to pink
    
    let colors;
    let progress;
    
    if (phase === 'night') {
      colors = nightSky;
    } else if (phase === 'dawn') {
      progress = (currentTime - dawnStart) / 1;
      colors = nightSky.map((c, i) => interpolateColor(c, dawnSky[i], progress));
    } else if (phase === 'sunrise') {
      progress = (currentTime - sunrise) / 0.5;
      colors = dawnSky.map((c, i) => interpolateColor(c, sunriseSky[i], Math.min(1, progress)));
      if (progress > 0.5) {
        colors = sunriseSky.map((c, i) => interpolateColor(c, daySky[i], (progress - 0.5) * 2));
      }
    } else if (phase === 'day') {
      colors = daySky;
    } else if (phase === 'sunset') {
      progress = (currentTime - (sunset - 0.5)) / 0.5;
      colors = daySky.map((c, i) => interpolateColor(c, sunsetSky[i], progress));
    } else if (phase === 'dusk') {
      progress = (currentTime - sunset) / 1;
      if (progress < 0.5) {
        colors = sunsetSky.map((c, i) => interpolateColor(c, duskSky[i], progress * 2));
      } else {
        colors = duskSky.map((c, i) => interpolateColor(c, nightSky[i], (progress - 0.5) * 2));
      }
    } else {
      colors = daySky;
    }
    
    return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 30%, ${colors[2]} 60%, ${colors[3]} 100%)`;
  };

  // Check if it's dark enough for night elements
  const isNightTime = phase === 'night' || phase === 'dusk' || phase === 'dawn';
  const isDarkPhase = phase === 'night';
  const isTransitionPhase = phase === 'dawn' || phase === 'dusk' || phase === 'sunset' || phase === 'sunrise';
  
  // Calculate opacity for stars/moon based on phase
  const getNightElementsOpacity = () => {
    const { currentTime, month } = getCurrentTime();
    const { sunrise, sunset } = getSeasonalTimes(month);
    
    if (phase === 'night') return 1;
    if (phase === 'dusk') return Math.min(1, (currentTime - sunset) / 1);
    if (phase === 'dawn') return Math.max(0, 1 - (currentTime - (sunrise - 1)) / 1);
    return 0;
  };

  // Calculate lamp/window glow intensity
  const getLampGlowIntensity = () => {
    const opacity = getNightElementsOpacity();
    if (phase === 'night') return 1;
    if (phase === 'dusk' || phase === 'sunset') return Math.min(1, opacity + 0.3);
    if (phase === 'dawn' || phase === 'sunrise') return Math.max(0, opacity);
    return 0;
  };

  // Get ground gradient based on phase
  const getGroundGradient = () => {
    const nightGround = ['#1a2d25', '#152218', '#0d1810'];
    const dayGround = ['#98d4a0', '#7cb889', '#5fa06a'];
    const sunsetGround = ['#7ab08a', '#5d9070', '#4a7858'];
    
    if (phase === 'night') {
      return `linear-gradient(180deg, ${nightGround[0]} 0%, ${nightGround[1]} 50%, ${nightGround[2]} 100%)`;
    } else if (phase === 'sunset' || phase === 'dusk') {
      const intensity = getLampGlowIntensity();
      const colors = dayGround.map((c, i) => interpolateColor(c, nightGround[i], intensity));
      return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`;
    } else if (phase === 'dawn' || phase === 'sunrise') {
      const intensity = getNightElementsOpacity();
      const colors = nightGround.map((c, i) => interpolateColor(c, dayGround[i], 1 - intensity));
      return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`;
    }
    return `linear-gradient(180deg, ${dayGround[0]} 0%, ${dayGround[1]} 50%, ${dayGround[2]} 100%)`;
  };

  // Get flower/plant dimming factor
  const getPlantDimming = () => {
    const intensity = getLampGlowIntensity();
    if (phase === 'night') return 'brightness(0.3) saturate(0.4)';
    if (phase === 'dusk' || phase === 'sunset' || phase === 'dawn' || phase === 'sunrise') {
      const brightness = 1 - (intensity * 0.7);
      const saturation = 1 - (intensity * 0.6);
      return `brightness(${brightness}) saturate(${saturation})`;
    }
    return 'none';
  };

  const nightElementsOpacity = getNightElementsOpacity();
  const lampGlowIntensity = getLampGlowIntensity();
  const groundGradient = getGroundGradient();
  const plantDimming = getPlantDimming();

  useEffect(() => {
    if (doorOpen) {
      const textTimer = setTimeout(() => setShowText(true), 1500);
      const kissTimer = setTimeout(() => setShowKiss(true), 2500);
      const resetTimer = setTimeout(() => {
        setDoorOpen(false);
        setShowText(false);
        setShowKiss(false);
      }, 15000);
      return () => {
        clearTimeout(textTimer);
        clearTimeout(kissTimer);
        clearTimeout(resetTimer);
      };
    }
  }, [doorOpen]);

  const handleDoorClick = () => {
    if (!doorOpen) {
      setDoorOpen(true);
    }
  };

  // Get sun position in sky
  const getSunPosition = () => {
    const { currentTime, month } = getCurrentTime();
    const { sunrise, sunset } = getSeasonalTimes(month);
    
    if (currentTime < sunrise || currentTime > sunset) return -1; // Sun not visible
    
    const dayLength = sunset - sunrise;
    const progress = (currentTime - sunrise) / dayLength;
    return progress; // 0 = sunrise, 0.5 = noon, 1 = sunset
  };

  const sunPosition = getSunPosition();
  const skyGradient = getSkyGradient();

  // Get house color based on lighting
  const getHouseGradient = () => {
    const intensity = lampGlowIntensity;
    const dayHouse = ['#fff8e1', '#ffecb3', '#ffe082'];
    const nightHouse = ['#2d2a3d', '#252235', '#1d1a2d'];
    const sunsetHouse = ['#ffe4c4', '#ffd9b3', '#ffcda0'];
    
    if (phase === 'sunset') {
      const colors = dayHouse.map((c, i) => interpolateColor(c, sunsetHouse[i], intensity));
      return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`;
    }
    if (intensity > 0) {
      const colors = dayHouse.map((c, i) => interpolateColor(c, nightHouse[i], intensity));
      return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`;
    }
    return `linear-gradient(180deg, ${dayHouse[0]} 0%, ${dayHouse[1]} 50%, ${dayHouse[2]} 100%)`;
  };

  const getRoofGradient = () => {
    const intensity = lampGlowIntensity;
    const dayRoof = ['#a1887f', '#8d6e63', '#7b5e57'];
    const nightRoof = ['#3a2e2e', '#2a1e1e', '#1a1010'];
    
    if (intensity > 0) {
      const colors = dayRoof.map((c, i) => interpolateColor(c, nightRoof[i], intensity));
      return `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`;
    }
    return `linear-gradient(180deg, ${dayRoof[0]} 0%, ${dayRoof[1]} 50%, ${dayRoof[2]} 100%)`;
  };

  const houseGradient = getHouseGradient();
  const roofGradient = getRoofGradient();

  return (
    <div className="min-h-screen w-full overflow-hidden relative transition-all duration-500" style={{ background: skyGradient }}>
      
      {/* Phase indicator */}
      <div className="absolute top-4 right-4 z-50 px-4 py-2 rounded-full font-medium text-white text-sm"
        style={{
          background: 'rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)'
        }}
      >
        {phase === 'night' && '🌙 Night'}
        {phase === 'dawn' && '🌅 Dawn'}
        {phase === 'sunrise' && '☀️ Sunrise'}
        {phase === 'day' && '☀️ Day'}
        {phase === 'sunset' && '🌇 Sunset'}
        {phase === 'dusk' && '🌆 Dusk'}
      </div>

      {/* Stars (fade in during dusk, fade out during dawn) */}
      {nightElementsOpacity > 0 && (
        <div className="absolute inset-0" style={{ opacity: nightElementsOpacity }}>
          {stars.map((star) => (
            <div
              key={star.id}
              className="absolute rounded-full bg-white"
              style={{
                width: star.size,
                height: star.size,
                left: `${star.left}%`,
                top: `${star.top}%`,
                opacity: star.opacity,
                animation: `twinkle ${star.duration}s ease-in-out infinite`,
                animationDelay: `${star.delay}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Moon (fade in during dusk, fade out during dawn) */}
      {nightElementsOpacity > 0 && (
        <div className="absolute top-12 right-24 w-20 h-20 rounded-full"
          style={{
            opacity: nightElementsOpacity,
            background: 'radial-gradient(circle at 35% 35%, #fffde7 0%, #fff9c4 40%, #e0e0e0 100%)',
            boxShadow: '0 0 40px 10px rgba(255,253,231,0.3), 0 0 80px 20px rgba(255,253,231,0.1)'
          }}
        >
          {/* Moon craters */}
          <div className="absolute w-4 h-4 rounded-full opacity-20" style={{ background: '#bdbdbd', top: 10, left: 12 }} />
          <div className="absolute w-3 h-3 rounded-full opacity-15" style={{ background: '#bdbdbd', top: 30, left: 8 }} />
          <div className="absolute w-2 h-2 rounded-full opacity-20" style={{ background: '#bdbdbd', top: 20, right: 15 }} />
        </div>
      )}

      {/* Fireflies (fade in at night) */}
      {nightElementsOpacity > 0.3 && (
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: Math.max(0, (nightElementsOpacity - 0.3) / 0.7) }}>
          {[...Array(15)].map((_, i) => (
            <div
              key={`firefly-${i}`}
              className="absolute rounded-full"
              style={{
                width: 4,
                height: 4,
                left: `${15 + (i * 5) % 70}%`,
                top: `${50 + (i * 7) % 40}%`,
                background: 'radial-gradient(circle, #fff9c4, #ffee58)',
                boxShadow: '0 0 8px 4px rgba(255,238,88,0.6)',
                animation: `firefly ${4 + (i % 3)}s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Sun with arc movement across sky */}
      {sunPosition >= 0 && (
        <div className="absolute w-28 h-28 rounded-full transition-all duration-500"
          style={{
            // Sun moves in arc from left to right
            left: `${10 + sunPosition * 80}%`,
            // Arc: highest at noon (sunPosition = 0.5)
            top: `${5 + Math.sin(sunPosition * Math.PI) * -20 + 20}%`,
            background: phase === 'sunset' 
              ? 'radial-gradient(circle, #ffccbc 0%, #ff8a65 40%, #ff5722 100%)'
              : phase === 'sunrise'
              ? 'radial-gradient(circle, #fff8e1 0%, #ffcc80 40%, #ff9800 100%)'
              : 'radial-gradient(circle, #fff8e1 0%, #ffe999 40%, #ffd54f 100%)',
            boxShadow: phase === 'sunset' 
              ? '0 0 100px 30px rgba(255,87,34,0.5)'
              : phase === 'sunrise'
              ? '0 0 100px 30px rgba(255,152,0,0.5)'
              : '0 0 80px 20px rgba(255,236,179,0.6)',
            filter: 'blur(1px)',
            transform: 'translateX(-50%)'
          }} 
        />
      )}
      
      {/* Floating Clouds - fade with daylight */}
      {(1 - nightElementsOpacity) > 0.1 && (
        <div style={{ opacity: 1 - nightElementsOpacity }}>
        {/* Big fluffy cloud - LARGE */}
        <div className="absolute top-12 opacity-95" style={{ animation: 'cloudFloat1 120s linear infinite' }}>
        <div className="relative">
          <div className="w-32 h-24 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 0, top: 16 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 24, top: 0, width: 140, height: 100 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 80, top: 12, width: 120, height: 88 }} />
          <div className="w-28 h-20 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 160, top: 24 }} />
          <div className="w-20 h-16 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 200, top: 32 }} />
        </div>
      </div>
      
      {/* Small wispy cloud */}
      <div className="absolute top-36 opacity-85" style={{ animation: 'cloudFloat2 150s linear infinite', animationDelay: '-50s' }}>
        <div className="flex items-center">
          <div className="w-10 h-6 bg-white rounded-full" style={{ filter: 'blur(1px)' }} />
          <div className="w-14 h-8 bg-white rounded-full -ml-4" style={{ filter: 'blur(1px)' }} />
          <div className="w-10 h-6 bg-white rounded-full -ml-5" style={{ filter: 'blur(1px)' }} />
        </div>
      </div>
      
      {/* HUGE puffy cloud */}
      <div className="absolute top-4 opacity-90" style={{ animation: 'cloudFloat3 140s linear infinite', animationDelay: '-20s' }}>
        <div className="relative">
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 20, top: 0, width: 80, height: 100 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 0, top: 30, width: 100, height: 70 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 60, top: 40, width: 90, height: 60 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 40, top: 20, width: 60, height: 50 }} />
        </div>
      </div>

      {/* Long stretched cloud - EXTRA LONG */}
      <div className="absolute top-28 opacity-88" style={{ animation: 'cloudFloat4 110s linear infinite', animationDelay: '-70s' }}>
        <div className="flex items-center">
          <div className="w-16 h-10 bg-white rounded-full" style={{ filter: 'blur(1px)' }} />
          <div className="w-24 h-14 bg-white rounded-full -ml-6" style={{ filter: 'blur(1px)' }} />
          <div className="w-32 h-18 bg-white rounded-full -ml-10" style={{ filter: 'blur(1px)', height: 72 }} />
          <div className="w-28 h-16 bg-white rounded-full -ml-12" style={{ filter: 'blur(1px)' }} />
          <div className="w-24 h-14 bg-white rounded-full -ml-10" style={{ filter: 'blur(1px)' }} />
          <div className="w-20 h-12 bg-white rounded-full -ml-8" style={{ filter: 'blur(1px)' }} />
          <div className="w-14 h-10 bg-white rounded-full -ml-6" style={{ filter: 'blur(1px)' }} />
        </div>
      </div>

      {/* Round chunky cloud - BIGGER */}
      <div className="absolute top-48 opacity-85" style={{ animation: 'cloudFloat5 130s linear infinite', animationDelay: '-30s' }}>
        <div className="relative">
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', width: 100, height: 80, left: 0, top: 10 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', width: 120, height: 90, left: 30, top: 0 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(1px)', width: 90, height: 70, left: 100, top: 15 }} />
        </div>
      </div>

      {/* Tiny accent cloud */}
      <div className="absolute top-20 opacity-80" style={{ animation: 'cloudFloat6 160s linear infinite', animationDelay: '-90s' }}>
        <div className="flex items-center">
          <div className="w-8 h-5 bg-white rounded-full" style={{ filter: 'blur(1px)' }} />
          <div className="w-10 h-6 bg-white rounded-full -ml-3" style={{ filter: 'blur(1px)' }} />
        </div>
      </div>

      {/* Medium bumpy cloud */}
      <div className="absolute top-40 opacity-92" style={{ animation: 'cloudFloat7 100s linear infinite', animationDelay: '-10s' }}>
        <div className="relative">
          <div className="w-20 h-14 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 0, top: 8 }} />
          <div className="w-18 h-18 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 14, top: 0, width: 72, height: 72 }} />
          <div className="w-24 h-14 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 28, top: 12 }} />
          <div className="w-16 h-12 bg-white rounded-full absolute" style={{ filter: 'blur(1px)', left: 48, top: 16 }} />
        </div>
      </div>

      {/* MASSIVE cloud in back */}
      <div className="absolute top-16 opacity-70" style={{ animation: 'cloudFloat8 180s linear infinite', animationDelay: '-100s' }}>
        <div className="relative">
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(2px)', width: 160, height: 110, left: 0, top: 20 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(2px)', width: 180, height: 130, left: 60, top: 0 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(2px)', width: 140, height: 100, left: 160, top: 30 }} />
          <div className="bg-white rounded-full absolute" style={{ filter: 'blur(2px)', width: 100, height: 80, left: 250, top: 50 }} />
        </div>
      </div>
      </div>
      )}

      {/* Rolling hills in background */}
      <div className="absolute bottom-24 left-0 right-0 transition-all duration-500">
        {/* Far hills - lighter */}
        <div className="absolute bottom-32 -left-20 w-96 h-40 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#b8e6b8', '#2a3d35', lampGlowIntensity)} 0%, ${interpolateColor('#9ed89e', '#1a2d25', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #b8e6b8 0%, #9ed89e 100%)', opacity: 0.7 }} />
        <div className="absolute bottom-36 left-1/4 w-80 h-36 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#c5eac5', '#2d4038', lampGlowIntensity)} 0%, ${interpolateColor('#a8dca8', '#1d3028', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #c5eac5 0%, #a8dca8 100%)', opacity: 0.6 }} />
        <div className="absolute bottom-28 right-0 w-96 h-44 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#b8e6b8', '#2a3d35', lampGlowIntensity)} 0%, ${interpolateColor('#9ed89e', '#1a2d25', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #b8e6b8 0%, #9ed89e 100%)', opacity: 0.7 }} />
        <div className="absolute bottom-40 right-1/4 w-72 h-32 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#c5eac5', '#2d4038', lampGlowIntensity)} 0%, ${interpolateColor('#a8dca8', '#1d3028', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #c5eac5 0%, #a8dca8 100%)', opacity: 0.6 }} />
        
        {/* Mid hills - medium green */}
        <div className="absolute bottom-20 -left-10 w-80 h-36 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#a5d6a7', '#253530', lampGlowIntensity)} 0%, ${interpolateColor('#81c784', '#1a2a22', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #a5d6a7 0%, #81c784 100%)', opacity: 0.8 }} />
        <div className="absolute bottom-24 left-1/3 w-96 h-40 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#a5d6a7', '#253530', lampGlowIntensity)} 0%, ${interpolateColor('#81c784', '#1a2a22', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #a5d6a7 0%, #81c784 100%)', opacity: 0.75 }} />
        <div className="absolute bottom-16 right-0 w-72 h-32 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#a5d6a7', '#253530', lampGlowIntensity)} 0%, ${interpolateColor('#81c784', '#1a2a22', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #a5d6a7 0%, #81c784 100%)', opacity: 0.8 }} />
        <div className="absolute bottom-28 right-1/3 w-80 h-36 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#aedcae', '#283832', lampGlowIntensity)} 0%, ${interpolateColor('#8fca8f', '#1c2c24', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #aedcae 0%, #8fca8f 100%)', opacity: 0.75 }} />
        
        {/* Near hills - darker green */}
        <div className="absolute bottom-8 -left-16 w-72 h-28 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#8bc98b', '#1e2e25', lampGlowIntensity)} 0%, ${interpolateColor('#6fbf6f', '#152218', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #8bc98b 0%, #6fbf6f 100%)', opacity: 0.85 }} />
        <div className="absolute bottom-4 left-1/4 w-64 h-24 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#8bc98b', '#1e2e25', lampGlowIntensity)} 0%, ${interpolateColor('#6fbf6f', '#152218', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #8bc98b 0%, #6fbf6f 100%)', opacity: 0.9 }} />
        <div className="absolute bottom-6 right-1/4 w-72 h-28 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#8bc98b', '#1e2e25', lampGlowIntensity)} 0%, ${interpolateColor('#6fbf6f', '#152218', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #8bc98b 0%, #6fbf6f 100%)', opacity: 0.85 }} />
        <div className="absolute bottom-2 -right-10 w-64 h-24 rounded-full" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(180deg, ${interpolateColor('#8bc98b', '#1e2e25', lampGlowIntensity)} 0%, ${interpolateColor('#6fbf6f', '#152218', lampGlowIntensity)} 100%)` : 'linear-gradient(180deg, #8bc98b 0%, #6fbf6f 100%)', opacity: 0.9 }} />
      </div>

      {/* Soft rounded trees */}
      <div className="absolute bottom-28 left-8 transition-all duration-500" style={{ filter: plantDimming }}>
        <div className="w-20 h-24 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #81c784, #4caf50)' }} />
        <div className="w-16 h-20 rounded-full -mt-12 ml-2" style={{ background: 'radial-gradient(circle at 30% 30%, #66bb6a, #43a047)' }} />
        <div className="w-8 h-14 rounded-full mx-auto -mt-4" style={{ background: 'linear-gradient(90deg, #8d6e63, #6d4c41)' }} />
      </div>
      
      <div className="absolute bottom-32 left-28 transition-all duration-500" style={{ filter: plantDimming }}>
        <div className="w-16 h-20 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)' }} />
        <div className="w-12 h-16 rounded-full -mt-10 ml-2" style={{ background: 'radial-gradient(circle at 30% 30%, #81c784, #4caf50)' }} />
        <div className="w-6 h-10 rounded-full mx-auto -mt-3" style={{ background: 'linear-gradient(90deg, #a1887f, #8d6e63)' }} />
      </div>
      
      <div className="absolute bottom-28 right-8 transition-all duration-500" style={{ filter: plantDimming }}>
        <div className="w-24 h-28 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #81c784, #388e3c)' }} />
        <div className="w-20 h-24 rounded-full -mt-16 ml-2" style={{ background: 'radial-gradient(circle at 30% 30%, #66bb6a, #2e7d32)' }} />
        <div className="w-10 h-16 rounded-full mx-auto -mt-4" style={{ background: 'linear-gradient(90deg, #8d6e63, #5d4037)' }} />
      </div>
      
      <div className="absolute bottom-36 right-32 transition-all duration-500" style={{ filter: plantDimming }}>
        <div className="w-14 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #c8e6c9, #81c784)', height: 72 }} />
        <div className="w-10 h-14 rounded-full -mt-8 ml-2" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)' }} />
        <div className="w-5 h-8 rounded-full mx-auto -mt-2" style={{ background: 'linear-gradient(90deg, #bcaaa4, #a1887f)' }} />
      </div>

      {/* Soft flowers */}
      {[
        { left: '8%', bottom: '14%', color: '#f48fb1', size: 16 },
        { left: '12%', bottom: '10%', color: '#ffab91', size: 14 },
        { left: '6%', bottom: '18%', color: '#ce93d8', size: 12 },
        { left: '88%', bottom: '12%', color: '#f48fb1', size: 14 },
        { left: '92%', bottom: '16%', color: '#fff59d', size: 16 },
        { left: '85%', bottom: '18%', color: '#ffcc80', size: 12 },
        { left: '18%', bottom: '8%', color: '#f8bbd9', size: 14 },
        { left: '80%', bottom: '10%', color: '#b39ddb', size: 16 },
        { left: '22%', bottom: '16%', color: '#fff59d', size: 12 },
        { left: '76%', bottom: '20%', color: '#ffab91', size: 14 },
      ].map((flower, i) => (
        <div key={i} className="absolute transition-all duration-500" style={{ left: flower.left, bottom: flower.bottom, filter: plantDimming }}>
          <div className="relative" style={{ filter: 'blur(0.3px)' }}>
            <div className="rounded-full" style={{ width: flower.size, height: flower.size, backgroundColor: flower.color, boxShadow: `0 0 8px ${flower.color}40` }} />
            <div className="absolute rounded-full" style={{ width: flower.size * 0.7, height: flower.size * 0.7, backgroundColor: flower.color, top: -flower.size * 0.4, left: flower.size * 0.15 }} />
            <div className="absolute rounded-full" style={{ width: flower.size * 0.7, height: flower.size * 0.7, backgroundColor: flower.color, top: flower.size * 0.15, left: -flower.size * 0.4 }} />
            <div className="absolute rounded-full" style={{ width: flower.size * 0.7, height: flower.size * 0.7, backgroundColor: flower.color, top: flower.size * 0.15, right: -flower.size * 0.4 }} />
            <div className="absolute rounded-full" style={{ width: flower.size * 0.7, height: flower.size * 0.7, backgroundColor: flower.color, bottom: -flower.size * 0.4, left: flower.size * 0.15 }} />
            <div className="absolute rounded-full bg-yellow-200" style={{ width: flower.size * 0.5, height: flower.size * 0.5, top: flower.size * 0.25, left: flower.size * 0.25 }} />
            <div className="rounded-full bg-green-500 mx-auto mt-1" style={{ width: 4, height: flower.size * 1.5 }} />
          </div>
        </div>
      ))}

      {/* Soft rolling ground */}
      <div className="absolute bottom-0 left-0 right-0 h-28 transition-all duration-1000" style={{ background: groundGradient, borderRadius: '100% 100% 0 0 / 30px 30px 0 0' }} />
      
      {/* Cobblestone path leading to cottage */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 transition-all duration-500" style={{ width: 220, filter: lampGlowIntensity > 0 ? `brightness(${1 - lampGlowIntensity * 0.6}) saturate(${1 - lampGlowIntensity * 0.3})` : 'none' }}>
        {/* Row 1 - furthest */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 3 }}>
          {[
            { w: 28, h: 16, color: '#c9a080', rotate: -12 },
            { w: 32, h: 18, color: '#b8917a', rotate: 8 },
            { w: 24, h: 14, color: '#d4a985', rotate: -5 },
            { w: 30, h: 17, color: '#cba488', rotate: 10 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '45%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.35), inset 0 2px 2px rgba(255,255,255,0.2), 0 2px 3px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 2 */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 3 }}>
          {[
            { w: 30, h: 18, color: '#d4a985', rotate: 6 },
            { w: 36, h: 20, color: '#c9a080', rotate: -14 },
            { w: 26, h: 15, color: '#b8917a', rotate: 4 },
            { w: 38, h: 22, color: '#cba488', rotate: -8 },
            { w: 28, h: 16, color: '#c9a080', rotate: 11 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '40%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.35), inset 0 2px 2px rgba(255,255,255,0.2), 0 2px 3px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 3 */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 4 }}>
          {[
            { w: 34, h: 19, color: '#b8917a', rotate: -10 },
            { w: 40, h: 23, color: '#d4a985', rotate: 12 },
            { w: 30, h: 17, color: '#c9a080', rotate: -6 },
            { w: 36, h: 21, color: '#cba488', rotate: 9 },
            { w: 32, h: 18, color: '#b8917a', rotate: -15 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '42%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -2px 5px rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.2), 0 2px 4px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 4 */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 4 }}>
          {[
            { w: 36, h: 21, color: '#c9a080', rotate: 7 },
            { w: 42, h: 24, color: '#b8917a', rotate: -11 },
            { w: 32, h: 18, color: '#d4a985', rotate: 14 },
            { w: 40, h: 23, color: '#cba488', rotate: -5 },
            { w: 34, h: 20, color: '#c9a080', rotate: 10 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '38%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -3px 5px rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.2), 0 2px 4px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 5 */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 5 }}>
          {[
            { w: 38, h: 22, color: '#d4a985', rotate: -8 },
            { w: 34, h: 20, color: '#c9a080', rotate: 15 },
            { w: 44, h: 26, color: '#b8917a', rotate: -6 },
            { w: 36, h: 21, color: '#cba488', rotate: 11 },
            { w: 42, h: 24, color: '#c9a080', rotate: -13 },
            { w: 32, h: 18, color: '#d4a985', rotate: 7 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '40%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -3px 5px rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.2), 0 3px 5px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 6 */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 5 }}>
          {[
            { w: 42, h: 24, color: '#b8917a', rotate: 9 },
            { w: 48, h: 28, color: '#d4a985', rotate: -12 },
            { w: 38, h: 22, color: '#c9a080', rotate: 6 },
            { w: 46, h: 27, color: '#cba488', rotate: -9 },
            { w: 40, h: 23, color: '#b8917a', rotate: 14 },
            { w: 36, h: 21, color: '#c9a080', rotate: -5 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '38%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -3px 6px rgba(0,0,0,0.35), inset 0 3px 3px rgba(255,255,255,0.2), 0 3px 5px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
        {/* Row 7 - closest/largest */}
        <div className="flex justify-center gap-1 items-end" style={{ marginBottom: 5 }}>
          {[
            { w: 44, h: 26, color: '#c9a080', rotate: -10 },
            { w: 52, h: 30, color: '#b8917a', rotate: 8 },
            { w: 40, h: 24, color: '#d4a985', rotate: -15 },
            { w: 50, h: 29, color: '#cba488', rotate: 12 },
            { w: 44, h: 26, color: '#c9a080', rotate: -6 },
            { w: 38, h: 22, color: '#b8917a', rotate: 10 },
          ].map((stone, i) => (
            <div key={i} style={{ 
              width: stone.w, height: stone.h, 
              borderRadius: '35%',
              background: `radial-gradient(ellipse at 30% 30%, ${stone.color}, ${stone.color}80)`,
              transform: `rotate(${stone.rotate}deg)`,
              boxShadow: 'inset 0 -4px 6px rgba(0,0,0,0.35), inset 0 3px 4px rgba(255,255,255,0.2), 0 3px 6px rgba(0,0,0,0.25)'
            }} />
          ))}
        </div>
      </div>

      {/* Soft grass tufts */}
      {[...Array(15)].map((_, i) => (
        <div key={i} className="absolute bottom-20 transition-all duration-500" style={{ left: `${3 + i * 7}%`, filter: plantDimming }}>
          <div className="flex gap-1">
            <div className="w-2 h-6 bg-green-500 rounded-full transform -rotate-12" style={{ background: 'linear-gradient(to top, #7cb889, #a5d6a7)' }} />
            <div className="w-2 h-8 bg-green-600 rounded-full" style={{ background: 'linear-gradient(to top, #66bb6a, #98d4a0)' }} />
            <div className="w-2 h-5 bg-green-500 rounded-full transform rotate-12" style={{ background: 'linear-gradient(to top, #7cb889, #a5d6a7)' }} />
          </div>
        </div>
      ))}

      {/* BIGGER Cottage */}
      <div className="absolute left-1/2 bottom-20 transform -translate-x-1/2">
        
        {/* Chimney - rounded */}
        <div className="absolute -top-24 right-24 w-20 h-32 rounded-t-xl rounded-b-sm transition-all duration-500" style={{ background: `linear-gradient(90deg, ${interpolateColor('#a1887f', '#3a2e2e', lampGlowIntensity)}, ${interpolateColor('#8d6e63', '#2a1e1e', lampGlowIntensity)}, ${interpolateColor('#7b5e57', '#1a1010', lampGlowIntensity)})` }} />
        <div className="absolute right-20 w-28 h-7 rounded-full transition-all duration-500" style={{ top: -104, background: `linear-gradient(180deg, ${interpolateColor('#8d6e63', '#2a1e1e', lampGlowIntensity)}, ${interpolateColor('#6d4c41', '#1a1010', lampGlowIntensity)})` }} />
        
        {/* Soft smoke puffs */}
        <div className="absolute -top-32 right-24 transition-all duration-500" style={{ opacity: 1 - lampGlowIntensity * 0.7 }}>
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i}
              className="absolute rounded-full opacity-50"
              style={{
                width: 20 + i * 4,
                height: 20 + i * 4,
                background: lampGlowIntensity > 0.5 ? 'radial-gradient(circle, #4a4a4a, #3a3a3a)' : 'radial-gradient(circle, #e0e0e0, #bdbdbd)',
                animation: `floatSmoke 4s ease-in-out infinite`,
                animationDelay: `${i * 0.6}s`,
                left: i * 5,
                top: -i * 20,
                filter: 'blur(2px)'
              }}
            />
          ))}
        </div>

        {/* Soft rounded roof */}
        <div className="relative transition-all duration-500">
          <div style={{ 
            width: 620,
            height: 110,
            borderRadius: '310px 310px 0 0',
            background: roofGradient,
            boxShadow: 'inset 0 10px 20px rgba(255,255,255,0.2)'
          }}>
            {/* Roof shingles effect - soft */}
            <div className="absolute inset-4 rounded-t-full opacity-30" style={{ background: 'repeating-linear-gradient(180deg, transparent, transparent 8px, rgba(0,0,0,0.1) 8px, rgba(0,0,0,0.1) 16px)' }} />
          </div>
        </div>

        {/* House body - larger and softer */}
        <div className="relative rounded-b-3xl transition-all duration-500" style={{ width: 540, height: 340, background: houseGradient, marginLeft: 40, marginRight: 40 }}>
          
          {/* Wisteria vines on left wall */}
          <div className="absolute top-0 left-0 w-24 h-full overflow-hidden transition-all duration-500" style={{ filter: plantDimming }}>
            {/* Vine stems */}
            <div className="absolute top-0 left-4 w-1.5 h-full rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            <div className="absolute top-0 left-10 w-1 h-3/4 rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            <div className="absolute top-20 left-16 w-1 h-1/2 rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            {/* Wisteria flower clusters - purple cascading */}
            {[
              { top: 20, left: 2, height: 50 },
              { top: 60, left: 8, height: 45 },
              { top: 40, left: 14, height: 55 },
              { top: 100, left: 4, height: 40 },
              { top: 130, left: 12, height: 50 },
              { top: 90, left: 18, height: 35 },
              { top: 170, left: 6, height: 45 },
              { top: 200, left: 14, height: 40 },
              { top: 160, left: 20, height: 50 },
            ].map((cluster, i) => (
              <div key={i} className="absolute flex flex-col items-center" style={{ top: cluster.top, left: cluster.left }}>
                {[...Array(6)].map((_, j) => (
                  <div key={j} className="flex gap-0.5 -mt-1" style={{ opacity: 1 - j * 0.1 }}>
                    {[...Array(3 - Math.floor(j / 2))].map((_, k) => (
                      <div key={k} className="rounded-full" style={{ 
                        width: 6 - j * 0.5, 
                        height: 6 - j * 0.5, 
                        backgroundColor: j % 2 === 0 ? '#b39ddb' : '#ce93d8',
                        boxShadow: '0 0 3px rgba(179,157,219,0.5)'
                      }} />
                    ))}
                  </div>
                ))}
              </div>
            ))}
            {/* Leaves */}
            {[
              { top: 15, left: 6 }, { top: 55, left: 12 }, { top: 35, left: 2 },
              { top: 95, left: 8 }, { top: 125, left: 16 }, { top: 165, left: 4 },
              { top: 195, left: 10 }, { top: 85, left: 20 }, { top: 145, left: 6 },
            ].map((leaf, i) => (
              <div key={i} className="absolute w-4 h-2 rounded-full" style={{ 
                top: leaf.top, 
                left: leaf.left, 
                backgroundColor: '#81c784',
                transform: `rotate(${i % 2 === 0 ? -30 : 30}deg)`
              }} />
            ))}
          </div>

          {/* Wisteria vines on right wall */}
          <div className="absolute top-0 right-0 w-24 h-full overflow-hidden transition-all duration-500" style={{ filter: plantDimming }}>
            {/* Vine stems */}
            <div className="absolute top-0 right-4 w-1.5 h-full rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            <div className="absolute top-0 right-10 w-1 h-3/4 rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            <div className="absolute top-20 right-16 w-1 h-1/2 rounded-full" style={{ background: 'linear-gradient(180deg, #6d4c41, #5d4037)' }} />
            {/* Wisteria flower clusters */}
            {[
              { top: 25, right: 2, height: 50 },
              { top: 70, right: 8, height: 45 },
              { top: 45, right: 14, height: 55 },
              { top: 110, right: 4, height: 40 },
              { top: 140, right: 12, height: 50 },
              { top: 95, right: 18, height: 35 },
              { top: 180, right: 6, height: 45 },
              { top: 210, right: 14, height: 40 },
              { top: 165, right: 20, height: 50 },
            ].map((cluster, i) => (
              <div key={i} className="absolute flex flex-col items-center" style={{ top: cluster.top, right: cluster.right }}>
                {[...Array(6)].map((_, j) => (
                  <div key={j} className="flex gap-0.5 -mt-1" style={{ opacity: 1 - j * 0.1 }}>
                    {[...Array(3 - Math.floor(j / 2))].map((_, k) => (
                      <div key={k} className="rounded-full" style={{ 
                        width: 6 - j * 0.5, 
                        height: 6 - j * 0.5, 
                        backgroundColor: j % 2 === 0 ? '#b39ddb' : '#ce93d8',
                        boxShadow: '0 0 3px rgba(179,157,219,0.5)'
                      }} />
                    ))}
                  </div>
                ))}
              </div>
            ))}
            {/* Leaves */}
            {[
              { top: 20, right: 6 }, { top: 65, right: 12 }, { top: 40, right: 2 },
              { top: 105, right: 8 }, { top: 135, right: 16 }, { top: 175, right: 4 },
              { top: 205, right: 10 }, { top: 90, right: 20 }, { top: 155, right: 6 },
            ].map((leaf, i) => (
              <div key={i} className="absolute w-4 h-2 rounded-full" style={{ 
                top: leaf.top, 
                right: leaf.right, 
                backgroundColor: '#81c784',
                transform: `rotate(${i % 2 === 0 ? 30 : -30}deg)`
              }} />
            ))}
          </div>

          {/* Flowers around the base of the cottage */}
          {/* Left side garden bed - mixed flowers */}
          <div className="absolute -bottom-4 -left-12 flex items-end gap-1 transition-all duration-500" style={{ filter: plantDimming }}>
            {[
              { type: 'tulip', color: '#e91e63', height: 38 },
              { type: 'daisy', color: '#fff', height: 32 },
              { type: 'lavender', color: '#9c27b0', height: 36 },
              { type: 'rose', color: '#f48fb1', height: 34 },
              { type: 'tulip', color: '#ff5722', height: 40 },
              { type: 'pansy', color: '#7c4dff', height: 26 },
              { type: 'daisy', color: '#fff', height: 30 },
              { type: 'sunflower', color: '#ffc107', height: 46 },
              { type: 'lavender', color: '#9c27b0', height: 34 },
              { type: 'tulip', color: '#f44336', height: 36 },
              { type: 'rose', color: '#ec407a', height: 32 },
              { type: 'pansy', color: '#536dfe', height: 24 },
              { type: 'daisy', color: '#fff', height: 28 },
              { type: 'tulip', color: '#e91e63', height: 42 },
              { type: 'lavender', color: '#9c27b0', height: 38 },
            ].map((flower, i) => (
              <div key={`left-${i}`} className="relative" style={{ width: flower.type === 'sunflower' ? 20 : 14, height: flower.height }}>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-600" style={{ width: flower.type === 'sunflower' ? 2 : 1, height: flower.height - 14 }} />
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                  {flower.type === 'tulip' && (
                    <div className="rounded-t-full" style={{ width: 10, height: 14, backgroundColor: flower.color }} />
                  )}
                  {flower.type === 'daisy' && (
                    <div className="relative">
                      <div className="rounded-full bg-white" style={{ width: 12, height: 12 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: -5, left: 2 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: 2, left: -5 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: 2, right: -5 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, bottom: -5, left: 2 }} />
                      <div className="absolute rounded-full bg-yellow-400" style={{ width: 6, height: 6, top: 3, left: 3 }} />
                    </div>
                  )}
                  {flower.type === 'lavender' && (
                    <div className="flex flex-col items-center gap-0.5">
                      {[...Array(5)].map((_, j) => (
                        <div key={j} className="rounded-full" style={{ width: 4 - j * 0.3, height: 4 - j * 0.3, backgroundColor: flower.color }} />
                      ))}
                    </div>
                  )}
                  {flower.type === 'rose' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 12, height: 12, backgroundColor: flower.color, boxShadow: 'inset 2px 2px 4px rgba(0,0,0,0.2)' }} />
                      <div className="absolute rounded-full" style={{ width: 6, height: 6, backgroundColor: flower.color, top: 3, left: 3, boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)' }} />
                    </div>
                  )}
                  {flower.type === 'pansy' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color }} />
                      <div className="absolute rounded-full bg-yellow-300" style={{ width: 4, height: 4, top: 3, left: 3 }} />
                    </div>
                  )}
                  {flower.type === 'sunflower' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 16, height: 16, backgroundColor: flower.color }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: -6, left: 3 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: 3, left: -6 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: 3, right: -6 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, bottom: -6, left: 3 }} />
                      <div className="absolute rounded-full bg-amber-800" style={{ width: 10, height: 10, top: 3, left: 3 }} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Right side garden bed - mixed flowers */}
          <div className="absolute -bottom-4 -right-12 flex items-end gap-1 transition-all duration-500" style={{ filter: plantDimming }}>
            {[
              { type: 'lavender', color: '#9c27b0', height: 34 },
              { type: 'sunflower', color: '#ffb300', height: 48 },
              { type: 'daisy', color: '#fff', height: 30 },
              { type: 'tulip', color: '#e91e63', height: 38 },
              { type: 'rose', color: '#f48fb1', height: 32 },
              { type: 'pansy', color: '#ffab00', height: 26 },
              { type: 'tulip', color: '#f44336', height: 36 },
              { type: 'lavender', color: '#9c27b0', height: 38 },
              { type: 'daisy', color: '#fff', height: 28 },
              { type: 'rose', color: '#ec407a', height: 34 },
              { type: 'sunflower', color: '#ffc107', height: 44 },
              { type: 'pansy', color: '#ff6d00', height: 24 },
              { type: 'tulip', color: '#ff5722', height: 40 },
              { type: 'daisy', color: '#fff', height: 32 },
              { type: 'lavender', color: '#9c27b0', height: 36 },
            ].map((flower, i) => (
              <div key={`right-${i}`} className="relative" style={{ width: flower.type === 'sunflower' ? 20 : 14, height: flower.height }}>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-600" style={{ width: flower.type === 'sunflower' ? 2 : 1, height: flower.height - 14 }} />
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                  {flower.type === 'tulip' && (
                    <div className="rounded-t-full" style={{ width: 10, height: 14, backgroundColor: flower.color }} />
                  )}
                  {flower.type === 'daisy' && (
                    <div className="relative">
                      <div className="rounded-full bg-white" style={{ width: 12, height: 12 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: -5, left: 2 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: 2, left: -5 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, top: 2, right: -5 }} />
                      <div className="absolute rounded-full bg-white" style={{ width: 8, height: 8, bottom: -5, left: 2 }} />
                      <div className="absolute rounded-full bg-yellow-400" style={{ width: 6, height: 6, top: 3, left: 3 }} />
                    </div>
                  )}
                  {flower.type === 'lavender' && (
                    <div className="flex flex-col items-center gap-0.5">
                      {[...Array(5)].map((_, j) => (
                        <div key={j} className="rounded-full" style={{ width: 4 - j * 0.3, height: 4 - j * 0.3, backgroundColor: flower.color }} />
                      ))}
                    </div>
                  )}
                  {flower.type === 'rose' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 12, height: 12, backgroundColor: flower.color, boxShadow: 'inset 2px 2px 4px rgba(0,0,0,0.2)' }} />
                      <div className="absolute rounded-full" style={{ width: 6, height: 6, backgroundColor: flower.color, top: 3, left: 3, boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)' }} />
                    </div>
                  )}
                  {flower.type === 'pansy' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color }} />
                      <div className="absolute rounded-full bg-amber-900" style={{ width: 4, height: 4, top: 3, left: 3 }} />
                    </div>
                  )}
                  {flower.type === 'sunflower' && (
                    <div className="relative">
                      <div className="rounded-full" style={{ width: 16, height: 16, backgroundColor: flower.color }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: -6, left: 3 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: 3, left: -6 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, top: 3, right: -6 }} />
                      <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, bottom: -6, left: 3 }} />
                      <div className="absolute rounded-full bg-amber-800" style={{ width: 10, height: 10, top: 3, left: 3 }} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Front garden flowers (near door) - more mixed */}
          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 flex items-end justify-center transition-all duration-500" style={{ width: 400, filter: plantDimming }}>
            {/* Left of door */}
            <div className="flex items-end gap-1">
              {[
                { type: 'pansy', color: '#7c4dff', height: 24 },
                { type: 'daisy', color: '#fff', height: 26 },
                { type: 'tulip', color: '#e91e63', height: 30 },
                { type: 'lavender', color: '#9c27b0', height: 28 },
                { type: 'rose', color: '#f48fb1', height: 26 },
                { type: 'pansy', color: '#536dfe', height: 22 },
                { type: 'daisy', color: '#fff', height: 24 },
              ].map((flower, i) => (
                <div key={`front-l-${i}`} className="relative" style={{ width: 12, height: flower.height }}>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-600" style={{ width: 1, height: flower.height - 10 }} />
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                    {flower.type === 'tulip' && <div className="rounded-t-full" style={{ width: 8, height: 12, backgroundColor: flower.color }} />}
                    {flower.type === 'daisy' && (
                      <div className="relative">
                        <div className="rounded-full bg-white" style={{ width: 10, height: 10 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: -4, left: 2 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: 2, left: -4 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: 2, right: -4 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, bottom: -4, left: 2 }} />
                        <div className="absolute rounded-full bg-yellow-400" style={{ width: 5, height: 5, top: 2.5, left: 2.5 }} />
                      </div>
                    )}
                    {flower.type === 'lavender' && (
                      <div className="flex flex-col items-center gap-0.5">
                        {[...Array(4)].map((_, j) => (
                          <div key={j} className="rounded-full" style={{ width: 3, height: 3, backgroundColor: flower.color }} />
                        ))}
                      </div>
                    )}
                    {flower.type === 'rose' && (
                      <div className="relative">
                        <div className="rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.2)' }} />
                        <div className="absolute rounded-full" style={{ width: 5, height: 5, backgroundColor: flower.color, top: 2.5, left: 2.5, boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)' }} />
                      </div>
                    )}
                    {flower.type === 'pansy' && (
                      <div className="relative">
                        <div className="rounded-full" style={{ width: 9, height: 9, backgroundColor: flower.color }} />
                        <div className="absolute rounded-full bg-yellow-300" style={{ width: 3, height: 3, top: 3, left: 3 }} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* Spacer for door */}
            <div style={{ width: 190 }} />
            {/* Right of door */}
            <div className="flex items-end gap-1">
              {[
                { type: 'daisy', color: '#fff', height: 24 },
                { type: 'pansy', color: '#ffab00', height: 22 },
                { type: 'rose', color: '#ec407a', height: 26 },
                { type: 'lavender', color: '#9c27b0', height: 28 },
                { type: 'tulip', color: '#ff5722', height: 30 },
                { type: 'daisy', color: '#fff', height: 26 },
                { type: 'pansy', color: '#ff6d00', height: 24 },
              ].map((flower, i) => (
                <div key={`front-r-${i}`} className="relative" style={{ width: 12, height: flower.height }}>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-600" style={{ width: 1, height: flower.height - 10 }} />
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                    {flower.type === 'tulip' && <div className="rounded-t-full" style={{ width: 8, height: 12, backgroundColor: flower.color }} />}
                    {flower.type === 'daisy' && (
                      <div className="relative">
                        <div className="rounded-full bg-white" style={{ width: 10, height: 10 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: -4, left: 2 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: 2, left: -4 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, top: 2, right: -4 }} />
                        <div className="absolute rounded-full bg-white" style={{ width: 6, height: 6, bottom: -4, left: 2 }} />
                        <div className="absolute rounded-full bg-yellow-400" style={{ width: 5, height: 5, top: 2.5, left: 2.5 }} />
                      </div>
                    )}
                    {flower.type === 'lavender' && (
                      <div className="flex flex-col items-center gap-0.5">
                        {[...Array(4)].map((_, j) => (
                          <div key={j} className="rounded-full" style={{ width: 3, height: 3, backgroundColor: flower.color }} />
                        ))}
                      </div>
                    )}
                    {flower.type === 'rose' && (
                      <div className="relative">
                        <div className="rounded-full" style={{ width: 10, height: 10, backgroundColor: flower.color, boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.2)' }} />
                        <div className="absolute rounded-full" style={{ width: 5, height: 5, backgroundColor: flower.color, top: 2.5, left: 2.5, boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)' }} />
                      </div>
                    )}
                    {flower.type === 'pansy' && (
                      <div className="relative">
                        <div className="rounded-full" style={{ width: 9, height: 9, backgroundColor: flower.color }} />
                        <div className="absolute rounded-full bg-amber-900" style={{ width: 3, height: 3, top: 3, left: 3 }} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Soft window left */}
          <div className="absolute top-10 left-10 w-32 h-32 rounded-3xl overflow-hidden transition-all duration-500" style={{ 
            background: lampGlowIntensity > 0 
              ? `linear-gradient(135deg, ${interpolateColor('#e3f2fd', '#ffecb3', lampGlowIntensity)}, ${interpolateColor('#bbdefb', '#ffe082', lampGlowIntensity)})` 
              : 'linear-gradient(135deg, #e3f2fd, #bbdefb)', 
            border: `8px solid ${interpolateColor('#8d6e63', '#3d2e2e', lampGlowIntensity)}`, 
            boxShadow: lampGlowIntensity > 0 
              ? `0 0 ${30 * lampGlowIntensity}px ${10 * lampGlowIntensity}px rgba(255,236,179,${0.4 * lampGlowIntensity}), inset 0 0 20px rgba(255,200,100,${0.5 * lampGlowIntensity})` 
              : 'inset 0 0 20px rgba(135,206,250,0.5)'
          }}>
            <div className="absolute top-1/2 left-0 right-0 h-1.5 rounded-full transition-all duration-500" style={{ backgroundColor: interpolateColor('#a1887f', '#2d1e1e', lampGlowIntensity), transform: 'translateY(-50%)' }} />
            <div className="absolute left-1/2 top-0 bottom-0 w-1.5 rounded-full transition-all duration-500" style={{ backgroundColor: interpolateColor('#a1887f', '#2d1e1e', lampGlowIntensity), transform: 'translateX(-50%)' }} />
            {/* Curtains */}
            <div className="absolute top-0 left-0 w-6 h-full rounded-r-full transition-all duration-500" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(90deg, ${interpolateColor('#f8bbd9', '#d4a373', lampGlowIntensity)}, ${interpolateColor('#f48fb1', '#bc8a5f', lampGlowIntensity)})` : 'linear-gradient(90deg, #f8bbd9, #f48fb1)', opacity: 0.6 }} />
            <div className="absolute top-0 right-0 w-6 h-full rounded-l-full transition-all duration-500" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(270deg, ${interpolateColor('#f8bbd9', '#d4a373', lampGlowIntensity)}, ${interpolateColor('#f48fb1', '#bc8a5f', lampGlowIntensity)})` : 'linear-gradient(270deg, #f8bbd9, #f48fb1)', opacity: 0.6 }} />
          </div>
          {/* Flower box left - rounded */}
          <div className="absolute left-6 h-8 rounded-lg transition-all duration-500" style={{ top: 180, width: 144, background: `linear-gradient(180deg, ${interpolateColor('#8d6e63', '#3d2e2e', lampGlowIntensity)}, ${interpolateColor('#6d4c41', '#2d1e1e', lampGlowIntensity)})` }} />
          <div className="absolute left-10 flex gap-2 items-end transition-all duration-500" style={{ top: 162, filter: plantDimming }}>
            {['#f48fb1', '#ff8a80', '#f48fb1', '#ffab91'].map((c, i) => (
              <div key={i} className="relative" style={{ width: 24, height: 34 }}>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-500" style={{ width: 3, height: 16 }} />
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                  <div className="relative">
                    <div className="rounded-full" style={{ width: 14, height: 14, backgroundColor: c, boxShadow: `0 0 6px ${c}40` }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: -6, left: 2 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: 2, left: -6 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: 2, right: -6 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, bottom: -6, left: 2 }} />
                    <div className="absolute rounded-full bg-yellow-200" style={{ width: 7, height: 7, top: 3.5, left: 3.5 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Soft window right */}
          <div className="absolute top-10 right-10 w-32 h-32 rounded-3xl overflow-hidden transition-all duration-500" style={{ 
            background: lampGlowIntensity > 0 
              ? `linear-gradient(135deg, ${interpolateColor('#e3f2fd', '#ffecb3', lampGlowIntensity)}, ${interpolateColor('#bbdefb', '#ffe082', lampGlowIntensity)})` 
              : 'linear-gradient(135deg, #e3f2fd, #bbdefb)', 
            border: `8px solid ${interpolateColor('#8d6e63', '#3d2e2e', lampGlowIntensity)}`, 
            boxShadow: lampGlowIntensity > 0 
              ? `0 0 ${30 * lampGlowIntensity}px ${10 * lampGlowIntensity}px rgba(255,236,179,${0.4 * lampGlowIntensity}), inset 0 0 20px rgba(255,200,100,${0.5 * lampGlowIntensity})` 
              : 'inset 0 0 20px rgba(135,206,250,0.5)'
          }}>
            <div className="absolute top-1/2 left-0 right-0 h-1.5 rounded-full transition-all duration-500" style={{ backgroundColor: interpolateColor('#a1887f', '#2d1e1e', lampGlowIntensity), transform: 'translateY(-50%)' }} />
            <div className="absolute left-1/2 top-0 bottom-0 w-1.5 rounded-full transition-all duration-500" style={{ backgroundColor: interpolateColor('#a1887f', '#2d1e1e', lampGlowIntensity), transform: 'translateX(-50%)' }} />
            {/* Curtains */}
            <div className="absolute top-0 left-0 w-6 h-full rounded-r-full transition-all duration-500" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(90deg, ${interpolateColor('#b3e5fc', '#d4a373', lampGlowIntensity)}, ${interpolateColor('#81d4fa', '#bc8a5f', lampGlowIntensity)})` : 'linear-gradient(90deg, #b3e5fc, #81d4fa)', opacity: 0.6 }} />
            <div className="absolute top-0 right-0 w-6 h-full rounded-l-full transition-all duration-500" style={{ background: lampGlowIntensity > 0 ? `linear-gradient(270deg, ${interpolateColor('#b3e5fc', '#d4a373', lampGlowIntensity)}, ${interpolateColor('#81d4fa', '#bc8a5f', lampGlowIntensity)})` : 'linear-gradient(270deg, #b3e5fc, #81d4fa)', opacity: 0.6 }} />
          </div>
          {/* Flower box right - rounded */}
          <div className="absolute right-6 h-8 rounded-lg transition-all duration-500" style={{ top: 180, width: 144, background: `linear-gradient(180deg, ${interpolateColor('#8d6e63', '#3d2e2e', lampGlowIntensity)}, ${interpolateColor('#6d4c41', '#2d1e1e', lampGlowIntensity)})` }} />
          <div className="absolute right-10 flex gap-2 items-end transition-all duration-500" style={{ top: 162, filter: plantDimming }}>
            {['#fff59d', '#ffcc80', '#fff59d', '#ffe082'].map((c, i) => (
              <div key={i} className="relative" style={{ width: 24, height: 34 }}>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-full bg-green-500" style={{ width: 3, height: 16 }} />
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                  <div className="relative">
                    <div className="rounded-full" style={{ width: 14, height: 14, backgroundColor: c, boxShadow: `0 0 6px ${c}40` }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: -6, left: 2 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: 2, left: -6 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, top: 2, right: -6 }} />
                    <div className="absolute rounded-full" style={{ width: 10, height: 10, backgroundColor: c, bottom: -6, left: 2 }} />
                    <div className="absolute rounded-full bg-yellow-200" style={{ width: 7, height: 7, top: 3.5, left: 3.5 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Door frame - soft and rounded */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-t-full p-3 transition-all duration-500" style={{ width: 180, height: 280, background: `linear-gradient(180deg, ${interpolateColor('#6d4c41', '#2d1e1e', lampGlowIntensity)}, ${interpolateColor('#5d4037', '#1d1010', lampGlowIntensity)})` }}>
            
            {/* Door interior (visible when open) */}
            <div className="absolute inset-3 rounded-t-full overflow-hidden transition-all duration-500" style={{ 
              background: lampGlowIntensity > 0 
                ? `linear-gradient(180deg, ${interpolateColor('#4a3c6d', '#2a1a0a', lampGlowIntensity)} 0%, ${interpolateColor('#3d2e5c', '#1a0f05', lampGlowIntensity)} 100%)`
                : 'linear-gradient(180deg, #4a3c6d 0%, #3d2e5c 100%)'
            }}>
              
              {/* Cozy interior warm glow - much stronger at night */}
              <div className="absolute inset-0 rounded-t-full transition-all duration-500" style={{ 
                background: lampGlowIntensity > 0
                  ? `radial-gradient(ellipse at center bottom, rgba(255,180,100,${0.3 + lampGlowIntensity * 0.5}), rgba(255,150,50,${lampGlowIntensity * 0.3}) 40%, transparent 75%)`
                  : 'radial-gradient(ellipse at center bottom, rgba(255,200,150,0.3), transparent 70%)'
              }} />
              
              {/* Warm light from above (like a ceiling lamp) - night only */}
              {lampGlowIntensity > 0 && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 rounded-b-full transition-all duration-500" style={{
                  width: 120,
                  height: 80,
                  background: `radial-gradient(ellipse at center top, rgba(255,236,179,${lampGlowIntensity * 0.6}), rgba(255,200,100,${lampGlowIntensity * 0.3}) 50%, transparent 80%)`,
                }} />
              )}
              
              {/* Side wall warm reflections at night */}
              {lampGlowIntensity > 0 && (
                <>
                  <div className="absolute top-10 left-2 w-8 h-32 rounded-full opacity-40" style={{
                    background: `linear-gradient(180deg, rgba(255,200,150,${lampGlowIntensity * 0.5}), transparent)`
                  }} />
                  <div className="absolute top-10 right-2 w-8 h-32 rounded-full opacity-40" style={{
                    background: `linear-gradient(180deg, rgba(255,200,150,${lampGlowIntensity * 0.5}), transparent)`
                  }} />
                </>
              )}
              
              {/* Interior floor - warmer at night */}
              <div className="absolute bottom-0 left-0 right-0 h-20 rounded-t-lg transition-all duration-500" style={{ 
                background: lampGlowIntensity > 0
                  ? `linear-gradient(180deg, ${interpolateColor('#d7ccc8', '#8b7355', lampGlowIntensity)}, ${interpolateColor('#bcaaa4', '#6b5344', lampGlowIntensity)})`
                  : 'linear-gradient(180deg, #d7ccc8, #bcaaa4)',
                boxShadow: lampGlowIntensity > 0 ? `inset 0 10px 30px rgba(255,200,100,${lampGlowIntensity * 0.3})` : 'none'
              }} />
              
              {/* Cozy hanging lamp at night */}
              {lampGlowIntensity > 0.3 && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                  {/* Lamp cord */}
                  <div className="w-0.5 h-8 bg-gray-600 mx-auto" />
                  {/* Lamp shade */}
                  <div className="relative">
                    <div className="w-16 h-8 rounded-b-full mx-auto" style={{
                      background: 'linear-gradient(180deg, #fff8e1, #ffe082)',
                      boxShadow: `0 0 ${30 * lampGlowIntensity}px ${15 * lampGlowIntensity}px rgba(255,220,150,${lampGlowIntensity * 0.6})`,
                      opacity: lampGlowIntensity
                    }} />
                    {/* Light bulb glow */}
                    <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full" style={{
                      background: 'radial-gradient(circle, #fff, #ffe082)',
                      boxShadow: `0 0 ${20 * lampGlowIntensity}px rgba(255,200,100,${lampGlowIntensity})`
                    }} />
                  </div>
                </div>
              )}
              
              {/* Characters container */}
              {doorOpen && (
                <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 flex items-end transition-all duration-500" style={{
                  filter: lampGlowIntensity > 0 ? `drop-shadow(0 0 ${15 * lampGlowIntensity}px rgba(255,200,100,${lampGlowIntensity * 0.5})) brightness(${1 - lampGlowIntensity * 0.1}) sepia(${lampGlowIntensity * 0.2})` : 'none'
                }}>
                  
                  {/* Purple Koala - bigger */}
                  <div className={`relative transition-transform duration-1000 ${showKiss ? 'translate-x-5' : ''}`}>
                    {/* Body */}
                    <div className="rounded-full relative" style={{ width: 80, height: 96, background: 'radial-gradient(circle at 30% 30%, #b39ddb, #9575cd)' }}>
                      {/* Belly */}
                      <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 rounded-full" style={{ width: 52, height: 60, background: 'radial-gradient(circle, #e1bee7, #ce93d8)' }} />
                    </div>
                    {/* Head */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 rounded-full" style={{ top: -70, width: 96, height: 80, background: 'radial-gradient(circle at 30% 30%, #b39ddb, #9575cd)' }}>
                      {/* Fluffy ears */}
                      <div className="absolute -top-2 -left-5 w-12 h-12 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #b39ddb, #9575cd)' }} />
                      <div className="absolute top-0 -left-2 w-7 h-7 rounded-full" style={{ background: 'radial-gradient(circle, #e1bee7, #ce93d8)' }} />
                      <div className="absolute -top-2 -right-5 w-12 h-12 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #b39ddb, #9575cd)' }} />
                      <div className="absolute top-0 -right-2 w-7 h-7 rounded-full" style={{ background: 'radial-gradient(circle, #e1bee7, #ce93d8)' }} />
                      {/* Sweet face */}
                      <div className="absolute top-6 left-5 w-4 h-4 rounded-full bg-gray-800" />
                      <div className="absolute top-5 left-6 w-1.5 h-1.5 rounded-full bg-white" />
                      <div className="absolute top-6 right-5 w-4 h-4 rounded-full bg-gray-800" />
                      <div className="absolute top-5 right-6 w-1.5 h-1.5 rounded-full bg-white" />
                      {/* Big soft nose */}
                      <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-6 h-5 rounded-full bg-gray-700" />
                      {/* Rosy cheeks */}
                      <div className="absolute top-12 left-2 w-5 h-3 rounded-full opacity-70" style={{ backgroundColor: '#f48fb1' }} />
                      <div className="absolute top-12 right-2 w-5 h-3 rounded-full opacity-70" style={{ backgroundColor: '#f48fb1' }} />
                    </div>
                    {/* Soft arms */}
                    <div className="absolute top-4 -left-4 w-7 h-12 rounded-full transform rotate-12" style={{ background: 'radial-gradient(circle at 30% 30%, #b39ddb, #9575cd)' }} />
                    <div className="absolute top-4 -right-4 w-7 h-12 rounded-full transform -rotate-12" style={{ background: 'radial-gradient(circle at 70% 30%, #b39ddb, #9575cd)' }} />
                  </div>

                  {/* Yellow Cat - bigger */}
                  <div className={`relative transition-transform duration-1000 ${showKiss ? '-translate-x-5' : ''}`}>
                    {/* Body */}
                    <div className="rounded-full relative" style={{ width: 72, height: 88, background: 'radial-gradient(circle at 30% 30%, #fff59d, #ffee58)' }}>
                      {/* Belly */}
                      <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 rounded-full" style={{ width: 48, height: 54, background: 'radial-gradient(circle, #fffde7, #fff9c4)' }} />
                    </div>
                    {/* Head */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 rounded-full" style={{ top: -60, width: 80, height: 68, background: 'radial-gradient(circle at 30% 30%, #fff59d, #ffee58)' }}>
                      {/* Pointy cat ears */}
                      <div className="absolute -top-4 left-1" style={{ width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: '22px solid #ffee58', transform: 'rotate(-20deg)' }} />
                      <div className="absolute -top-1 left-4" style={{ width: 0, height: 0, borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderBottom: '14px solid #ffcc80', transform: 'rotate(-20deg)' }} />
                      <div className="absolute -top-4 right-1" style={{ width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: '22px solid #ffee58', transform: 'rotate(20deg)' }} />
                      <div className="absolute -top-1 right-4" style={{ width: 0, height: 0, borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderBottom: '14px solid #ffcc80', transform: 'rotate(20deg)' }} />
                      {/* Cute face */}
                      <div className="absolute top-5 left-4 w-4 h-4 rounded-full bg-gray-800" />
                      <div className="absolute top-4 left-5 w-1.5 h-1.5 rounded-full bg-white" />
                      <div className="absolute top-5 right-4 w-4 h-4 rounded-full bg-gray-800" />
                      <div className="absolute top-4 right-5 w-1.5 h-1.5 rounded-full bg-white" />
                      {/* Little pink nose */}
                      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-4 h-3 rounded-full" style={{ backgroundColor: '#f48fb1' }} />
                      {/* Soft whiskers */}
                      <div className="absolute top-11 left-2 w-5 h-0.5 rounded-full bg-gray-400 transform -rotate-6" />
                      <div className="absolute top-12 left-1 w-5 h-0.5 rounded-full bg-gray-400" />
                      <div className="absolute top-11 right-2 w-5 h-0.5 rounded-full bg-gray-400 transform rotate-6" />
                      <div className="absolute top-12 right-1 w-5 h-0.5 rounded-full bg-gray-400" />
                      {/* Rosy cheeks */}
                      <div className="absolute top-9 left-1 w-4 h-2 rounded-full opacity-60" style={{ backgroundColor: '#ffab91' }} />
                      <div className="absolute top-9 right-1 w-4 h-2 rounded-full opacity-60" style={{ backgroundColor: '#ffab91' }} />
                    </div>
                    {/* Fluffy tail */}
                    <div className="absolute bottom-10 -right-6 w-6 h-14 rounded-full" style={{ background: 'radial-gradient(circle at 50% 30%, #fff59d, #fdd835)', transform: 'rotate(40deg)' }} />
                    {/* Soft arms */}
                    <div className="absolute top-4 -left-3 w-6 h-11 rounded-full transform rotate-12" style={{ background: 'radial-gradient(circle at 30% 30%, #fff59d, #ffee58)' }} />
                    <div className="absolute top-4 -right-3 w-6 h-11 rounded-full transform -rotate-12" style={{ background: 'radial-gradient(circle at 70% 30%, #fff59d, #ffee58)' }} />
                  </div>

                  {/* Kiss hearts */}
                  {showKiss && (
                    <div className="absolute -top-24 left-1/2 transform -translate-x-1/2">
                      <div className="text-4xl" style={{ animation: 'pulse 1s ease-in-out infinite' }}>❤️</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Door - soft and rounded */}
            <div 
              className={`absolute inset-3 rounded-t-full cursor-pointer transition-all duration-1000 ease-in-out origin-left ${doorOpen ? 'scale-x-0' : ''}`}
              style={{ 
                background: `linear-gradient(135deg, ${interpolateColor('#8d6e63', '#3d2e2e', lampGlowIntensity)} 0%, ${interpolateColor('#6d4c41', '#2d1e1e', lampGlowIntensity)} 50%, ${interpolateColor('#5d4037', '#1d1010', lampGlowIntensity)} 100%)`,
                boxShadow: doorOpen ? 'none' : 'inset -8px 0 15px rgba(0,0,0,0.2), inset 3px 0 8px rgba(255,255,255,0.1)'
              }}
              onClick={handleDoorClick}
            >
              {/* Soft door panels */}
              <div className="absolute top-10 left-6 right-6 h-20 rounded-3xl opacity-40 transition-all duration-500" style={{ border: `4px solid ${interpolateColor('#5d4037', '#1d1010', lampGlowIntensity)}` }} />
              <div className="absolute top-36 left-6 right-6 h-24 rounded-3xl opacity-40 transition-all duration-500" style={{ border: `4px solid ${interpolateColor('#5d4037', '#1d1010', lampGlowIntensity)}` }} />
              {/* Shiny door knob */}
              <div className="absolute top-1/2 right-5 w-6 h-6 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #ffd54f, #f9a825)', boxShadow: '0 0 12px rgba(255,215,0,0.5)' }} />
              {/* Animated knock knock text */}
              {!doorOpen && (
                <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 flex gap-3">
                  <div style={{ 
                    animation: 'knockPop1 2s ease-in-out infinite',
                    fontSize: '1.5rem',
                    fontFamily: 'Georgia, serif',
                    fontWeight: 'bold',
                    color: lampGlowIntensity > 0.5 ? '#ffecb3' : '#5d4037',
                    textShadow: lampGlowIntensity > 0.5 ? '0 0 10px rgba(255,236,179,0.5), 2px 2px 4px rgba(0,0,0,0.4)' : '2px 2px 4px rgba(0,0,0,0.2)'
                  }}>
                    Knock
                  </div>
                  <div style={{ 
                    animation: 'knockPop2 2s ease-in-out infinite',
                    fontSize: '1.5rem',
                    fontFamily: 'Georgia, serif',
                    fontWeight: 'bold',
                    color: lampGlowIntensity > 0.5 ? '#ffecb3' : '#5d4037',
                    textShadow: lampGlowIntensity > 0.5 ? '0 0 10px rgba(255,236,179,0.5), 2px 2px 4px rgba(0,0,0,0.4)' : '2px 2px 4px rgba(0,0,0,0.2)'
                  }}>
                    Knock!
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Soft welcome mat */}
          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-56 h-8 rounded-full transition-all duration-500" style={{ background: `linear-gradient(180deg, ${interpolateColor('#a1887f', '#3a2a2a', lampGlowIntensity)}, ${interpolateColor('#8d6e63', '#2a1a1a', lampGlowIntensity)})` }} />
        </div>
      </div>

      {/* Soft round bushes near cottage */}
      <div className="absolute bottom-20 left-1/4 flex -space-x-4 transition-all duration-1000">
        <div className="w-16 h-12 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)', filter: plantDimming }} />
        <div className="w-20 h-16 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #81c784, #4caf50)', filter: plantDimming }} />
        <div className="w-14 h-10 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)', filter: plantDimming }} />
      </div>
      <div className="absolute bottom-20 right-1/4 flex -space-x-4 transition-all duration-500">
        <div className="w-14 h-11 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)', filter: plantDimming }} />
        <div className="w-18 h-14 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #81c784, #4caf50)', width: 72, filter: plantDimming }} />
        <div className="w-12 h-10 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%, #a5d6a7, #66bb6a)', filter: plantDimming }} />
      </div>

      {/* Garden Lamps */}
      {/* Left lamp */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2" style={{ marginLeft: -220 }}>
        {/* Lamp post */}
        <div className="relative">
          {/* Post */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-sm transition-all duration-500" style={{ 
            width: 6, 
            height: 70, 
            background: `linear-gradient(90deg, ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)}, ${interpolateColor('#4e342e', '#1a1a1a', lampGlowIntensity)})`
          }} />
          {/* Post base */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-sm transition-all duration-500" style={{ 
            width: 14, 
            height: 8, 
            background: `linear-gradient(180deg, ${interpolateColor('#6d4c41', '#3a3a3a', lampGlowIntensity)}, ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)})`
          }} />
          {/* Lantern holder */}
          <div className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-500" style={{ 
            bottom: 65,
            width: 12, 
            height: 4, 
            background: interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity),
            borderRadius: 2
          }} />
          {/* Lantern */}
          <div className="absolute left-1/2 transform -translate-x-1/2 rounded-t-lg transition-all duration-500" style={{ 
            bottom: 69,
            width: 18, 
            height: 24,
            background: lampGlowIntensity > 0 
              ? `linear-gradient(180deg, ${interpolateColor('#e0e0e0', '#fff8e1', lampGlowIntensity)}, ${interpolateColor('#bdbdbd', '#ffe082', lampGlowIntensity)})` 
              : 'linear-gradient(180deg, #e0e0e0, #bdbdbd)',
            boxShadow: lampGlowIntensity > 0 
              ? `0 0 ${30 * lampGlowIntensity}px ${15 * lampGlowIntensity}px rgba(255,236,179,${0.4 * lampGlowIntensity}), 0 0 ${60 * lampGlowIntensity}px ${30 * lampGlowIntensity}px rgba(255,200,100,${0.2 * lampGlowIntensity})` 
              : 'none',
            border: `2px solid ${interpolateColor('#5d4037', '#3a3a3a', lampGlowIntensity)}`
          }} />
          {/* Lantern top */}
          <div className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-500" style={{ 
            bottom: 93,
            width: 0, 
            height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderBottom: `10px solid ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)}`
          }} />
          {/* Light glow on ground */}
          {lampGlowIntensity > 0 && (
            <div className="absolute left-1/2 transform -translate-x-1/2 rounded-full" style={{
              bottom: -5,
              width: 60,
              height: 20,
              background: `radial-gradient(ellipse, rgba(255,236,179,${0.3 * lampGlowIntensity}) 0%, transparent 70%)`
            }} />
          )}
        </div>
      </div>

      {/* Right lamp */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2" style={{ marginLeft: 220 }}>
        {/* Lamp post */}
        <div className="relative">
          {/* Post */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-sm transition-all duration-500" style={{ 
            width: 6, 
            height: 70, 
            background: `linear-gradient(90deg, ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)}, ${interpolateColor('#4e342e', '#1a1a1a', lampGlowIntensity)})`
          }} />
          {/* Post base */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 rounded-sm transition-all duration-500" style={{ 
            width: 14, 
            height: 8, 
            background: `linear-gradient(180deg, ${interpolateColor('#6d4c41', '#3a3a3a', lampGlowIntensity)}, ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)})`
          }} />
          {/* Lantern holder */}
          <div className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-500" style={{ 
            bottom: 65,
            width: 12, 
            height: 4, 
            background: interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity),
            borderRadius: 2
          }} />
          {/* Lantern */}
          <div className="absolute left-1/2 transform -translate-x-1/2 rounded-t-lg transition-all duration-500" style={{ 
            bottom: 69,
            width: 18, 
            height: 24,
            background: lampGlowIntensity > 0 
              ? `linear-gradient(180deg, ${interpolateColor('#e0e0e0', '#fff8e1', lampGlowIntensity)}, ${interpolateColor('#bdbdbd', '#ffe082', lampGlowIntensity)})` 
              : 'linear-gradient(180deg, #e0e0e0, #bdbdbd)',
            boxShadow: lampGlowIntensity > 0 
              ? `0 0 ${30 * lampGlowIntensity}px ${15 * lampGlowIntensity}px rgba(255,236,179,${0.4 * lampGlowIntensity}), 0 0 ${60 * lampGlowIntensity}px ${30 * lampGlowIntensity}px rgba(255,200,100,${0.2 * lampGlowIntensity})` 
              : 'none',
            border: `2px solid ${interpolateColor('#5d4037', '#3a3a3a', lampGlowIntensity)}`
          }} />
          {/* Lantern top */}
          <div className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-500" style={{ 
            bottom: 93,
            width: 0, 
            height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderBottom: `10px solid ${interpolateColor('#5d4037', '#2a2a2a', lampGlowIntensity)}`
          }} />
          {/* Light glow on ground */}
          {lampGlowIntensity > 0 && (
            <div className="absolute left-1/2 transform -translate-x-1/2 rounded-full" style={{
              bottom: -5,
              width: 60,
              height: 20,
              background: `radial-gradient(ellipse, rgba(255,236,179,${0.3 * lampGlowIntensity}) 0%, transparent 70%)`
            }} />
          )}
        </div>
      </div>

      {/* "I Love You" text - beautiful and romantic */}
      {showText && (
        <div 
          className="absolute top-1/4 left-0 whitespace-nowrap flex items-center gap-4"
          style={{
            animation: 'slideText 5s ease-in-out forwards',
          }}
        >
          {/* Decorative hearts left */}
          <div className="flex flex-col gap-1">
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', fontSize: '2rem' }}>❤️</div>
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.3s', fontSize: '2.5rem', marginLeft: 10 }}>❤️</div>
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.6s', fontSize: '1.8rem', marginLeft: 5 }}>❤️</div>
          </div>
          
          {/* Main text with gradient */}
          <div style={{ position: 'relative' }}>
            <span style={{
              fontSize: '5.5rem',
              fontFamily: "'Georgia', serif",
              fontWeight: 'bold',
              fontStyle: 'italic',
              background: 'linear-gradient(135deg, #ec407a 0%, #f48fb1 25%, #e91e63 50%, #f06292 75%, #ec407a 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.2))',
              letterSpacing: '2px'
            }}>
              I Love You
            </span>
            {/* Red hearts floating around text */}
            <span style={{ position: 'absolute', top: -20, left: 30, fontSize: '1.5rem', animation: 'pulse 1s ease-in-out infinite' }}>❤️</span>
            <span style={{ position: 'absolute', top: -15, right: 50, fontSize: '1.8rem', animation: 'pulse 1s ease-in-out infinite', animationDelay: '0.2s' }}>❤️</span>
            <span style={{ position: 'absolute', top: 0, left: 150, fontSize: '1.2rem', animation: 'pulse 1s ease-in-out infinite', animationDelay: '0.4s' }}>❤️</span>
            <span style={{ position: 'absolute', bottom: -15, left: 60, fontSize: '1.4rem', animation: 'pulse 1s ease-in-out infinite', animationDelay: '0.6s' }}>❤️</span>
            <span style={{ position: 'absolute', bottom: -10, right: 80, fontSize: '1.6rem', animation: 'pulse 1s ease-in-out infinite', animationDelay: '0.8s' }}>❤️</span>
            <span style={{ position: 'absolute', bottom: 20, right: 0, fontSize: '1.3rem', animation: 'pulse 1s ease-in-out infinite', animationDelay: '1s' }}>❤️</span>
          </div>
          
          {/* Decorative hearts right */}
          <div className="flex flex-col gap-1">
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.2s', fontSize: '1.8rem', marginLeft: 8 }}>❤️</div>
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.5s', fontSize: '2.5rem' }}>❤️</div>
            <div style={{ animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.8s', fontSize: '2rem', marginLeft: 12 }}>❤️</div>
          </div>
        </div>
      )}

      {/* Hearts floating up when kiss happens */}
      {showKiss && (
        <>
          {/* First wave of hearts */}
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2">
            {[...Array(18)].map((_, i) => (
              <div
                key={i}
                className="absolute"
                style={{
                  animation: 'floatUp 4s ease-out forwards',
                  animationDelay: `${i * 0.15}s`,
                  left: `${(i - 9) * 25}px`,
                  opacity: 0,
                  fontSize: `${1.5 + Math.random() * 2}rem`,
                  filter: 'blur(0.3px)'
                }}
              >
                {['💕', '💖', '💗', '❤️', '💜', '💛', '🧡', '💘', '💝', '💕', '💖', '💗', '❤️', '💜', '💛', '🧡', '💘', '💝'][i]}
              </div>
            ))}
          </div>
          {/* Second wave - delayed and different positions */}
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2">
            {[...Array(15)].map((_, i) => (
              <div
                key={`wave2-${i}`}
                className="absolute"
                style={{
                  animation: 'floatUp2 5s ease-out forwards',
                  animationDelay: `${1 + i * 0.2}s`,
                  left: `${(i - 7) * 35 + 15}px`,
                  opacity: 0,
                  fontSize: `${2 + Math.random() * 1.5}rem`,
                  filter: 'blur(0.3px)'
                }}
              >
                {['💖', '💗', '💕', '❤️', '💜', '🧡', '💛', '💘', '💝', '💖', '💗', '💕', '❤️', '💜', '🧡'][i]}
              </div>
            ))}
          </div>
          {/* Third wave - smaller hearts floating wider */}
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2">
            {[...Array(20)].map((_, i) => (
              <div
                key={`wave3-${i}`}
                className="absolute"
                style={{
                  animation: 'floatUp3 6s ease-out forwards',
                  animationDelay: `${2 + i * 0.15}s`,
                  left: `${(i - 10) * 28}px`,
                  opacity: 0,
                  fontSize: `${1.2 + Math.random() * 1.8}rem`,
                  filter: 'blur(0.4px)'
                }}
              >
                {['💕', '💖', '💗', '❤️', '💜', '💛', '🧡', '💘', '💝', '💕', '💖', '💗', '❤️', '💜', '💛', '🧡', '💘', '💝', '💕', '💖'][i]}
              </div>
            ))}
          </div>
          {/* Sparkle hearts near the couple */}
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2">
            {[...Array(10)].map((_, i) => (
              <div
                key={`sparkle-${i}`}
                className="absolute"
                style={{
                  animation: 'sparkleHeart 2s ease-in-out forwards',
                  animationDelay: `${i * 0.3}s`,
                  left: `${(i - 5) * 20}px`,
                  top: `${-20 - (i % 3) * 15}px`,
                  opacity: 0,
                  fontSize: '1.5rem'
                }}
              >
                ✨
              </div>
            ))}
          </div>
        </>
      )}

      <style>{`
        @keyframes cloudFloat1 {
          0% { transform: translateX(-300px); }
          100% { transform: translateX(calc(100vw + 300px)); }
        }
        @keyframes cloudFloat2 {
          0% { transform: translateX(-250px); }
          100% { transform: translateX(calc(100vw + 250px)); }
        }
        @keyframes cloudFloat3 {
          0% { transform: translateX(-200px); }
          100% { transform: translateX(calc(100vw + 200px)); }
        }
        @keyframes cloudFloat4 {
          0% { transform: translateX(-280px); }
          100% { transform: translateX(calc(100vw + 280px)); }
        }
        @keyframes cloudFloat5 {
          0% { transform: translateX(-220px); }
          100% { transform: translateX(calc(100vw + 220px)); }
        }
        @keyframes cloudFloat6 {
          0% { transform: translateX(-150px); }
          100% { transform: translateX(calc(100vw + 150px)); }
        }
        @keyframes cloudFloat7 {
          0% { transform: translateX(-260px); }
          100% { transform: translateX(calc(100vw + 260px)); }
        }
        @keyframes cloudFloat8 {
          0% { transform: translateX(-400px); }
          100% { transform: translateX(calc(100vw + 400px)); }
        }
        @keyframes floatSmoke {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
          50% { transform: translateY(-15px) scale(1.2); opacity: 0.3; }
        }
        @keyframes knockPop1 {
          0%, 100% { transform: scale(0); opacity: 0; }
          10% { transform: scale(1.2); opacity: 1; }
          20% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1); opacity: 1; }
          60% { transform: scale(0); opacity: 0; }
        }
        @keyframes knockPop2 {
          0%, 100% { transform: scale(0); opacity: 0; }
          20% { transform: scale(0); opacity: 0; }
          30% { transform: scale(1.2); opacity: 1; }
          40% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1); opacity: 1; }
          60% { transform: scale(0); opacity: 0; }
        }
        @keyframes slideText {
          0% { transform: translateX(-100%); }
          35% { transform: translateX(calc(50vw - 50%)); }
          65% { transform: translateX(calc(50vw - 50%)); }
          100% { transform: translateX(100vw); }
        }
        @keyframes floatUp {
          0% { transform: translateY(0) scale(0.5) rotate(0deg); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateY(-350px) scale(1.4) rotate(15deg); opacity: 0; }
        }
        @keyframes floatUp2 {
          0% { transform: translateY(0) scale(0.5) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(-400px) scale(1.6) rotate(-20deg); opacity: 0; }
        }
        @keyframes floatUp3 {
          0% { transform: translateY(0) scale(0.4) rotate(0deg); opacity: 0; }
          12% { opacity: 1; }
          100% { transform: translateY(-450px) scale(1.3) rotate(25deg); opacity: 0; }
        }
        @keyframes sparkleHeart {
          0% { transform: scale(0) rotate(0deg); opacity: 0; }
          20% { transform: scale(1.2) rotate(20deg); opacity: 1; }
          40% { transform: scale(0.9) rotate(-10deg); opacity: 1; }
          60% { transform: scale(1.1) rotate(15deg); opacity: 0.8; }
          100% { transform: scale(0) rotate(0deg); opacity: 0; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes firefly {
          0%, 100% { opacity: 0.3; transform: translate(0, 0); }
          25% { opacity: 1; transform: translate(10px, -15px); }
          50% { opacity: 0.6; transform: translate(-5px, -25px); }
          75% { opacity: 1; transform: translate(15px, -10px); }
        }
      `}</style>
    </div>
  );
}
