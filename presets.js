// MrBeast Thumbnail Generator — Preset Themes
const PRESETS = [
  {
    id: 'red-fury',
    name: 'Red Fury',
    swatchColors: ['#CC0000', '#FFD700', '#FFFFFF'],
    background: {
      type: 'gradient',
      gradient: { type: 'linear', angle: 135, stops: [[0, '#CC0000'], [1, '#FF4400']] }
    },
    textLayers: [
      {
        id: 'tl1', text: 'I GAVE',
        fontSize: 120, fontFamily: 'bebas', fontWeight: '700',
        color: '#FFFFFF', strokeColor: '#000000', strokeWidth: 14,
        shadowColor: 'rgba(0,0,0,0.85)', shadowBlur: 20, shadowOffsetX: 5, shadowOffsetY: 5,
        x: 0.05, y: 0.08, align: 'left', badge: false, badgeColor: '#CC0000'
      },
      {
        id: 'tl2', text: '$1,000,000',
        fontSize: 155, fontFamily: 'bebas', fontWeight: '700',
        color: '#FFD700', strokeColor: '#000000', strokeWidth: 18,
        shadowColor: 'rgba(0,0,0,0.9)', shadowBlur: 25, shadowOffsetX: 6, shadowOffsetY: 6,
        x: 0.05, y: 0.42, align: 'left', badge: true, badgeColor: '#880000'
      }
    ],
    imageLayer: { el: null, x: 0.55, y: 0.0, scale: 1.0, opacity: 1.0 },
    decorators: { showArrow: true, arrowDir: 'right', arrowX: 0.45, arrowY: 0.5, showStarburst: false }
  },
  {
    id: 'blue-legend',
    name: 'Blue Legend',
    swatchColors: ['#003399', '#00CCFF', '#FFFFFF'],
    background: {
      type: 'gradient',
      gradient: { type: 'linear', angle: 90, stops: [[0, '#003399'], [1, '#0099FF']] }
    },
    textLayers: [
      {
        id: 'tl1', text: 'LAST TO LEAVE',
        fontSize: 118, fontFamily: 'impact', fontWeight: '400',
        color: '#FFFFFF', strokeColor: '#000080', strokeWidth: 12,
        shadowColor: 'rgba(0,0,50,0.9)', shadowBlur: 18, shadowOffsetX: 4, shadowOffsetY: 4,
        x: 0.04, y: 0.07, align: 'left', badge: false, badgeColor: '#0044CC'
      },
      {
        id: 'tl2', text: 'WINS $500,000',
        fontSize: 105, fontFamily: 'impact', fontWeight: '400',
        color: '#00FFFF', strokeColor: '#000033', strokeWidth: 14,
        shadowColor: 'rgba(0,0,80,0.85)', shadowBlur: 22, shadowOffsetX: 5, shadowOffsetY: 5,
        x: 0.04, y: 0.52, align: 'left', badge: true, badgeColor: '#0044CC'
      }
    ],
    imageLayer: { el: null, x: 0.55, y: 0.0, scale: 1.0, opacity: 1.0 },
    decorators: { showArrow: false, arrowDir: 'right', arrowX: 0.5, arrowY: 0.5, showStarburst: true }
  },
  {
    id: 'gold-rush',
    name: 'Gold Rush',
    swatchColors: ['#1A1A00', '#FFD700', '#FF6600'],
    background: {
      type: 'solid',
      color: '#1A1A00'
    },
    textLayers: [
      {
        id: 'tl1', text: 'WORLD RECORD',
        fontSize: 130, fontFamily: 'bebas', fontWeight: '700',
        color: '#FFD700', strokeColor: '#FF6600', strokeWidth: 16,
        shadowColor: 'rgba(255,100,0,0.5)', shadowBlur: 30, shadowOffsetX: 4, shadowOffsetY: 4,
        x: 0.5, y: 0.07, align: 'center', badge: false, badgeColor: '#FF6600'
      },
      {
        id: 'tl2', text: '24 HOURS',
        fontSize: 180, fontFamily: 'bebas', fontWeight: '700',
        color: '#FF6600', strokeColor: '#FFD700', strokeWidth: 14,
        shadowColor: 'rgba(255,200,0,0.4)', shadowBlur: 25, shadowOffsetX: 4, shadowOffsetY: 4,
        x: 0.5, y: 0.40, align: 'center', badge: false, badgeColor: '#FF6600'
      }
    ],
    imageLayer: { el: null, x: 0.15, y: 0.1, scale: 0.75, opacity: 1.0 },
    decorators: { showArrow: false, arrowDir: 'right', arrowX: 0.5, arrowY: 0.5, showStarburst: true }
  },
  {
    id: 'dark-epic',
    name: 'Dark Epic',
    swatchColors: ['#330066', '#8800FF', '#FF00FF'],
    background: {
      type: 'gradient',
      gradient: { type: 'radial', stops: [[0, '#330066'], [1, '#000000']] }
    },
    textLayers: [
      {
        id: 'tl1', text: 'I SURVIVED',
        fontSize: 148, fontFamily: 'bebas', fontWeight: '700',
        color: '#FF00FF', strokeColor: '#000000', strokeWidth: 15,
        shadowColor: 'rgba(136,0,255,0.8)', shadowBlur: 35, shadowOffsetX: 4, shadowOffsetY: 4,
        x: 0.5, y: 0.08, align: 'center', badge: false, badgeColor: '#330066'
      },
      {
        id: 'tl2', text: '100 DAYS',
        fontSize: 130, fontFamily: 'bebas', fontWeight: '700',
        color: '#FFFFFF', strokeColor: '#8800FF', strokeWidth: 12,
        shadowColor: 'rgba(136,0,255,0.6)', shadowBlur: 28, shadowOffsetX: 3, shadowOffsetY: 3,
        x: 0.5, y: 0.52, align: 'center', badge: true, badgeColor: '#550088'
      }
    ],
    imageLayer: { el: null, x: 0.2, y: 0.1, scale: 0.8, opacity: 1.0 },
    decorators: { showArrow: false, arrowDir: 'right', arrowX: 0.5, arrowY: 0.5, showStarburst: false }
  },
  {
    id: 'neon-pop',
    name: 'Neon Pop',
    swatchColors: ['#0D0D0D', '#00FF00', '#FF0099'],
    background: {
      type: 'solid',
      color: '#0D0D0D'
    },
    textLayers: [
      {
        id: 'tl1', text: '1 VS 100',
        fontSize: 190, fontFamily: 'bebas', fontWeight: '700',
        color: '#00FF00', strokeColor: '#003300', strokeWidth: 20,
        shadowColor: 'rgba(0,255,0,0.6)', shadowBlur: 40, shadowOffsetX: 3, shadowOffsetY: 3,
        x: 0.5, y: 0.12, align: 'center', badge: false, badgeColor: '#003300'
      },
      {
        id: 'tl2', text: 'IMPOSSIBLE CHALLENGE',
        fontSize: 72, fontFamily: 'bebas', fontWeight: '700',
        color: '#FF0099', strokeColor: '#330022', strokeWidth: 10,
        shadowColor: 'rgba(255,0,153,0.6)', shadowBlur: 25, shadowOffsetX: 3, shadowOffsetY: 3,
        x: 0.5, y: 0.68, align: 'center', badge: false, badgeColor: '#330022'
      }
    ],
    imageLayer: { el: null, x: 0.25, y: 0.1, scale: 0.7, opacity: 1.0 },
    decorators: { showArrow: true, arrowDir: 'down', arrowX: 0.5, arrowY: 0.58, showStarburst: false }
  }
];
