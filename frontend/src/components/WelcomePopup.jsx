import { useEffect, useRef, useState } from 'react';
import { Box, Card, Chip, Typography } from '@mui/material';

const SHOW_MS = 2000;
const LEAVE_MS = 420;

export default function WelcomePopup({ onDone }) {
  const [stage, setStage] = useState('in');
  const finishedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = (delay = 0) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (delay > 0) window.setTimeout(() => onDoneRef.current?.(), delay);
    else onDoneRef.current?.();
  };

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setStage('out'), SHOW_MS);
    const doneTimer = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        setStage('out');
        onDoneRef.current?.();
      }
    }, SHOW_MS + LEAVE_MS);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const skip = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setStage('out');
    window.setTimeout(() => onDoneRef.current?.(), 140);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      skip();
    }
  };

  return (
    <Box
      className={`welcome-overlay${stage === 'out' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome To FlyMate"
      tabIndex={-1}
      onClick={skip}
      onKeyDown={onKeyDown}
    >
      <Card
        className="welcome-card travel-hero-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative sky inside popup */}
        <Box className="wc-sky" aria-hidden="true">
          <span className="wc-sun" />
          <span className="wc-cloud wc-cloud-a" />
          <span className="wc-cloud wc-cloud-b" />
          <svg className="wc-route" viewBox="0 0 480 180" fill="none">
            <path d="M -20 150 C 90 110, 150 40, 260 62 S 420 125, 520 40" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
            <path d="M 30 178 C 140 150, 260 168, 480 118" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.6" strokeDasharray="2 10" strokeLinecap="round" />
            <g>
              <animateMotion dur="5.5s" repeatCount="indefinite" rotate="auto" path="M -20 150 C 90 110, 150 40, 260 62 S 420 125, 520 40" />
              <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#FFFFFF" fillOpacity="0.92" />
            </g>
          </svg>
        </Box>

        <Box className="wc-badge" aria-hidden="true">✈️</Box>
        <Chip
          label="FLYMATE · TRAVEL ASSISTANT"
          size="small"
          sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#FFFFFF', fontWeight: 800, fontSize: 10.5, letterSpacing: '.08em', border: '1px solid rgba(255,255,255,0.38)', mt: 1.2 }}
        />
        <Typography
          component="h2"
          sx={{ fontSize: { xs: 30, sm: 38 }, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.1, mt: 1.3, letterSpacing: '-0.6px' }}
        >
          Welcome To{' '}
          <Box
            component="span"
            sx={{
              background: 'linear-gradient(90deg, #FFE08A 0%, #FFB067 45%, #FF8A65 100%)',
              WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
            }}
          >
            FlyMate
          </Box>
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.90)', lineHeight: 1.65, mt: 1.1, maxWidth: 350, mx: 'auto' }}>
          Compare flights, plan trips and manage every journey — all in one colourful travel workspace.
        </Typography>

        <Box className="wc-track-wrap">
          <span className="wc-plane-run" aria-hidden="true">✈️</span>
          <Box className="wc-track">
            <span className="wc-progress" />
          </Box>
        </Box>
        <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: 'rgba(255,255,255,0.86)', mt: 1.1 }}>
          Taking you to sign in… <Box component="span" sx={{ opacity: 0.7, fontWeight: 600 }}>(click to skip)</Box>
        </Typography>
      </Card>
    </Box>
  );
}
